<script>
  let {
    media,
    description = undefined,
    spoiler = false,
    fit = "cover",
  } = $props();

  const VIDEO_EXTENSIONS = [".mp4", ".webm", ".mov"];

  let revealed = $state(false);
  let failed = $state(false);

  const url = $derived(media?.url ?? "");
  const isVideo = $derived.by(() => {
    try {
      const path = new URL(url).pathname.toLowerCase();
      return VIDEO_EXTENSIONS.some((ext) => path.endsWith(ext));
    } catch {
      return false;
    }
  });
  const hidden = $derived(spoiler && !revealed);
</script>

<div class={["media", `fit-${fit}`, { hidden }]}>
  {#if failed}
    <div class="failed" title={url}>Couldn't load media</div>
  {:else if isVideo}
    <!-- svelte-ignore a11y_media_has_caption -->
    <video
      src={url}
      title={description}
      preload="metadata"
      controls={!hidden}
      onerror={() => (failed = true)}
    ></video>
  {:else}
    <img
      src={url}
      alt={description ?? ""}
      title={description}
      onerror={() => (failed = true)}
    />
  {/if}
  {#if hidden}
    <button
      class="spoiler-cover"
      onclick={(e) => {
        e.stopPropagation();
        revealed = true;
      }}
    >
      <span class="spoiler-label">Spoiler</span>
    </button>
  {/if}
</div>

<style>
  .media {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background-color: var(--media-placeholder);
  }

  img,
  video {
    display: block;
    width: 100%;
    height: 100%;
  }

  .fit-cover img,
  .fit-cover video {
    object-fit: cover;
  }

  .fit-contain img,
  .fit-contain video {
    object-fit: contain;
    max-height: 350px;
  }

  .spoiler-cover {
    position: absolute;
    inset: 0;
    border: none;
    padding: 0;
    background: transparent;
    cursor: pointer;
  }

  .hidden img,
  .hidden video {
    filter: blur(44px);
    transform: scale(1.1);
  }

  .spoiler-label {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    padding: 8px 12px;
    border-radius: 20px;
    background-color: rgba(0, 0, 0, 0.6);
    color: #fff;
    font-size: 14px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .spoiler-cover:hover .spoiler-label {
    background-color: rgba(0, 0, 0, 0.9);
  }

  .failed {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 80px;
    height: 100%;
    padding: 8px;
    box-sizing: border-box;
    color: var(--text-muted);
    font-size: 12px;
    text-align: center;
  }
</style>
