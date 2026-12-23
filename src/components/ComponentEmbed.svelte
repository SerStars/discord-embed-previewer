<script>
  import Component from "./Component.svelte";

  let { container } = $props();

  let revealed = $state(false);

  const accent = $derived(
    container.accent_color != null
      ? "#" + container.accent_color.toString(16).padStart(6, "0")
      : null,
  );
  const hidden = $derived(container.spoiler && !revealed);
</script>

<div
  class={["container", { "has-accent": accent, spoilered: hidden }]}
  style={accent ? `--accent: ${accent}` : ""}
>
  <div class={["content", { hidden }]} aria-hidden={hidden}>
    {#each container.components ?? [] as component}
      <Component {component} />
    {/each}
  </div>
  {#if hidden}
    <button class="spoiler-cover" onclick={() => (revealed = true)}>
      <span>Spoiler</span>
    </button>
  {/if}
</div>

<style>
  .container {
    position: relative;
    box-sizing: border-box;
    width: 100%;
    max-width: 600px;
    border-radius: 8px;
    border: 1px solid var(--container-border);
    background-color: var(--container-bg);
  }

  .spoilered {
    overflow: hidden;
  }

  .has-accent {
    border-left: 4px solid var(--accent);
  }

  .content {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 16px;
  }

  .hidden {
    filter: blur(44px);
    pointer-events: none;
    user-select: none;
  }

  .spoiler-cover {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    background: transparent;
    cursor: pointer;
  }

  .spoiler-cover span {
    padding: 8px 12px;
    border-radius: 20px;
    background-color: rgba(0, 0, 0, 0.6);
    color: #fff;
    font-size: 14px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .spoiler-cover:hover span {
    background-color: rgba(0, 0, 0, 0.9);
  }
</style>
