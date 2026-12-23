<script>
  import DiscordEmbed from "./DiscordEmbed.svelte";
  import ComponentEmbed from "./components/ComponentEmbed.svelte";
  import Tooltip from "./Tooltip.svelte";
  import { buildStandardEmbed } from "./standardEmbed.js";
  import GithubLogo from "./Icons/GithubLogo.svelte";
  import BlueskyLogo from "./Icons/BlueskyLogo.svelte";

  let {
    url,
    metaData,
    titleTagContent = undefined,
    componentEmbed = null,
  } = $props();

  const standardEmbed = $derived(
    buildStandardEmbed(metaData, titleTagContent, url),
  );
  const componentErrors = $derived(componentEmbed?.errors ?? []);
  const hasComponentEmbed = $derived(!!componentEmbed?.component);

  let chosenView = $state(null);
  const view = $derived(
    chosenView ??
      (hasComponentEmbed && componentErrors.length === 0
        ? "component"
        : "standard"),
  );

  const validColors = [
    ["#BBEAA6", "#4CAF50"],
    ["#E3C878", "#FFD700"],
    ["#E688A1", "#FF69B4"],
    ["#EF4B4B", "#FF6347"],
    ["#7ECFC0", "#008B8B"],
    ["#9EA9F0", "#4169E1"],
    ["#A9ECA2", "#32CD32"],
  ];

  let color = validColors[Math.floor(Math.random() * validColors.length)];

  const avatarUrl = `https://cdn.discordapp.com/embed/avatars/${Math.floor(Math.random() * 6)}.png`;

  let date = new Date();
  let currentTime = date.toLocaleTimeString("en-us", {
    hour: "numeric",
    minute: "2-digit",
  });
  let currentTimeTooltip = date.toLocaleTimeString("en-us", {
    weekday: "long",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  function openURL(url) {
    if (typeof chrome !== "undefined" && chrome.tabs) {
      chrome.tabs.create({ url });
    } else {
      window.open(url, "_blank", "noopener");
    }
  }
</script>

<div class="message">
  <img class="avatar" src={avatarUrl} alt="user avatar" />
  <div class="main">
    <div class="info">
      <span class="username" style="--dark: {color[0]}; --light: {color[1]}">
        Discord User
      </span>
      <Tooltip>
        <span class="timestamp">Today at {currentTime}</span>
        {#snippet content()}{currentTimeTooltip}{/snippet}
      </Tooltip>
    </div>
    <a class="url" href={"#"}>{url}</a>
    {#if hasComponentEmbed}
      <div class="view-switch" role="radiogroup" aria-label="Preview type">
        <button
          role="radio"
          aria-checked={view === "component"}
          class={{ selected: view === "component" }}
          onclick={() => (chosenView = "component")}
        >
          Component embed
        </button>
        <button
          role="radio"
          aria-checked={view === "standard"}
          class={{ selected: view === "standard" }}
          onclick={() => (chosenView = "standard")}
        >
          Standard embed
        </button>
      </div>
    {/if}
    {#if view === "component" && hasComponentEmbed}
      <ComponentEmbed container={componentEmbed.component} />
    {:else if standardEmbed}
      <DiscordEmbed embed={standardEmbed} />
    {:else if hasComponentEmbed}
      <p class="no-standard">
        This page has no Open Graph or Twitter tags, so there's no standard
        embed to fall back to.
      </p>
    {/if}
    {#if componentErrors.length}
      <div class="notice">
        <strong>
          This page's component embed ({componentEmbed.kind === "linked"
            ? "linked JSON"
            : "inline script"}) breaks Discord's rules
        </strong>
        <ul>
          {#each componentErrors as error}
            <li>{error}</li>
          {/each}
        </ul>
        <p>
          Discord shows the standard preview instead, or for some errors no
          embed at all. Check it with Discord's
          <a
            href="https://discord.com/developers/embeds"
            target="_blank"
            rel="noreferrer noopener"
          >
            Embed Debugger
          </a>.
          {#if hasComponentEmbed}Use the switch above to preview the component
            embed anyway.{/if}
        </p>
      </div>
    {/if}
  </div>

  <div class="quick-menu">
    <!-- <Tooltip>
      <button
        class="quick-menu__option"
        aria-label="Follow me on Bluesky"
        onclick={() => openURL("https://bsky.app/profile/roingus.dev")}
      >
        <BlueskyLogo />
      </button>
      {#snippet content()}Follow me on Bluesky{/snippet}
    </Tooltip> -->
    <Tooltip>
      <button
        class="quick-menu__option"
        aria-label="Github Repository"
        onclick={() =>
          openURL("https://github.com/SerStars/discord-embed-previewer")}
      >
        <GithubLogo />
      </button>
      {#snippet content()}Github Repository{/snippet}
    </Tooltip>
  </div>
</div>

<style>
  .message {
    display: flex;
    flex-direction: row;
    gap: 16px;
    padding: 4px 48px;
  }

  .message:hover {
    background-color: #04040512;
  }

  .message:hover .quick-menu {
    display: flex;
  }

  .quick-menu {
    position: absolute;
    display: none;
    right: 0;
    background-color: var(--buttons-bg);
    margin-right: 48px;
    border-radius: 4px;
    transform: translateY(-50%);
    box-shadow: 0 0 0 1px rgba(4, 4, 5, 0.15);
  }

  .quick-menu:hover {
    box-shadow:
      0 0 0 1px rgba(4, 4, 5, 0.15),
      0 4px 4px rgba(0, 0, 0, 0.16);
  }

  .quick-menu__option {
    cursor: pointer;
    border: none;
    background: none;
    box-sizing: content-box;
    color: var(--buttons-icon);
    padding: 4px;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 20px;
    height: 20px;
  }

  .quick-menu__option:hover {
    color: var(--buttons-icon-hover);
    background-color: var(--buttons-bg);
  }

  .main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }

  .notice {
    box-sizing: border-box;
    max-width: 600px;
    padding: 12px 16px;
    border: 1px solid var(--notice-border);
    border-radius: 8px;
    background-color: var(--notice-bg);
    color: var(--text);
    font-size: 13px;
  }

  .notice ul {
    margin: 8px 0;
    padding-left: 18px;
    font-family: ui-monospace, Menlo, Consolas, monospace;
    font-size: 12px;
  }

  .notice p {
    margin: 0 0 8px;
  }

  .notice a {
    color: var(--link);
  }

  .view-switch {
    display: flex;
    padding: 2px;
    border-radius: 8px;
    background-color: var(--code-bg);
    border: 1px solid var(--code-border);
  }

  .view-switch button {
    cursor: pointer;
    border: none;
    border-radius: 6px;
    padding: 4px 10px;
    background: transparent;
    color: var(--text-muted);
    font: inherit;
    font-size: 12px;
  }

  .view-switch button:hover {
    color: var(--text);
  }

  .view-switch button.selected {
    background-color: var(--button-secondary-bg);
    color: var(--button-secondary-text);
  }

  .no-standard {
    margin: 0;
    color: var(--text-muted);
    font-size: 13px;
  }

  .info {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .url {
    color: #00aff4;
    text-decoration: none;
    font-size: 16px;
    width: fit-content;
    overflow-wrap: anywhere;
  }

  .url:hover {
    text-decoration: underline;
  }

  .username {
    font-size: 16px;
  }

  @media (prefers-color-scheme: dark) {
    .username {
      color: var(--dark);
    }
  }

  @media (prefers-color-scheme: light) {
    .username {
      color: var(--light);
    }
  }

  .username:hover {
    text-decoration: underline;
    cursor: pointer;
  }

  .timestamp {
    font-size: 12px;
    color: var(--timestamp);
    cursor: default;
  }

  .avatar {
    width: 40px;
    height: 40px;
    border-radius: 100%;
    cursor: pointer;
  }
</style>
