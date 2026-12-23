<script>
  import { ComponentType } from "../componentEmbed.js";
  import { render } from "../markdown.js";
  import Media from "./Media.svelte";
  import MediaGallery from "./MediaGallery.svelte";
  import LinkButton from "./LinkButton.svelte";
  import Self from "./Component.svelte";

  let { component } = $props();
</script>

{#if component.type === ComponentType.TEXT_DISPLAY}
  <div class="text-display">{@html render(component.content ?? "")}</div>
{:else if component.type === ComponentType.SECTION}
  <div class="section">
    <div class="section-text">
      {#each component.components ?? [] as child}
        <Self component={child} />
      {/each}
    </div>
    {#if component.accessory}
      <div class="accessory">
        <Self component={component.accessory} />
      </div>
    {/if}
  </div>
{:else if component.type === ComponentType.THUMBNAIL}
  <div class="thumbnail">
    <Media
      media={component.media}
      description={component.description}
      spoiler={component.spoiler}
    />
  </div>
{:else if component.type === ComponentType.MEDIA_GALLERY}
  <MediaGallery items={component.items ?? []} />
{:else if component.type === ComponentType.SEPARATOR}
  <div
    class={[
      "separator",
      { large: component.spacing === 2, divider: component.divider !== false },
    ]}
    role="separator"
  ></div>
{:else if component.type === ComponentType.ACTION_ROW}
  <div class="action-row">
    {#each component.components ?? [] as child}
      <Self component={child} />
    {/each}
  </div>
{:else if component.type === ComponentType.BUTTON}
  <LinkButton
    url={component.url}
    label={component.label}
    emoji={component.emoji}
    disabled={component.disabled}
  />
{/if}

<style>
  .section {
    display: flex;
    gap: 12px;
    align-items: center;
  }

  .section-text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .accessory {
    flex-shrink: 0;
  }

  .thumbnail {
    width: 85px;
    height: 85px;
    border-radius: 8px;
    overflow: hidden;
  }

  .separator {
    margin: 4px 0;
  }

  .separator.large {
    margin: 12px 0;
  }

  .separator.divider {
    border-top: 1px solid var(--separator);
  }

  .action-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .text-display {
    font-size: 14px;
    line-height: 1.375;
    color: var(--text);
    overflow-wrap: anywhere;
  }

  .text-display > :global(:first-child) {
    margin-top: 0;
  }

  .text-display > :global(:last-child) {
    margin-bottom: 0;
  }

  .text-display :global(.md-paragraph) {
    margin: 0;
  }

  .text-display :global(.md-heading) {
    margin: 8px 0 8px;
    font-weight: 700;
    line-height: 1.375;
    color: var(--header);
  }

  .text-display :global(.md-h1) {
    font-size: 24px;
  }

  .text-display :global(.md-h2) {
    font-size: 20px;
  }

  .text-display :global(.md-h3) {
    font-size: 16px;
  }

  .text-display :global(.md-subtext) {
    display: block;
    font-size: 12px;
    color: var(--text-muted);
  }

  .text-display :global(.md-link) {
    color: var(--link);
    text-decoration: none;
  }

  .text-display :global(.md-link:hover) {
    text-decoration: underline;
  }

  .text-display :global(.md-inline-code) {
    padding: 0 0.2em;
    border-radius: 4px;
    background-color: var(--code-bg);
    border: 1px solid var(--code-border);
    font-family: ui-monospace, Menlo, Consolas, monospace;
    font-size: 0.85em;
  }

  .text-display :global(.md-code-block) {
    margin: 6px 0 0;
    padding: 8px;
    border-radius: 4px;
    background-color: var(--code-bg);
    border: 1px solid var(--code-border);
    font-family: ui-monospace, Menlo, Consolas, monospace;
    font-size: 12px;
    white-space: pre-wrap;
  }

  .text-display :global(.md-quote) {
    margin: 0;
    padding: 0 8px 0 12px;
    border-left: 4px solid var(--quote-bar);
    border-radius: 4px 0 0 4px;
  }

  .text-display :global(.md-list) {
    margin: 4px 0 0 16px;
    padding: 0;
  }

  .text-display :global(.md-spoiler) {
    border-radius: 4px;
    background-color: var(--spoiler-bg);
    color: transparent;
    cursor: pointer;
  }

  .text-display :global(.md-spoiler:focus),
  .text-display :global(.md-spoiler:active) {
    background-color: var(--spoiler-revealed-bg);
    color: inherit;
    outline: none;
  }

  .text-display :global(.md-mention) {
    padding: 0 2px;
    border-radius: 3px;
    background-color: var(--mention-bg);
    color: var(--mention-text);
    font-weight: 500;
  }

  .text-display :global(.md-timestamp) {
    position: relative;
    padding: 0 2px;
    border-radius: 3px;
    background-color: var(--code-bg);
    cursor: default;
  }

  .text-display :global(.md-timestamp::after),
  .text-display :global(.md-timestamp::before) {
    position: absolute;
    left: 50%;
    z-index: 1;
    pointer-events: none;
    opacity: 0;
    transform: translateX(-50%) scale(0.95);
    transition:
      opacity 0.15s ease,
      transform 0.15s ease;
  }

  .text-display :global(.md-timestamp::after) {
    content: attr(data-tooltip);
    bottom: calc(100% + 8px);
    padding: 8px 12px;
    border-radius: 5px;
    background-color: var(--tooltip-bg);
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.24);
    color: var(--text);
    font-size: 14px;
    font-weight: 500;
    white-space: nowrap;
  }

  .text-display :global(.md-timestamp::before) {
    content: "";
    bottom: calc(100% - 2px);
    border: 5px solid transparent;
    border-top-color: var(--tooltip-bg);
  }

  .text-display :global(.md-timestamp:hover::after),
  .text-display :global(.md-timestamp:hover::before),
  .text-display :global(.md-timestamp:focus-visible::after),
  .text-display :global(.md-timestamp:focus-visible::before) {
    opacity: 1;
    transform: translateX(-50%) scale(1);
  }

  .text-display :global(.md-emoji) {
    width: 1.375em;
    height: 1.375em;
    vertical-align: bottom;
    object-fit: contain;
  }
</style>
