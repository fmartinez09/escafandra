<script>
  import { page } from '$app/stores';
  import { SECTIONS, filterByTag, getTags, tagHref } from '$lib/content-metadata.js';
  import TagList from './TagList.svelte';
  export let data;

  $: section = data.section;
  $: sectionIndex = String(Math.max(1, SECTIONS.findIndex(s => s.id === section.id) + 1)).padStart(2, '0');
  $: selectedTag = $page.url.searchParams.get('tag') ?? '';
  $: posts = filterByTag(data.posts, selectedTag);
  $: tags = getTags(data.posts);

  function formatDate(str) {
    if (!str) return '';
    const parts = str.split('-');
    if (parts.length !== 3) return str;
    const [, m, y] = parts;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[parseInt(m, 10) - 1] ?? ''} ${y ?? ''}`.trim() || str;
  }
</script>

<svelte:head>
  <title>{section.title} — Fernando Martínez</title>
</svelte:head>

<div class="content-index">
  <aside class="index-sidebar">
    <div class="sidebar-head">
      <span class="sec-idx">{sectionIndex}</span>
      <h1>{section.title}</h1>
      <p class="description">{section.description}</p>
    </div>

    {#if tags.length || selectedTag}
      <nav class="tag-filters" aria-label="Filter by tag">
        <p class="filter-label">Topics</p>
        <a
          href="/{section.id}"
          class:active={!selectedTag}
          aria-current={!selectedTag ? 'true' : undefined}
        >
          <span>All entries</span>
          <span class="filter-count">{String(data.posts.length).padStart(2, '0')}</span>
        </a>
        {#each tags as tag}
          <a
            href={tagHref(section.id, tag)}
            class:active={selectedTag === tag}
            aria-current={selectedTag === tag ? 'true' : undefined}
          >
            <span>{tag}</span>
            <span class="filter-count">{String(filterByTag(data.posts, tag).length).padStart(2, '0')}</span>
          </a>
        {/each}
      </nav>
    {/if}
  </aside>

  <div class="posts-list" aria-live="polite">
    <div class="ledger-bar">
      <span>{selectedTag ? `Filtered by “${selectedTag}”` : `${section.title} index`}</span>
      <span class="ledger-total">{String(posts.length).padStart(2, '0')}</span>
    </div>

    {#each posts as post, idx}
      <article class="post-item">
        <a class="post-link" href={post.href}>
          <span class="post-idx">{sectionIndex}.{idx + 1}</span>
          <div class="post-body">
            <h2>{post.title}</h2>
            {#if post.summary}<p class="post-summary">{post.summary}</p>{/if}
            {#if post.tags.length}
              <div class="post-tags">
                <TagList tags={post.tags} section={section.id} />
              </div>
            {/if}
          </div>
          <div class="post-right">
            {#if post.date}<span class="post-date">{formatDate(post.date)}</span>{/if}
            <span class="post-arrow" aria-hidden="true">&rarr;</span>
          </div>
        </a>
      </article>
    {:else}
      <div class="empty">
        <span class="post-idx" aria-hidden="true">&mdash;</span>
        <div>
          <p>{selectedTag ? `No ${section.title.toLowerCase()} tagged “${selectedTag}” yet.` : section.empty}</p>
          {#if selectedTag}<a href="/{section.id}">View all {section.title.toLowerCase()} &rarr;</a>{/if}
        </div>
      </div>
    {/each}
  </div>
</div>

<style>
  .content-index {
    max-width: var(--page-w);
    margin: 0 auto;
    padding: 48px 28px 72px;
    display: grid;
    grid-template-columns: 260px minmax(0, 1fr);
    gap: 56px;
    align-items: start;
  }

  .index-sidebar {
    position: sticky;
    top: calc(var(--nav-h) + 28px);
  }

  .sidebar-head {
    padding-bottom: 24px;
    border-bottom: 1px solid var(--border);
  }

  .sec-idx {
    display: block;
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    font-variant-numeric: tabular-nums;
    color: var(--accent);
    margin-bottom: 8px;
  }

  h1 {
    font-family: var(--font-heading);
    font-size: clamp(2rem, 4vw, 2.625rem);
    font-weight: 500;
    letter-spacing: -0.02em;
    line-height: 1.08;
    color: var(--text);
    margin-bottom: 12px;
  }

  .description {
    color: var(--text-muted);
    font-size: 0.84375rem;
    line-height: 1.55;
  }

  .tag-filters {
    display: flex;
    flex-direction: column;
    padding-top: 20px;
  }

  .filter-label {
    font-family: var(--font-mono);
    font-size: 0.625rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-subtle);
    margin-bottom: 8px;
  }

  .tag-filters a {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    padding: 7px 0 7px 10px;
    font-size: 0.8125rem;
    color: var(--text-muted);
    border-left: 1px solid var(--border);
    transition: color 0.15s, border-color 0.15s;
  }

  .tag-filters a:hover {
    color: var(--text);
    border-left-color: var(--text-subtle);
  }

  .tag-filters a.active {
    color: var(--accent);
    border-left-color: var(--accent);
  }

  .filter-count {
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    font-variant-numeric: tabular-nums;
    color: var(--text-subtle);
  }

  .tag-filters a.active .filter-count {
    color: var(--accent);
  }

  a:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }

  /* ── Ledger list ──────────────────────────────────────── */
  .posts-list {
    min-width: 0;
  }

  .ledger-bar {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--border);
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    color: var(--text-subtle);
  }

  .ledger-total {
    font-variant-numeric: tabular-nums;
  }

  .post-item {
    border-bottom: 1px solid var(--border);
  }

  .post-link {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr) auto;
    gap: 16px;
    align-items: baseline;
    padding: 20px 0;
  }

  .post-idx {
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    font-variant-numeric: tabular-nums;
    color: var(--text-subtle);
    transition: color 0.15s;
  }

  .post-body {
    min-width: 0;
  }

  h2 {
    font-family: var(--font-heading);
    font-size: 1.25rem;
    font-weight: 500;
    letter-spacing: -0.01em;
    line-height: 1.3;
    color: var(--text);
    margin-bottom: 6px;
    transition: color 0.15s;
  }

  .post-summary {
    font-size: 0.875rem;
    color: var(--text-muted);
    line-height: 1.55;
    max-width: 560px;
  }

  .post-tags {
    margin-top: 8px;
  }

  .post-right {
    display: inline-flex;
    align-items: baseline;
    gap: 8px;
    flex-shrink: 0;
  }

  .post-date {
    font-size: 0.6875rem;
    color: var(--text-subtle);
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
  }

  .post-arrow {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    color: var(--text-subtle);
    transition: transform 0.18s ease, color 0.15s;
  }

  .post-link:hover .post-idx,
  .post-link:hover h2,
  .post-link:hover .post-arrow {
    color: var(--accent);
  }

  .post-link:hover .post-arrow {
    transform: translateX(3px);
  }

  .empty {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr);
    gap: 16px;
    align-items: baseline;
    padding: 24px 0;
    border-bottom: 1px solid var(--border);
    color: var(--text-muted);
    font-size: 0.875rem;
  }

  .empty a {
    display: inline-block;
    margin-top: 10px;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    color: var(--accent);
  }

  @media (max-width: 860px) {
    .content-index {
      grid-template-columns: 1fr;
      gap: 32px;
      padding: 36px 28px 56px;
    }

    .index-sidebar {
      position: static;
    }

    .tag-filters {
      flex-direction: row;
      flex-wrap: wrap;
      gap: 8px 16px;
    }

    .filter-label {
      width: 100%;
      margin-bottom: 2px;
    }

    .tag-filters a {
      border-left: none;
      border-bottom: 1px solid transparent;
      padding: 4px 0;
      gap: 6px;
    }

    .tag-filters a.active {
      border-bottom-color: var(--accent);
    }
  }

  @media (max-width: 640px) {
    .content-index {
      padding: 32px 16px 56px;
    }

    .post-link,
    .empty {
      grid-template-columns: 36px minmax(0, 1fr);
      gap: 6px 10px;
    }

    .post-right {
      grid-column: 2;
      justify-self: start;
      margin-top: 4px;
    }
  }
</style>
