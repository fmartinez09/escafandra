<script>
  import { onMount } from 'svelte';
  import TagList from '$lib/components/TagList.svelte';
  export let data;
  export let section;
  $: ({ content: Content, meta } = data);

  let tocItems = [];
  let activeId = '';

  onMount(() => {
    const headings = document.querySelectorAll('.prose h1, .prose h2, .prose h3');
    tocItems = Array.from(headings).map(h => ({
      id: h.id,
      text: h.textContent.trim(),
      level: parseInt(h.tagName[1], 10),
    }));

    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            activeId = entry.target.id;
            break;
          }
        }
      },
      { rootMargin: '-8% 0% -82% 0%', threshold: 0 }
    );

    headings.forEach(h => observer.observe(h));
    return () => observer.disconnect();
  });
</script>

<svelte:head>
  <title>{meta?.title ?? 'Article'} — Fernando Martínez</title>
</svelte:head>

<div class="post-layout">
  {#if tocItems.length > 0}
    <aside class="toc">
      <p class="toc-label">Contents</p>
      <nav class="toc-nav">
        {#each tocItems as item}
          <a
            href="#{item.id}"
            class="toc-link"
            class:toc-h3={item.level === 3}
            class:active={activeId === item.id}
          >{item.text}</a>
        {/each}
      </nav>
    </aside>
  {:else}
    <div class="toc-spacer" aria-hidden="true"></div>
  {/if}

  <div class="post-container">
    <a href="/{section}" class="back-link">&larr; Back to {section}</a>

    <header class="post-header">
      {#if meta?.tags?.length}
        <div class="article-tags"><TagList tags={meta.tags} {section} /></div>
      {/if}
      <h1>{meta?.title}</h1>
      {#if meta?.summary}
        <p class="post-lead">{meta.summary}</p>
      {/if}
      <div class="post-byline">
        {#if meta?.author}
          <span class="author">{meta.author}</span>
        {/if}
        {#if meta?.date}
          <span class="date">{meta.date}</span>
        {/if}
      </div>
    </header>

    <article class="prose">
      <svelte:component this={Content} />
    </article>
  </div>
</div>

<style>
  .post-layout {
    max-width: var(--page-w);
    margin: 0 auto;
    padding: 0 28px;
    display: flex;
    gap: 64px;
    align-items: flex-start;
  }

  /* ── TOC sidebar ───────────────────────────────────────── */
  .toc,
  .toc-spacer {
    width: 200px;
    flex-shrink: 0;
  }

  .toc {
    position: sticky;
    top: calc(var(--nav-h) + 28px);
    max-height: calc(100vh - var(--nav-h) - 56px);
    overflow-y: auto;
    padding-top: 72px;
  }

  .toc-label {
    font-size: 0.625rem;
    font-family: var(--font-mono);
    color: var(--text-subtle);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    margin-bottom: 10px;
  }

  .toc-nav {
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  .toc-link {
    display: block;
    font-size: 0.75rem;
    font-family: var(--font-body);
    color: var(--text-subtle);
    line-height: 1.5;
    padding: 5px 10px;
    border-left: 1px solid var(--border);
    transition: color 0.15s, border-color 0.15s;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .toc-link.toc-h3 {
    padding-left: 20px;
    font-size: 0.6875rem;
  }

  .toc-link:hover {
    color: var(--text-muted);
    border-left-color: var(--text-subtle);
  }

  .toc-link.active {
    color: var(--accent);
    border-left-color: var(--accent);
  }

  /* ── Post content ──────────────────────────────────────── */
  .post-container {
    min-width: 0;
    flex: 1;
    max-width: var(--prose-w);
  }

  .back-link {
    display: inline-block;
    margin: 32px 0 28px;
    font-size: 0.75rem;
    font-family: var(--font-mono);
    color: var(--text-subtle);
    transition: color 0.15s;
    letter-spacing: 0.01em;
  }

  .back-link:hover {
    color: var(--accent);
  }

  .post-header {
    margin-bottom: 36px;
    padding-bottom: 24px;
    border-bottom: 1px solid var(--border);
  }

  .article-tags {
    margin-bottom: 14px;
  }

  h1 {
    font-family: var(--font-heading);
    font-size: clamp(2rem, 3.6vw, 2.5rem);
    font-weight: 500;
    letter-spacing: -0.02em;
    line-height: 1.12;
    color: var(--text);
    margin-bottom: 14px;
  }

  .post-lead {
    font-size: 0.9375rem;
    color: var(--text-muted);
    line-height: 1.65;
    margin-bottom: 16px;
  }

  .post-byline {
    display: flex;
    gap: 14px;
    align-items: center;
    font-size: 0.75rem;
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    color: var(--text-subtle);
  }

  .author {
    color: var(--text-muted);
  }

  /* ── Prose ─────────────────────────────────────────────── */
  :global(.prose) {
    font-family: var(--font-body);
    font-size: 0.875rem;
    line-height: 1.82;
    letter-spacing: -0.004em;
    color: var(--text);
    padding-bottom: 72px;
  }

  :global(.prose h1),
  :global(.prose h2),
  :global(.prose h3),
  :global(.prose h4) {
    font-family: var(--font-heading);
    font-weight: 500;
    letter-spacing: -0.015em;
    margin: 2em 0 0.6em;
    line-height: 1.22;
    color: var(--text);
    scroll-margin-top: calc(var(--nav-h) + 20px);
  }

  :global(.prose h2) { font-size: 1.25rem; margin: 2.2em 0 0.65em; }
  :global(.prose h3) { font-size: 1rem; margin: 1.9em 0 0.55em; }
  :global(.prose h4) { font-size: 0.875rem; color: var(--text-muted); }

  :global(.prose p) {
    margin: 1.2em 0;
    color: var(--text);
  }

  :global(.prose a) {
    color: var(--accent);
    text-decoration: underline;
    text-underline-offset: 3px;
    text-decoration-color: rgba(230, 73, 128, 0.35);
  }

  :global(.prose a:hover) {
    color: var(--accent-hover);
    text-decoration-color: var(--accent-hover);
  }

  :global(.prose strong) { font-weight: 600; }
  :global(.prose em) { font-style: italic; }

  :global(.prose ul),
  :global(.prose ol) {
    padding-left: 1.4em;
    margin: 1.05em 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  :global(.prose li) {
    color: var(--text);
    line-height: 1.78;
  }

  :global(.prose blockquote) {
    border-left: 2px solid var(--accent);
    padding: 2px 0 2px 18px;
    margin: 1.5em 0;
    color: var(--text-muted);
    font-size: 0.84375rem;
    line-height: 1.78;
  }

  :global(.prose hr) {
    border: none;
    border-top: 1px solid var(--border);
    margin: 2.2em 0;
  }

  :global(.prose code:not(pre code)) {
    font-family: var(--font-mono);
    font-size: 0.8em;
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    padding: 1px 5px;
    border-radius: 3px;
    color: var(--accent);
  }

  :global(.prose pre) {
    background: var(--code-bg);
    border-radius: 4px;
    padding: 14px 18px;
    overflow-x: auto;
    margin: 1.3em 0;
    border: 1px solid var(--border);
    max-width: 100%;
  }

  :global(.prose pre code) {
    font-family: var(--font-mono);
    font-size: 0.78125rem;
    color: var(--code-text);
    background: none;
    border: none;
    padding: 0;
    line-height: 1.6;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    tab-size: 2;
  }

  :global(.prose table) {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.84375rem;
    margin: 1.4em 0;
    font-family: var(--font-body);
  }

  :global(.prose th) {
    text-align: left;
    padding: 8px 12px 8px 0;
    border-bottom: 2px solid var(--border);
    font-size: 0.6875rem;
    font-family: var(--font-mono);
    color: var(--text-muted);
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  :global(.prose td) {
    padding: 9px 12px 9px 0;
    border-bottom: 1px solid var(--border);
    color: var(--text);
    vertical-align: top;
  }

  :global(.prose tr:last-child td) { border-bottom: none; }

  :global(.prose img) {
    max-width: 100%;
    border-radius: 4px;
    margin: 1.4em 0;
    border: 1px solid var(--border);
    display: block;
  }

  /* ── Wide interactive figure breakout ─────────────────── */
  @media (min-width: 1160px) {
    :global(.prose .figure-wide) {
      width: min(820px, calc(100vw - 320px));
    }
  }

  /* ── Responsive ────────────────────────────────────────── */
  @media (max-width: 960px) {
    .toc,
    .toc-spacer {
      display: none;
    }

    .post-layout {
      max-width: 716px;
    }
  }

  @media (max-width: 640px) {
    .post-layout {
      padding: 0 16px;
    }
  }
</style>
