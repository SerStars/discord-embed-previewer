<script>
  import { scale } from "svelte/transition";

  // `children` is what the tooltip points at
  // `content` is shown on hover
  let { children, content } = $props();

  let isHovered = $state(false);
</script>

<span
  class="tooltip-parent"
  role="presentation"
  onmouseover={() => (isHovered = true)}
  onfocusin={() => (isHovered = true)}
  onmouseleave={() => (isHovered = false)}
  onfocusout={() => (isHovered = false)}
>
  {#if isHovered}
    <span class="tooltip" transition:scale={{ start: 0.95, duration: 150 }}>
      {@render content?.()}
    </span>
  {/if}
  {@render children?.()}
</span>

<style>
  .tooltip-parent {
    position: relative;
  }

  .tooltip {
    pointer-events: none;
    background-color: var(--tooltip-bg);
    padding: 8px 12px;
    position: absolute;
    left: 50%;
    bottom: calc(100% + 8px);
    color: var(--text);
    transform: translateX(-50%);
    border-radius: 5px;
    white-space: nowrap;
  }

  .tooltip::after {
    position: fixed;
    content: "";
    left: 50%;
    top: 100%;
    transform: translateX(-50%);
    border-width: 5px;
    border-style: solid;
    border-color: transparent;
    border-top-color: var(--tooltip-bg);
  }
</style>
