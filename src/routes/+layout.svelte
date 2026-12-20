<script>
  import '../app.css';
  import { page } from '$app/stores';
  import { onMount } from 'svelte';
  import SiteNav from '$lib/components/SiteNav.svelte';

  export let data;

  let isDark = true;

  function toggleTheme() {
    isDark = !isDark;
    const theme = isDark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onMount(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'light') {
      isDark = false;
      document.documentElement.setAttribute('data-theme', 'light');
    }
  });

  $: isHome = $page.url.pathname === '/';
</script>

<SiteNav sections={data.navSections} {isDark} onToggleTheme={toggleTheme} />

<main>
  <slot />
</main>

<footer>
  <div class="footer-inner">
    <span>© 2026 Fernando Martínez</span>
    {#if isHome}
      <span class="colophon-domain">fernandomartinez.dev</span>
    {:else}
      <button type="button" class="top-btn" on:click={scrollToTop}>
        <span aria-hidden="true">&uarr;</span> Top
      </button>
    {/if}
  </div>
</footer>

<style>
  main {
    flex: 1;
    width: 100%;
  }

  footer {
    margin-top: auto;
    background: var(--bg);
    border-top: 1px solid var(--border);
    transition: background 0.2s, border-color 0.2s;
  }

  .footer-inner {
    max-width: var(--page-w);
    margin: 0 auto;
    padding: 0 28px;
    height: 52px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    font-size: 0.75rem;
    font-family: var(--font-mono);
    color: var(--text-subtle);
  }

  .colophon-domain {
    color: var(--text-subtle);
    opacity: 0.78;
  }

  .top-btn {
    background: none;
    border: none;
    padding: 2px 0;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    color: var(--text-subtle);
    cursor: pointer;
    transition: color 0.15s;
  }

  .top-btn:hover {
    color: var(--accent);
  }

  .top-btn:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  @media (max-width: 640px) {
    .footer-inner {
      padding: 0 16px;
    }
  }
</style>
