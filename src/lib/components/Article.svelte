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
    <aside class="toc" aria-label="On this page">
      <p class="toc-label">On this page</p>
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
    max-width: 1480px;
    margin: 0 auto;
    padding: 0 36px;
    display: grid;
    grid-template-columns: minmax(200px, 1fr) minmax(0, var(--prose-w)) minmax(200px, 1fr);
    column-gap: clamp(60px, 5.5vw, 96px);
    align-items: start;
  }

  /* ── Post content (centered 760px column) ─────────────── */
  .post-container {
    grid-column: 2;
    grid-row: 1;
    min-width: 0;
    width: 100%;
  }

  /* ── Left-rail TOC sidebar ────────────────────────────── */
  .toc {
    grid-column: 1;
    grid-row: 1;
    width: 100%;
    max-width: 224px;
    justify-self: start;
    padding-left: 0;
    position: sticky;
    top: calc(var(--nav-h) + 28px);
    max-height: calc(100vh - var(--nav-h) - 48px);
    overflow-y: auto;
    padding-top: 84px;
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
    font-size: 0.735rem;
    font-family: var(--font-body);
    color: var(--text-subtle);
    line-height: 1.4;
    padding: 5px 0 5px 14px;
    border-left: 1px solid var(--border);
    transition: color 0.15s, border-color 0.15s, box-shadow 0.15s;
    white-space: normal;
    overflow: visible;
    text-overflow: clip;
  }

  .toc-link.toc-h3 {
    padding-left: 24px;
    font-size: 0.7rem;
  }

  .toc-link:hover {
    color: var(--text-muted);
    border-left-color: var(--text-subtle);
  }

  .toc-link.active {
    color: var(--text);
    border-left-color: var(--text);
    box-shadow: inset 1px 0 0 var(--text);
    font-weight: 500;
  }

  /* ── Header ───────────────────────────────────────────── */
  .back-link {
    display: inline-block;
    margin: 24px 0 18px;
    font-size: 0.6875rem;
    font-family: var(--font-mono);
    color: var(--text-subtle);
    transition: color 0.15s;
    letter-spacing: 0.01em;
  }

  .back-link:hover {
    color: var(--accent);
  }

  .post-header {
    margin-bottom: 24px;
    padding-bottom: 18px;
    border-bottom: 1px solid var(--border);
  }

  .article-tags {
    margin-bottom: 12px;
  }

  h1 {
    font-family: var(--font-heading);
    font-size: clamp(1.75rem, 2.8vw, 2.1rem);
    font-weight: 500;
    letter-spacing: -0.02em;
    line-height: 1.15;
    color: var(--text);
    margin-bottom: 10px;
  }

  .post-lead {
    font-size: 0.875rem;
    color: var(--text-muted);
    line-height: 1.55;
    margin-bottom: 12px;
  }

  .post-byline {
    display: flex;
    gap: 14px;
    align-items: center;
    font-size: 0.6875rem;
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
    line-height: 1.68;
    letter-spacing: -0.003em;
    color: var(--prose-ink);
    padding-bottom: 64px;
  }

  :global(.prose h1),
  :global(.prose h2),
  :global(.prose h3),
  :global(.prose h4) {
    font-family: var(--font-body);
    color: var(--text);
    scroll-margin-top: calc(var(--nav-h) + 20px);
  }

  :global(.prose h2) {
    font-size: 0.8125rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.055em;
    margin: 2em 0 0.6em;
    line-height: 1.35;
  }

  :global(.prose h3) {
    font-size: 0.9375rem;
    font-weight: 600;
    letter-spacing: -0.01em;
    margin: 1.6em 0 0.45em;
    line-height: 1.3;
  }

  :global(.prose h4) {
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--text-muted);
    margin: 1.4em 0 0.4em;
    line-height: 1.35;
  }

  :global(.prose p) {
    margin: 0.85em 0;
    color: var(--prose-ink);
  }

  :global(.prose a) {
    color: var(--text);
    text-decoration: underline;
    text-underline-offset: 3px;
    text-decoration-color: var(--border-strong);
    transition: color 0.15s, text-decoration-color 0.15s;
  }

  :global(.prose a:hover) {
    color: var(--accent);
    text-decoration-color: var(--accent);
  }

  :global(.prose strong) {
    font-weight: 600;
    color: var(--text);
  }

  :global(.prose em) { font-style: italic; }

  :global(.prose ul),
  :global(.prose ol) {
    padding-left: 1.35em;
    margin: 0.75em 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  :global(.prose li) {
    color: var(--prose-ink);
    line-height: 1.62;
  }

  :global(.prose blockquote) {
    border-left: 2px solid var(--border-strong);
    padding: 2px 0 2px 14px;
    margin: 0.95em 0;
    color: var(--text-muted);
    font-size: 0.8125rem;
    line-height: 1.6;
  }

  :global(.prose blockquote p) {
    margin: 0.35em 0;
    color: var(--text-muted);
  }

  :global(.prose blockquote p:first-child) { margin-top: 0; }
  :global(.prose blockquote p:last-child) { margin-bottom: 0; }

  :global(.prose hr) {
    border: none;
    border-top: 1px solid var(--border);
    margin: 1.6em 0;
  }

  :global(.prose code:not(pre code)) {
    font-family: var(--font-mono);
    font-size: 0.84em;
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    padding: 1px 4px;
    border-radius: 3px;
    color: var(--text);
  }

  :global(.prose pre) {
    background: var(--code-bg);
    border: 1px solid var(--border);
    border-radius: 3px;
    padding: 10px 14px;
    margin: 0.75em 0;
    overflow-x: auto;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    line-height: 1.48;
    max-width: 100%;
  }

  :global(.prose pre code) {
    display: block;
    font-family: inherit;
    font-size: inherit;
    line-height: inherit;
    color: var(--code-text);
    background: none;
    border: none;
    padding: 0;
    white-space: pre;
    overflow-wrap: normal;
    tab-size: 2;
  }

  :global(.prose table) {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.8125rem;
    margin: 1.15em 0;
    font-family: var(--font-body);
  }

  :global(.prose th) {
    text-align: left;
    padding: 7px 12px 7px 0;
    border-bottom: 2px solid var(--border);
    font-size: 0.6875rem;
    font-family: var(--font-mono);
    color: var(--text-muted);
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  :global(.prose td) {
    padding: 8px 12px 8px 0;
    border-bottom: 1px solid var(--border);
    color: var(--prose-ink);
    vertical-align: top;
  }

  :global(.prose tr:last-child td) { border-bottom: none; }

  :global(.prose img) {
    max-width: 100%;
    border-radius: 4px;
    margin: 1.15em 0;
    border: 1px solid var(--border);
    display: block;
  }

  :global(.prose .figure-wide) {
    width: 100%;
    max-width: 100%;
  }

  /* ── Responsive ────────────────────────────────────────── */
  @media (max-width: 1380px) {
    .post-layout {
      max-width: 1120px;
      padding: 0 28px;
      grid-template-columns: 210px minmax(0, var(--prose-w));
      column-gap: clamp(48px, 5vw, 72px);
      justify-content: center;
    }

    .toc {
      max-width: 210px;
    }
  }

  @media (max-width: 1059px) {
    .toc {
      display: none;
    }

    .post-layout {
      display: block;
      max-width: calc(var(--prose-w) + 56px);
      padding: 0 28px;
    }
  }

  @media (max-width: 640px) {
    .post-layout {
      padding: 0 16px;
    }
  }
</style>
