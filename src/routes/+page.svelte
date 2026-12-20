<script>
  import InteractiveNetwork from '$lib/components/InteractiveNetwork.svelte';
  export let data;

  let activeNoteIndex = 0;
  let projectsRail;

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function formatDate(str) {
    if (!str) return '';
    const parts = str.split('-');
    if (parts.length !== 3) return str;
    const [d, m, y] = parts;
    const month = MONTHS[parseInt(m, 10) - 1] ?? '';
    return `${month} ${String(d).padStart(2, '0')}, ${y}`.trim();
  }

  function formatDateUpper(str) {
    return formatDate(str).toUpperCase();
  }

  function scrollProjects(dir) {
    if (!projectsRail) return;
    projectsRail.scrollBy({ left: dir * 320, behavior: 'smooth' });
  }

  $: activeNote = data.notes.entries[activeNoteIndex] ?? data.notes.entries[0];
</script>

<svelte:head>
  <title>Fernando Martínez</title>
</svelte:head>

<h1 class="sr-only">Fernando Martínez</h1>

<InteractiveNetwork variant="banner" cornerSignature="Fernando Martínez" />

<!-- ── [NOTES]: Scale Labs [PAPERS] table + live cover preview ────────── -->
<section class="band" aria-labelledby="band-notes">
  <div class="band-inner">
    <div class="band-head">
      <h2 id="band-notes" class="band-kicker">[NOTES]</h2>
      <p class="band-desc">{data.notes.description}</p>
    </div>

    {#if data.notes.entries.length > 0}
      <div class="papers-grid">
        <div class="papers-table">
          <div class="table-head" aria-hidden="true">
            <span>&bull; DATE</span>
            <span>&bull; TITLE</span>
            <span class="col-topic">&bull; TOPIC</span>
            <span></span>
          </div>

          {#each data.notes.entries as entry, i}
            <a
              href={entry.href}
              class="paper-row"
              class:selected={activeNoteIndex === i}
              on:mouseenter={() => (activeNoteIndex = i)}
              on:focus={() => (activeNoteIndex = i)}
            >
              <span class="row-date">{formatDate(entry.date)}</span>
              <span class="row-title">{entry.title}</span>
              <span class="row-topic">{entry.tags.length ? entry.tags.join(' · ') : '—'}</span>
              <span class="row-arrow" aria-hidden="true">&rarr;</span>
            </a>
          {/each}
        </div>

        {#if activeNote}
          <a href={activeNote.href} class="preview-card" aria-label="Read {activeNote.title}">
            <div class="preview-media">
              {#if activeNote.cover}
                <img src={activeNote.cover} alt={activeNote.title} />
              {:else}
                <div class="preview-fallback">
                  <span>{activeNote.title}</span>
                </div>
              {/if}
            </div>
            <p class="preview-title">{activeNote.title}</p>
            {#if activeNote.summary}
              <p class="preview-summary">{activeNote.summary}</p>
            {/if}
          </a>
        {/if}
      </div>

      <div class="band-action">
        <a href="/notes" class="scale-btn">
          <span>VIEW MORE</span>
          <span class="btn-arrow" aria-hidden="true">&rarr;</span>
        </a>
      </div>
    {:else}
      <div class="empty-row">
        <span class="empty-text">{data.notes.empty}</span>
        <a href="/notes" class="empty-link">Archive <span aria-hidden="true">&rarr;</span></a>
      </div>
    {/if}
  </div>
</section>

<!-- ── [RESEARCH]: Scale Labs [LEADERBOARDS] hairline ledger list ─────── -->
<section class="band" aria-labelledby="band-research">
  <div class="band-inner">
    <div class="band-head">
      <h2 id="band-research" class="band-kicker">[RESEARCH]</h2>
      <p class="band-desc">{data.research.description}</p>
    </div>

    {#if data.research.entries.length > 0}
      <ul class="ledger-list">
        {#each data.research.entries as entry}
          <li>
            <a href={entry.href} class="ledger-row">
              <span class="ledger-title">{entry.title}</span>
              <span class="ledger-meta">
                {#if entry.tags.length}
                  <span class="ledger-tags">{entry.tags.join(' · ')}</span>
                {/if}
                {#if entry.date}
                  <span class="ledger-date">{formatDate(entry.date)}</span>
                {/if}
                <span class="row-arrow" aria-hidden="true">&rarr;</span>
              </span>
            </a>
          </li>
        {/each}
      </ul>

      <div class="band-action">
        <a href="/research" class="scale-btn">
          <span>VIEW MORE</span>
          <span class="btn-arrow" aria-hidden="true">&rarr;</span>
        </a>
      </div>
    {:else}
      <div class="empty-row">
        <span class="empty-text">{data.research.empty}</span>
        <a href="/research" class="empty-link">Archive <span aria-hidden="true">&rarr;</span></a>
      </div>
    {/if}
  </div>
</section>

<!-- ── [PROJECTS]: Scale Labs [BLOG] horizontal card shelf ────────────── -->
<section class="band band-last" aria-labelledby="band-projects">
  <div class="band-inner">
    <div class="band-head-row">
      <div class="band-head">
        <h2 id="band-projects" class="band-kicker">[PROJECTS]</h2>
        <p class="band-desc">{data.projects.description}</p>
      </div>

      {#if data.projects.entries.length > 0}
        <div class="rail-controls" aria-label="Scroll projects">
          <button type="button" class="rail-btn" on:click={() => scrollProjects(-1)} aria-label="Scroll left">&lsaquo;</button>
          <button type="button" class="rail-btn" on:click={() => scrollProjects(1)} aria-label="Scroll right">&rsaquo;</button>
        </div>
      {/if}
    </div>

    {#if data.projects.entries.length > 0}
      <div class="card-rail" bind:this={projectsRail}>
        {#each data.projects.entries as entry}
          <a href={entry.href} class="project-card">
            <div class="card-meta">
              {#if entry.tags.length}
                <span class="card-tag">{entry.tags[0]}</span>
              {/if}
              {#if entry.date}
                <span class="card-date">{formatDateUpper(entry.date)}</span>
              {/if}
            </div>
            <h3 class="card-title">{entry.title}</h3>
            {#if entry.summary}
              <p class="card-summary">{entry.summary}</p>
            {/if}
          </a>
        {/each}
      </div>

      <div class="band-action">
        <a href="/projects" class="scale-btn">
          <span>VIEW MORE</span>
          <span class="btn-arrow" aria-hidden="true">&rarr;</span>
        </a>
      </div>
    {:else}
      <div class="empty-row">
        <span class="empty-text">{data.projects.empty}</span>
        <a href="/projects" class="empty-link">Archive <span aria-hidden="true">&rarr;</span></a>
      </div>
    {/if}
  </div>
</section>

<style>
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  /* ── Full-Width Hairline Bands (Scale Labs rhythm) ────── */
  .band {
    width: 100%;
    border-bottom: 1px solid var(--border);
  }

  .band-last {
    border-bottom: none;
  }

  .band-inner {
    max-width: var(--page-w);
    margin: 0 auto;
    padding: 64px 28px;
  }

  .band-head-row {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
    margin-bottom: 28px;
  }

  .band-head-row .band-head {
    margin-bottom: 0;
  }

  .band-head {
    max-width: 540px;
    margin-bottom: 28px;
  }

  .band-kicker {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    font-weight: 500;
    letter-spacing: 0.06em;
    color: var(--text);
    margin-bottom: 8px;
  }

  .band-desc {
    font-size: 0.875rem;
    line-height: 1.55;
    color: var(--text-muted);
  }

  .band-action {
    margin-top: 24px;
  }

  /* ── Scale Labs Rectangular Outlined Button ───────────── */
  .scale-btn {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    height: 36px;
    padding: 0 16px;
    border: 1px solid var(--border-strong);
    background: transparent;
    color: var(--text);
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    font-weight: 500;
    letter-spacing: 0.06em;
    transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease;
  }

  .scale-btn:hover {
    border-color: var(--text);
    background: color-mix(in srgb, var(--text) 5%, transparent);
    color: var(--text);
  }

  .btn-arrow {
    transition: transform 0.16s ease;
  }

  .scale-btn:hover .btn-arrow {
    transform: translateX(3px);
  }

  /* ── [NOTES] Table + Live Cover Preview ───────────────── */
  .papers-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 290px;
    gap: 48px;
    align-items: start;
  }

  .papers-table {
    min-width: 0;
  }

  .table-head {
    display: grid;
    grid-template-columns: 104px minmax(0, 1fr) 150px 18px;
    gap: 18px;
    align-items: center;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--border-strong);
    font-family: var(--font-mono);
    font-size: 0.625rem;
    font-weight: 500;
    letter-spacing: 0.06em;
    color: var(--text-subtle);
  }

  .paper-row {
    display: grid;
    grid-template-columns: 104px minmax(0, 1fr) 150px 18px;
    gap: 18px;
    align-items: baseline;
    padding: 15px 6px;
    margin: 0 -6px;
    border-bottom: 1px solid var(--border);
    transition: background 0.14s ease, border-color 0.14s ease;
  }

  .paper-row:hover,
  .paper-row.selected {
    background: color-mix(in srgb, var(--text) 3.5%, transparent);
    color: var(--text);
  }

  .row-date {
    font-family: var(--font-mono);
    font-size: 0.71875rem;
    font-variant-numeric: tabular-nums;
    color: var(--text-subtle);
    white-space: nowrap;
  }

  .row-title {
    font-size: 0.875rem;
    font-weight: 500;
    line-height: 1.4;
    color: var(--text);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .row-topic {
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    color: var(--text-subtle);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .row-arrow {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    color: var(--text-subtle);
    justify-self: end;
    transition: transform 0.16s ease, color 0.14s ease;
  }

  .paper-row:hover .row-arrow,
  .paper-row.selected .row-arrow,
  .ledger-row:hover .row-arrow {
    color: var(--text);
    transform: translateX(3px);
  }

  .preview-card {
    display: block;
    min-width: 0;
  }

  .preview-card:hover {
    color: var(--text);
  }

  .preview-media {
    aspect-ratio: 4 / 3;
    background: var(--preview-frame-bg);
    border: 1px solid var(--border);
    padding: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    margin-bottom: 14px;
    transition: border-color 0.16s ease;
  }

  .preview-card:hover .preview-media {
    border-color: var(--border-strong);
  }

  .preview-media img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
  }

  .preview-fallback {
    padding: 16px;
    text-align: center;
    font-family: var(--font-heading);
    font-size: 1rem;
    line-height: 1.35;
    color: var(--text-muted);
  }

  .preview-title {
    font-size: 0.8125rem;
    font-weight: 600;
    line-height: 1.4;
    color: var(--text);
    margin-bottom: 6px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .preview-summary {
    font-size: 0.75rem;
    line-height: 1.5;
    color: var(--text-muted);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  /* ── [RESEARCH] Hairline Ledger List ──────────────────── */
  .ledger-list {
    list-style: none;
    border-top: 1px solid var(--border);
  }

  .ledger-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 24px;
    padding: 15px 6px;
    margin: 0 -6px;
    border-bottom: 1px solid var(--border);
    transition: background 0.14s ease;
  }

  .ledger-row:hover {
    background: color-mix(in srgb, var(--text) 3.5%, transparent);
    color: var(--text);
  }

  .ledger-title {
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--text);
    line-height: 1.4;
  }

  .ledger-meta {
    display: inline-flex;
    align-items: baseline;
    gap: 16px;
    flex-shrink: 0;
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    color: var(--text-subtle);
  }

  .ledger-date {
    font-variant-numeric: tabular-nums;
  }

  /* ── [PROJECTS] Horizontal Card Shelf ─────────────────── */
  .rail-controls {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }

  .rail-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border: 1px solid var(--border-strong);
    background: transparent;
    color: var(--text-muted);
    font-size: 1.1rem;
    line-height: 1;
    cursor: pointer;
    transition: color 0.14s ease, border-color 0.14s ease, background 0.14s ease;
  }

  .rail-btn:hover {
    color: var(--text);
    border-color: var(--text);
    background: color-mix(in srgb, var(--text) 4%, transparent);
  }

  .card-rail {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(250px, 1fr);
    gap: 24px;
    overflow-x: auto;
    padding-bottom: 8px;
    scroll-snap-type: x proximity;
  }

  .project-card {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 18px;
    border: 1px solid var(--border);
    background: var(--bg-surface);
    scroll-snap-align: start;
    transition: border-color 0.15s ease, background 0.15s ease;
  }

  .project-card:hover {
    border-color: var(--border-strong);
    color: var(--text);
  }

  .card-meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    font-family: var(--font-mono);
    font-size: 0.625rem;
    letter-spacing: 0.05em;
  }

  .card-tag {
    border: 1px solid var(--border-strong);
    padding: 2px 7px;
    text-transform: uppercase;
    color: var(--text-muted);
  }

  .card-date {
    color: var(--text-subtle);
    font-variant-numeric: tabular-nums;
  }

  .card-title {
    font-size: 0.9375rem;
    font-weight: 600;
    line-height: 1.38;
    color: var(--text);
  }

  .card-summary {
    font-size: 0.8125rem;
    line-height: 1.5;
    color: var(--text-muted);
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  /* ── Refined Editorial Empty State ────────────────────── */
  .empty-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    padding: 18px 0;
    border-top: 1px solid var(--border);
    border-bottom: 1px solid var(--border);
  }

  .empty-text {
    font-size: 0.84375rem;
    color: var(--text-subtle);
  }

  .empty-link {
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    color: var(--text-muted);
    white-space: nowrap;
    transition: color 0.14s ease;
  }

  .empty-link:hover {
    color: var(--accent);
  }

  a:focus-visible,
  button:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  /* ── Responsive ───────────────────────────────────────── */
  @media (max-width: 960px) {
    .band-inner {
      padding: 48px 24px;
    }

    .papers-grid {
      grid-template-columns: 1fr;
    }

    .preview-card {
      display: none;
    }
  }

  @media (max-width: 640px) {
    .band-inner {
      padding: 40px 16px;
    }

    .table-head {
      display: none;
    }

    .papers-table {
      border-top: 1px solid var(--border-strong);
    }

    .paper-row {
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 4px 12px;
      padding: 14px 4px;
      margin: 0 -4px;
    }

    .row-title {
      grid-column: 1;
      grid-row: 1;
    }

    .row-arrow {
      grid-column: 2;
      grid-row: 1;
    }

    .row-date {
      grid-column: 1;
      grid-row: 2;
      font-size: 0.6875rem;
    }

    .col-topic,
    .row-topic {
      display: none;
    }

    .ledger-row {
      flex-direction: column;
      gap: 6px;
    }

    .ledger-meta {
      width: 100%;
      justify-content: space-between;
    }

    .band-head-row {
      flex-direction: column;
      align-items: flex-start;
    }
  }
</style>
