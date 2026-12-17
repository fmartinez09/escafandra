<script>
  export let label = '';
  export let title = '';
  export let caption = '';
  export let wide = false;
</script>

<figure class="editorial-figure" class:figure-wide={wide}>
  {#if label || title || $$slots.controls}
    <div class="fig-header">
      <div class="fig-heading">
        {#if label}<span class="fig-label">{label}</span>{/if}
        {#if title}<span class="fig-title">{title}</span>{/if}
      </div>
      {#if $$slots.controls}
        <div class="fig-controls">
          <slot name="controls" />
        </div>
      {/if}
    </div>
  {/if}

  <div class="fig-body">
    <slot />
  </div>

  {#if $$slots.legend}
    <div class="fig-legend">
      <slot name="legend" />
    </div>
  {/if}

  {#if caption}
    <figcaption class="fig-caption">{caption}</figcaption>
  {/if}
</figure>

<style>
  .editorial-figure {
    margin: 1.75em 0;
    background: var(--fig-bg);
    border: 1px solid var(--border);
    border-radius: 4px;
    overflow: hidden;
  }

  .fig-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px 16px;
    padding: 10px 14px;
    border-bottom: 1px solid var(--border);
  }

  .fig-heading {
    display: flex;
    align-items: baseline;
    gap: 10px;
    min-width: 0;
  }

  .fig-label {
    font-family: var(--font-mono);
    font-size: 0.625rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--accent);
    flex-shrink: 0;
  }

  .fig-title {
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    color: var(--text-muted);
  }

  .fig-controls {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  .fig-body {
    padding: 16px 14px;
    overflow-x: auto;
  }

  .fig-legend {
    padding: 9px 14px;
    border-top: 1px solid var(--border);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 16px;
  }

  .fig-caption {
    padding: 10px 14px;
    border-top: 1px solid var(--border);
    font-family: var(--font-body);
    font-size: 0.78125rem;
    line-height: 1.5;
    color: var(--text-muted);
  }
</style>
