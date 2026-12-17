<script>
  import InteractiveNetwork from '$lib/components/InteractiveNetwork.svelte';
  export let data;

  const areas = [
    'Distributed Systems',
    'Formal Verification',
    'Model Checking',
    'Computability',
  ];

  function formatDate(str) {
    if (!str) return '';
    const [, m, y] = str.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[parseInt(m, 10) - 1] ?? ''} ${y ?? ''}`.trim();
  }
</script>

<svelte:head>
  <title>Fernando Martínez</title>
</svelte:head>

<div class="home">
  <header class="masthead">
    <h1>Fernando Martínez</h1>
    <p class="scope">{areas.join(' · ')}</p>
  </header>

  <div class="editorial-split">
    <div class="catalog-col">
      {#each data.sections as section}
        <section class="discipline" aria-labelledby="sec-{section.id}">
          <div class="discipline-head">
            <div class="discipline-title">
              <span class="sec-idx">{section.index}</span>
              <h2 id="sec-{section.id}">
                <a href="/{section.id}">{section.title}</a>
              </h2>
            </div>
            <div class="discipline-meta">
              <span class="sec-count">{String(section.total).padStart(2, '0')}</span>
              {#if section.total > section.entries.length}
                <a href="/{section.id}" class="sec-all">All <span aria-hidden="true">&rarr;</span></a>
              {/if}
            </div>
          </div>

          {#if section.entries.length > 0}
            <ul class="entry-ledger">
              {#each section.entries as entry, idx}
                <li>
                  <a href={entry.href} class="entry-row">
                    <span class="entry-idx">{section.index}.{idx + 1}</span>
                    <span class="entry-main">
                      <span class="entry-title">{entry.title}</span>
                      {#if entry.tags.length}
                        <span class="entry-tags">{entry.tags.join(' · ')}</span>
                      {/if}
                    </span>
                    <span class="entry-right">
                      <span class="entry-date">{formatDate(entry.date)}</span>
                      <span class="entry-arrow" aria-hidden="true">&rarr;</span>
                    </span>
                  </a>
                </li>
              {/each}
            </ul>
          {:else}
            <div class="entry-empty">
              <span class="entry-idx" aria-hidden="true">&mdash;</span>
              <p class="empty-desc">{section.description}</p>
            </div>
          {/if}
        </section>
      {/each}
    </div>

    <aside class="specimen-col" aria-label="Interactive mathematical substrate">
      <InteractiveNetwork />
    </aside>
  </div>
</div>

<style>
  .home {
    max-width: var(--page-w);
    margin: 0 auto;
    padding: 0 28px;
  }

  /* ── Masthead ─────────────────────────────────────────── */
  .masthead {
    padding: 52px 0 30px;
    border-bottom: 1px solid var(--border);
  }

  h1 {
    font-family: var(--font-heading);
    font-size: clamp(2.5rem, 4.5vw, 3.5rem);
    font-weight: 500;
    letter-spacing: -0.025em;
    line-height: 1.05;
    color: var(--text);
    margin-bottom: 10px;
  }

  .scope {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    color: var(--text-muted);
    letter-spacing: 0.01em;
    line-height: 1.5;
  }

  /* ── Asymmetric Two-Column Split ──────────────────────── */
  .editorial-split {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr);
    gap: 56px;
    align-items: start;
    padding: 40px 0 72px;
  }

  .catalog-col {
    display: flex;
    flex-direction: column;
    gap: 36px;
    min-width: 0;
  }

  .discipline-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--border);
  }

  .discipline-title {
    display: flex;
    align-items: baseline;
    gap: 10px;
  }

  .sec-idx {
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    color: var(--text-subtle);
    font-variant-numeric: tabular-nums;
  }

  h2 {
    font-family: var(--font-heading);
    font-size: 1.125rem;
    font-weight: 500;
    letter-spacing: -0.01em;
    color: var(--text);
    line-height: 1.2;
  }

  h2 a {
    transition: color 0.15s;
  }

  h2 a:hover {
    color: var(--accent);
  }

  .discipline-meta {
    display: flex;
    align-items: baseline;
    gap: 12px;
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    font-variant-numeric: tabular-nums;
    color: var(--text-subtle);
  }

  .sec-all {
    color: var(--text-muted);
    transition: color 0.15s;
  }

  .sec-all:hover {
    color: var(--accent);
  }

  /* ── Entry Ledger Rows ────────────────────────────────── */
  .entry-ledger {
    list-style: none;
  }

  .entry-row {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr) auto;
    gap: 14px;
    align-items: baseline;
    padding: 14px 0;
    border-bottom: 1px solid var(--border);
    transition: border-color 0.15s;
  }

  .entry-idx {
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    font-variant-numeric: tabular-nums;
    color: var(--text-subtle);
    transition: color 0.15s;
  }

  .entry-main {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .entry-title {
    font-size: 0.9rem;
    font-weight: 450;
    line-height: 1.45;
    color: var(--text);
    transition: color 0.15s;
  }

  .entry-tags {
    font-family: var(--font-mono);
    font-size: 0.625rem;
    color: var(--text-subtle);
    letter-spacing: 0.01em;
  }

  .entry-right {
    display: inline-flex;
    align-items: baseline;
    gap: 8px;
    flex-shrink: 0;
  }

  .entry-date {
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    font-variant-numeric: tabular-nums;
    color: var(--text-subtle);
  }

  .entry-arrow {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    color: var(--text-subtle);
    transition: transform 0.18s ease, color 0.15s;
  }

  .entry-row:hover .entry-idx,
  .entry-row:hover .entry-title,
  .entry-row:hover .entry-arrow {
    color: var(--accent);
  }

  .entry-row:hover .entry-arrow {
    transform: translateX(3px);
  }

  .entry-row:focus-visible,
  h2 a:focus-visible,
  .sec-all:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }

  /* ── Empty Section Row ────────────────────────────────── */
  .entry-empty {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr);
    gap: 14px;
    align-items: baseline;
    padding: 14px 0;
    border-bottom: 1px solid var(--border);
  }

  .empty-desc {
    font-size: 0.8125rem;
    line-height: 1.5;
    color: var(--text-subtle);
  }

  /* ── Sticky Specimen Plate ────────────────────────────── */
  .specimen-col {
    position: sticky;
    top: calc(var(--nav-h) + 28px);
    min-width: 0;
  }

  /* ── Responsive ───────────────────────────────────────── */
  @media (max-width: 960px) {
    .editorial-split {
      grid-template-columns: 1fr;
      gap: 40px;
      padding: 32px 0 56px;
    }

    .specimen-col {
      position: static;
    }
  }

  @media (max-width: 640px) {
    .home {
      padding: 0 16px;
    }

    .masthead {
      padding: 36px 0 24px;
    }

    .entry-row,
    .entry-empty {
      grid-template-columns: 36px minmax(0, 1fr);
      gap: 6px 10px;
    }

    .entry-right {
      grid-column: 2;
      justify-self: start;
    }
  }
</style>
