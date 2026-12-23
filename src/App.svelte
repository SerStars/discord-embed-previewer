<script>
  import DiscordMessage from "./DiscordMessage.svelte";
  import ReloadSVG from "./Icons/ReloadSVG.svelte";
  import {
    findDeclaration,
    loadDeclaration,
    parsePayload,
  } from "./componentEmbed.js";

  let meta = $state();
  let titleTagContent = $state();
  let componentEmbed = $state();
  let error = $state(false);
  let url = $state();

  const MAX_SIZE = { width: 800, height: 600 };
  const MIN_SIZE = { width: 420, height: 200 };
  const SIZE_KEY = "popupSize";

  function loadSize() {
    try {
      const saved = JSON.parse(localStorage.getItem(SIZE_KEY));
      if (saved?.width && saved?.height) return saved;
    } catch {}
    return null;
  }

  let size = $state(loadSize());
  let container;

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  function startResize(event) {
    event.preventDefault();
    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);

    const rect = container.getBoundingClientRect();
    const start = {
      x: event.clientX,
      y: event.clientY,
      width: rect.width,
      height: rect.height,
    };

    function onMove(e) {
      size = {
        width: Math.round(
          clamp(
            start.width + e.clientX - start.x,
            MIN_SIZE.width,
            MAX_SIZE.width,
          ),
        ),
        height: Math.round(
          clamp(
            start.height + e.clientY - start.y,
            MIN_SIZE.height,
            MAX_SIZE.height,
          ),
        ),
      };
    }

    function onUp() {
      handle.removeEventListener("pointermove", onMove);
      handle.removeEventListener("pointerup", onUp);
      if (size) localStorage.setItem(SIZE_KEY, JSON.stringify(size));
    }

    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", onUp);
  }

  function resetSize() {
    size = null;
    localStorage.removeItem(SIZE_KEY);
  }

  const inExtension = typeof chrome !== "undefined" && !!chrome.tabs;

  function parseMetaTag(tag) {
    return Array.from(tag.attributes)
      .map(({ name, value }) => ({ [name]: value }))
      .reduce((acc, next) => ({ ...acc, ...next }), {});
  }

  async function readComponentEmbed(dom, pageUrl) {
    const declaration = findDeclaration(dom);
    if (!declaration) return null;

    const loaded = await loadDeclaration(declaration, pageUrl);
    if (loaded.text == null) {
      return {
        ...declaration,
        url: loaded.url,
        component: null,
        errors: loaded.errors,
      };
    }

    const parsed = parsePayload(loaded.text);
    return {
      kind: declaration.kind,
      url: loaded.url,
      component: parsed.component,
      errors: [...loaded.errors, ...parsed.errors],
    };
  }

  async function processHead(headHtml, pageUrl) {
    const dom = new DOMParser().parseFromString(headHtml, "text/html");
    const embed = await readComponentEmbed(dom, pageUrl);

    url = pageUrl;
    componentEmbed = embed;
    titleTagContent = dom.querySelector("title")?.textContent;
    meta = Array.from(dom.querySelectorAll("meta")).map(parseMetaTag);
  }

  if (inExtension) {
    chrome.runtime.onMessage.addListener((req) => {
      if (req.op === "HELLO") {
        attemptHeadRetrieval();
      }
    });
  }

  function attemptHeadRetrieval() {
    if (!inExtension) {
      processHead(document.head.innerHTML, location.href);
      return;
    }

    chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
      chrome.tabs.sendMessage(tab.id, { op: "GIMME_HEAD" }, (res) => {
        if (chrome.runtime.lastError) {
          error = true;
          return;
        }

        error = false;
        processHead(res, tab.url);
      });
    });
  }

  function reloadPage() {
    chrome.tabs.reload();
  }

  attemptHeadRetrieval();
</script>

<div
  class={["container", { sized: size }]}
  bind:this={container}
  style={size ? `width: ${size.width}px; height: ${size.height}px` : ""}
