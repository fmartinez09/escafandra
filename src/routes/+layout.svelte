<script>
  import '../app.css';
  import { page } from '$app/stores';
  import { onMount } from 'svelte';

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
  $: isResearch = $page.url.pathname.startsWith('/research');
  $: isProjects = $page.url.pathname.startsWith('/projects');
  $: isNotes = $page.url.pathname.startsWith('/notes');
  $: isAbout = $page.url.pathname.startsWith('/about');
</script>

<nav aria-label="Primary">
  <div class="nav-inner">
    <a href="/" class="nav-logo" aria-label="Fernando Martínez home">fm</a>
    <div class="nav-right">
      <div class="nav-links">
        {#if !isHome}
          <a href="/research" class:active={isResearch}>Research</a>
          <a href="/projects" class:active={isProjects}>Projects</a>
          <a href="/notes" class:active={isNotes}>Notes</a>
        {/if}
        <a href="/about" class:active={isAbout}>About</a>
      </div>
      <button class="theme-toggle" on:click={toggleTheme} aria-label="Toggle theme">
        {#if isDark}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="4.5"/>
            <line x1="12" y1="2" x2="12" y2="4"/>
            <line x1="12" y1="20" x2="12" y2="22"/>
            <line x1="4.93" y1="4.93" x2="6.34" y2="6.34"/>
            <line x1="17.66" y1="17.66" x2="19.07" y2="19.07"/>
            <line x1="2" y1="12" x2="4" y2="12"/>
            <line x1="20" y1="12" x2="22" y2="12"/>
            <line x1="4.93" y1="19.07" x2="6.34" y2="17.66"/>
            <line x1="17.66" y1="6.34" x2="19.07" y2="4.93"/>
          </svg>
        {:else}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
          </svg>
        {/if}
      </button>
    </div>
  </div>
</nav>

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
  nav {
    position: sticky;
    top: 0;
    z-index: 100;
    background: var(--bg);
    background: color-mix(in srgb, var(--bg) 90%, transparent);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    border-bottom: 1px solid var(--border);
    transition: background 0.2s, border-color 0.2s;
  }

  .nav-inner {
    max-width: var(--page-w);
    margin: 0 auto;
    padding: 0 28px;
    height: var(--nav-h);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
  }

  .nav-logo {
    font-family: var(--font-heading);
    font-size: 1.25rem;
    font-weight: 500;
    font-style: italic;
    color: var(--text);
    letter-spacing: -0.02em;
    line-height: 1;
    transition: color 0.15s;
  }

  .nav-logo:hover {
    color: var(--accent);
  }

  .nav-right {
    display: flex;
    align-items: center;
    gap: 22px;
    flex-shrink: 0;
  }

  .nav-links {
    display: flex;
    align-items: center;
    gap: 22px;
  }

  .nav-links a {
    position: relative;
    display: inline-flex;
    align-items: baseline;
    padding: 4px 0;
    font-size: 0.8125rem;
    font-family: var(--font-body);
    font-weight: 400;
    color: var(--text-subtle);
    transition: color 0.15s;
  }

  .nav-links a:hover,
  .nav-links a.active {
    color: var(--text);
  }

  .nav-links a.active::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: -1px;
    height: 1px;
    background: var(--text);
  }

  .theme-toggle {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    background: none;
    border: 1px solid var(--border);
    border-radius: 4px;
    color: var(--text-subtle);
    cursor: pointer;
    transition: color 0.15s, border-color 0.15s;
    line-height: 0;
  }

  .theme-toggle:hover {
    color: var(--accent);
    border-color: var(--accent);
  }

  a:focus-visible,
  button:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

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
    height: var(--nav-h);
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

  @media (max-width: 640px) {
    .nav-inner,
    .footer-inner {
      padding: 0 16px;
    }

    .nav-right,
    .nav-links {
      gap: 14px;
    }
  }
</style>
