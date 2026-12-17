<script>
  import { tagHref } from '$lib/content-metadata.js';
  export let tags = [];
  export let section = 'notes';
</script>

{#if tags.length}
  <ul class="tags" aria-label="Article tags">
    {#each tags as tag}
      <li><a href={tagHref(section, tag)}>{tag}</a></li>
    {/each}
  </ul>
{/if}

<style>
  .tags {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 10px;
    list-style: none;
  }

  li {
    display: inline-flex;
    align-items: baseline;
  }

  li + li::before {
    content: '·';
    margin-right: 10px;
    color: var(--border-strong);
    font-family: var(--font-mono);
    font-size: 0.6875rem;
  }

  a {
    font-size: 0.6875rem;
    font-family: var(--font-mono);
    line-height: 1.5;
    color: var(--text-subtle);
    text-decoration: none;
    transition: color 0.15s;
  }

  a:hover {
    color: var(--accent);
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  a:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }
</style>