>
  {#if error}
    <div class="error">
      <ReloadSVG />
      <div class="error-action">
        <p>Please reload the target page.</p>
        <button onclick={reloadPage}>Reload</button>
      </div>
    </div>
  {:else if meta}
    <DiscordMessage metaData={meta} {url} {titleTagContent} {componentEmbed} />
  {:else}
    <p>Loading...</p>
  {/if}
  <button
    class="resize-handle"
    aria-label="Resize (double-click to reset)"
    title="Drag to resize, double-click to reset"
    onpointerdown={startResize}
    ondblclick={resetSize}
  ></button>
</div>

<style>
  @media (prefers-color-scheme: dark) {
    :root {
      --bg-main: #36393f;
      --text: rgb(219, 222, 225);
      --embed-color: #2f3136;
      --tooltip-bg: #111214;
      --buttons-bg: #2d2f33;
      --buttons-border: #27292d;
      --buttons-icon: #b6bbc1;
      --buttons-icon-hover: #d8dbdd;
      --timestamp: #949ba4;
      --header: #f2f3f5;
      --text-muted: #949ba4;
      --link: #00a8fc;
      --container-bg: #393a41;
      --container-border: rgba(255, 255, 255, 0.04);
      --separator: rgba(255, 255, 255, 0.1);
      --button-secondary-bg: #4e5058;
      --button-secondary-hover: #6d6f78;
      --button-secondary-text: #ffffff;
      --media-placeholder: rgba(255, 255, 255, 0.04);
      --code-bg: #2b2d31;
      --code-border: #1e1f22;
      --quote-bar: #4e5058;
      --spoiler-bg: #1e1f22;
      --spoiler-revealed-bg: rgba(255, 255, 255, 0.1);
      --mention-bg: rgba(88, 101, 242, 0.3);
      --mention-text: #c9cdfb;
      --notice-bg: rgba(250, 166, 26, 0.1);
      --notice-border: rgba(250, 166, 26, 0.5);
    }
  }

  @media (prefers-color-scheme: light) {
    :root {
      --bg-main: #f7f7f7;
      --text: #313338;
      --embed-color: #f2f3f5;
      --tooltip-bg: #ffffff;
      --buttons-bg: #ffffff;
      --buttond-border: #e4e4e5;
      --buttons-icon: #4e5058;
      --buttons-icon-hover: #313338;
      --timestamp: #5c5e66;
      --header: #060607;
      --text-muted: #5c5e66;
      --link: #006ce7;
      --container-bg: #ffffff;
      --container-border: rgba(0, 0, 0, 0.08);
      --separator: rgba(0, 0, 0, 0.12);
      --button-secondary-bg: #6d6f78;
      --button-secondary-hover: #4e5058;
      --button-secondary-text: #ffffff;
      --media-placeholder: rgba(0, 0, 0, 0.04);
      --code-bg: #f2f3f5;
      --code-border: #e3e5e8;
      --quote-bar: #c4c9ce;
      --spoiler-bg: #e3e5e8;
      --spoiler-revealed-bg: rgba(0, 0, 0, 0.1);
      --mention-bg: rgba(88, 101, 242, 0.15);
      --mention-text: #505cdc;
      --notice-bg: rgba(250, 166, 26, 0.1);
      --notice-border: rgba(250, 166, 26, 0.6);
    }
  }

  :global(html),
  :global(body) {
    background-color: var(--bg-main);
    color-scheme: light dark;
  }

  .container {
    position: relative;
    box-sizing: border-box;
    background-color: var(--bg-main);
    color: var(--bg-main);
    padding: 56px 0;
    min-width: 650px;
    font-family: sans-serif;
  }

  .sized {
    min-width: 0;
    overflow: auto;
  }

  .resize-handle {
    position: fixed;
    right: 0;
    bottom: 0;
    width: 16px;
    height: 16px;
    padding: 0;
    border: none;
    border-radius: 0;
    background: linear-gradient(
      135deg,
      transparent 0 50%,
      var(--text-muted) 50% 58%,
      transparent 58% 70%,
      var(--text-muted) 70% 78%,
      transparent 78%
    );
    opacity: 0.6;
    cursor: nwse-resize;
    touch-action: none;
  }

  .resize-handle:hover {
    opacity: 1;
  }

  .error {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  .error-action {
    margin: 32px 0 0;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .error-action p {
    margin: 0 0 16px;
    font-size: 16px;
    color: var(--text);
  }

  button {
    cursor: pointer;
    border: none;
    border-radius: 3px;
    padding: 8px 16px;
    background-color: hsl(235, 85.6%, 64.7%);
    color: var(--text);
  }
</style>
