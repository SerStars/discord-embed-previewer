<script>
  import Media from "./Media.svelte";

  let { items = [] } = $props();

  const ROWS = {
    1: [1],
    2: [2],
    4: [2, 2],
    5: [2, 3],
    6: [3, 3],
    7: [1, 3, 3],
    8: [2, 3, 3],
    9: [3, 3, 3],
    10: [1, 3, 3, 3],
  };

  const shown = $derived(items.slice(0, 10));
  const rows = $derived(ROWS[shown.length]);
  const spans = $derived(
    rows ? rows.flatMap((perRow) => Array(perRow).fill(6 / perRow)) : [],
  );
</script>

{#if shown.length === 1}
  <div class="gallery single">
    <Media {...shown[0]} fit="contain" />
  </div>
{:else if shown.length === 3}
  <div class="gallery three">
    {#each shown as item, i}
      <div class="cell cell-{i}">
        <Media {...item} />
      </div>
    {/each}
  </div>
{:else if shown.length > 0}
  <div class="gallery grid">
    {#each shown as item, i}
      <div class="cell span-{spans[i]}" style="grid-column: span {spans[i]}">
        <Media {...item} />
      </div>
    {/each}
  </div>
{/if}

<style>
  .gallery {
    border-radius: 8px;
    overflow: hidden;
    width: 100%;
  }

  .single {
    width: fit-content;
    max-width: 100%;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 4px;
  }

  .span-6 {
    aspect-ratio: 16 / 9;
  }

  .span-3,
  .span-2 {
    aspect-ratio: 1;
  }

  .three {
    display: grid;
    grid-template-columns: 2fr 1fr;
    grid-template-rows: 1fr 1fr;
    gap: 4px;
    aspect-ratio: 3 / 2;
  }

  .cell-0 {
    grid-row: span 2;
  }

  .cell {
    min-width: 0;
    min-height: 0;
  }
</style>
