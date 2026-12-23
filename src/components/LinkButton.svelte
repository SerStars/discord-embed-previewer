<script>
  let {
    url,
    label = undefined,
    emoji = undefined,
    disabled = false,
  } = $props();

  const emojiUrl = $derived(
    emoji?.id
      ? `https://cdn.discordapp.com/emojis/${emoji.id}.${emoji.animated ? "gif" : "webp"}?size=48`
      : null,
  );
</script>

<a
  class={["button", { disabled }]}
  href={disabled ? undefined : url}
  target="_blank"
  rel="noreferrer noopener"
  aria-disabled={disabled}
  title={url}
>
  {#if emojiUrl}
    <img
      class="emoji"
      src={emojiUrl}
      alt={emoji.name ? `:${emoji.name}:` : ""}
    />
  {:else if emoji?.name}
    <span class="emoji">{emoji.name}</span>
  {/if}
  {#if label}
    <span class="label">{label}</span>
  {/if}
  <svg
    class="external"
    aria-hidden="true"
    width="16"
    height="16"
    viewBox="0 0 24 24"
  >
    <path
      fill="currentColor"
      d="M15 2a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v6a1 1 0 1 1-2 0V4.41l-4.3 4.3a1 1 0 1 1-1.4-1.42L19.58 3H16a1 1 0 0 1-1-1Z"
    />
    <path
      fill="currentColor"
      d="M5 2a3 3 0 0 0-3 3v14a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3v-6a1 1 0 1 0-2 0v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h6a1 1 0 1 0 0-2H5Z"
    />
  </svg>
</a>

<style>
  .button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    box-sizing: border-box;
    height: 32px;
    min-width: 60px;
    padding: 2px 12px;
    border-radius: 8px;
    background-color: var(--button-secondary-bg);
    color: var(--button-secondary-text);
    font-size: 14px;
    font-weight: 500;
    line-height: 16px;
    text-decoration: none;
    white-space: nowrap;
    transition: background-color 0.17s ease;
  }

  .button:hover {
    background-color: var(--button-secondary-hover);
  }

  .disabled {
    opacity: 0.5;
    cursor: not-allowed;
    pointer-events: none;
  }

  .label {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .emoji {
    width: 20px;
    height: 20px;
    object-fit: contain;
    font-size: 18px;
    line-height: 20px;
  }

  .external {
    flex-shrink: 0;
  }
</style>
