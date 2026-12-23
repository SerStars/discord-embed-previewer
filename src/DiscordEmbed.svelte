<script>
  import Tooltip from "./Tooltip.svelte";

  // from buildStandardEmbed in standardEmbed.js
  let { embed } = $props();
</script>

{#if embed}
  <div
    class={["embed", { "embed-image-large": embed.imageIsLarge }]}
    style="border-left-color: {embed.borderColor ?? '#202225'}"
  >
    <div class="content">
      {#if embed.siteName}
        <span class="site-name">{embed.siteName}</span>
      {/if}
      {#if embed.title}
        <span class="title">{embed.title}</span>
      {/if}
      {#if embed.description}
        <span class="description">{embed.description}</span>
      {/if}
      {#if embed.imageUrl && embed.imageIsLarge}
        <img class="image--large" alt="" src={embed.imageUrl} />
      {/if}
    </div>
    {#if embed.imageUrl && !embed.imageIsLarge}
      <img
        src={embed.imageUrl}
        class="image"
        alt=""
        style="height: {embed.imageHeight}px;"
      />
    {/if}
  </div>

  <Tooltip>
    <p class="disclaimer-tooltip-trigger">Disclaimer</p>
    {#snippet content()}
      Custom embeds like<br /> YouTube's & Twitter's<br /> are not supported.
    {/snippet}
  </Tooltip>
{/if}

<style>
  .embed {
    border-left-width: 4px;
    border-left-style: solid;
    padding: 0.5rem 1rem 1rem 0.75rem;
    background-color: var(--embed-color);
    border-radius: 4px;
    max-width: 520px;
    width: fit-content;
    display: flex;
    flex-direction: row;
    gap: 16px;
    box-sizing: border-box;
  }

  .embed-image-large {
    max-width: 432px;
  }

  .image {
    width: 80px;
    height: fit-content;
    margin-top: 8px;
    border-radius: 3px;
  }

  .image--large {
    width: 400px;
    margin-top: 16px;
    border-radius: 4px;
  }

  .site-name,
  .description,
  .title {
    display: block;
    margin-top: 8px;
    width: fit-content;
  }

  .title {
    color: #00aff4;
    font-size: 16px;
    font-weight: 600;
  }

  .title:hover {
    text-decoration: underline;
    cursor: pointer;
  }

  .site-name {
    font-size: 12px;
    color: var(--text);
  }

  .description {
    font-size: 14px;
    color: var(--text);
    white-space: pre-wrap;
  }

  .disclaimer-tooltip-trigger {
    color: var(--text);
    margin: 0;
    opacity: 0.5;
    cursor: default;
  }
</style>
