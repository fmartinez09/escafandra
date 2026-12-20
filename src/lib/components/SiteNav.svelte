<script>
  import { page } from '$app/stores';
  import { afterNavigate } from '$app/navigation';
  import { onDestroy } from 'svelte';

  export let sections = [];
  export let isDark = true;
  export let onToggleTheme = () => {};

  let openMenu = null;
  let mobileOpen = false;
  let closeTimer = null;

  function clearCloseTimer() {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
  }

  function handleEnter(id) {
    clearCloseTimer();
    openMenu = id;
  }

  function handleLeave(id) {
    clearCloseTimer();
    closeTimer = setTimeout(() => {
      if (openMenu === id) openMenu = null;
    }, 130);
  }

  function handleFocusOut(event, id) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      if (openMenu === id) openMenu = null;
    }
  }

  function handleKeydown(event) {
    if (event.key === 'Escape') {
      openMenu = null;
      mobileOpen = false;
    }
  }

  function isSectionActive(id) {
    return $page.url.pathname.startsWith(`/${id}`);
  }

  $: isAbout = $page.url.pathname.startsWith('/about');

  afterNavigate(() => {
    clearCloseTimer();
    openMenu = null;
    mobileOpen = false;
  });

  onDestroy(() => {
    clearCloseTimer();
  });
</script>

<svelte:window on:keydown={handleKeydown} />

<header class="site-nav">
  <div class="nav-inner">
    <div class="nav-left">
      <a href="/" class="nav-logo" aria-label="Fernando Martínez home">fm</a>
    </div>

    <nav class="pill-nav" aria-label="Primary">
      {#each sections as section (section.id)}
        <div
          class="nav-dropdown"
          role="none"
          on:mouseenter={() => handleEnter(section.id)}
          on:mouseleave={() => handleLeave(section.id)}
          on:focusin={() => handleEnter(section.id)}
          on:focusout={(e) => handleFocusOut(e, section.id)}
        >
          <a
            href="/{section.id}"
            class="nav-pill"
            class:open={openMenu === section.id}
            class:route-active={isSectionActive(section.id)}
            aria-expanded={openMenu === section.id}
            aria-haspopup="true"
          >
            <span>{section.title}</span>
            <svg
              class="chevron"
              width="11"
              height="11"
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M3 4.5L6 7.5L9 4.5" />
            </svg>
          </a>

          {#if openMenu === section.id}
            <div class="dropdown-shell" role="menu" aria-label="{section.title} menu">
              {#if section.recent.length > 0}
                <div class="dropdown-panel dropdown-wide">
                  <div class="dropdown-col">
                    <p class="menu-heading">Browse</p>
                    <a href="/{section.id}" class="menu-item menu-item-count" role="menuitem">
                      <span>All {section.title}</span>
                      <span class="menu-count">{String(section.total).padStart(2, '0')}</span>
                    </a>

                    {#if section.tags.length > 0}
                      <p class="menu-heading menu-heading-gap">Topics</p>
                      {#each section.tags as tag}
                        <a href={tag.href} class="menu-item" role="menuitem">{tag.label}</a>
                      {/each}
                    {/if}
                  </div>

                  <div class="dropdown-col dropdown-col-divider">
                    <p class="menu-heading">Recent</p>
                    {#each section.recent as entry}
                      <a href={entry.href} class="menu-item menu-item-entry" role="menuitem">
                        <span class="menu-entry-title">{entry.title}</span>
                      </a>
                    {/each}
                  </div>
                </div>
              {:else}
                <div class="dropdown-panel dropdown-compact">
                  <p class="menu-heading">{section.title}</p>
                  <a href="/{section.id}" class="menu-item menu-item-count" role="menuitem">
                    <span>View {section.title.toLowerCase()} index</span>
                    <span class="menu-arrow" aria-hidden="true">&rarr;</span>
                  </a>
                  <p class="menu-desc">{section.description}</p>
                </div>
              {/if}
            </div>
          {/if}
        </div>
      {/each}

      <a
        href="/about"
        class="nav-pill"
        class:route-active={isAbout}
      >
        About
      </a>
    </nav>

    <div class="nav-actions">
      <button
        type="button"
        class="theme-toggle"
        on:click={onToggleTheme}
        aria-label="Toggle theme"
      >
        {#if isDark}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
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
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
          </svg>
        {/if}
      </button>

      <button
        type="button"
        class="nav-pill mobile-toggle"
        class:open={mobileOpen}
        aria-expanded={mobileOpen}
        aria-controls="mobile-nav-panel"
        on:click={() => (mobileOpen = !mobileOpen)}
      >
        <span>{mobileOpen ? 'Close' : 'Menu'}</span>
        {#if !mobileOpen}
          <svg
            class="chevron"
            width="11"
            height="11"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M3 4.5L6 7.5L9 4.5" />
          </svg>
        {/if}
      </button>
    </div>
  </div>

  {#if mobileOpen}
    <div id="mobile-nav-panel" class="mobile-shell">
      <div class="mobile-panel">
        {#each sections as section (section.id)}
          <div class="mobile-group">
            <a href="/{section.id}" class="menu-item mobile-section-link">
              <span>{section.title}</span>
              <span class="menu-count">{String(section.total).padStart(2, '0')}</span>
            </a>
            {#if section.tags.length > 0}
              <div class="mobile-tags">
                {#each section.tags as tag}
                  <a href={tag.href} class="mobile-tag">{tag.label}</a>
                {/each}
              </div>
            {/if}
          </div>
        {/each}
        <div class="mobile-group mobile-group-last">
          <a href="/about" class="menu-item mobile-section-link">
            <span>About</span>
            <span class="menu-arrow" aria-hidden="true">&rarr;</span>
          </a>
        </div>
      </div>
    </div>
  {/if}
</header>

<style>
  .site-nav {
    position: sticky;
    top: 0;
    z-index: 100;
    height: var(--nav-h);
    background: var(--bg);
    background: color-mix(in srgb, var(--bg) 88%, transparent);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border);
    transition: background 0.2s, border-color 0.2s;
  }

  .nav-inner {
    max-width: var(--page-w);
    margin: 0 auto;
    padding: 0 28px;
    height: 100%;
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 16px;
  }

  .nav-left {
    display: flex;
    align-items: center;
  }

  .nav-logo {
    font-family: var(--font-heading);
    font-size: 1.3rem;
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

  /* ── Anthropic Rounded Pill Navigation ────────────────── */
  .pill-nav {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
  }

  .nav-dropdown {
    position: relative;
  }

  .nav-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 32px;
    padding: 0 14px;
    border-radius: 9999px;
    background: var(--pill-bg);
    border: 1px solid var(--pill-border);
    color: var(--text-muted);
    font-family: var(--font-body);
    font-size: 0.8125rem;
    font-weight: 450;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
  }

  .nav-pill:hover,
  .nav-pill.open {
    background: var(--pill-active-bg);
    color: var(--pill-active-text);
    border-color: var(--pill-active-bg);
  }

  .nav-pill.route-active:not(.open):not(:hover) {
    color: var(--text);
    border-color: var(--pill-border-hover);
  }

  .chevron {
    transition: transform 0.18s cubic-bezier(0.16, 1, 0.3, 1);
    opacity: 0.72;
  }

  .nav-pill.open .chevron {
    transform: rotate(180deg);
    opacity: 1;
  }

  /* ── Floating Rounded Dropdown Panel ──────────────────── */
  .dropdown-shell {
    position: absolute;
    top: 100%;
    left: 0;
    padding-top: 8px;
    z-index: 120;
  }

  .dropdown-panel {
    border-radius: 16px;
    background: var(--menu-bg);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border: 1px solid var(--menu-border);
    box-shadow: var(--menu-shadow), inset 0 1px 0 var(--menu-inner-highlight);
    animation: dropdownIn 160ms cubic-bezier(0.16, 1, 0.3, 1);
    transform-origin: top left;
  }

  @keyframes dropdownIn {
    from {
      opacity: 0;
      transform: translateY(-4px) scale(0.985);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  .dropdown-wide {
    width: 440px;
    max-width: calc(100vw - 32px);
    display: grid;
    grid-template-columns: 164px minmax(0, 1fr);
    gap: 12px;
    padding: 14px;
  }

  .dropdown-compact {
    width: 248px;
    max-width: calc(100vw - 32px);
    padding: 14px;
  }

  .dropdown-col {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .dropdown-col-divider {
    padding-left: 12px;
    border-left: 1px solid var(--border);
  }

  .menu-heading {
    font-size: 0.6875rem;
    font-weight: 500;
    color: var(--text-subtle);
    padding: 2px 10px 6px;
    letter-spacing: 0.01em;
  }

  .menu-heading-gap {
    margin-top: 8px;
  }

  .menu-item {
    display: flex;
    align-items: center;
    padding: 7px 10px;
    border-radius: 8px;
    font-size: 0.8125rem;
    font-weight: 450;
    line-height: 1.35;
    color: var(--text);
    transition: background 0.14s ease, color 0.14s ease;
  }

  .menu-item:hover {
    background: var(--menu-item-hover);
    color: var(--text);
  }

  .menu-item-count {
    justify-content: space-between;
    gap: 10px;
  }

  .menu-count,
  .menu-arrow {
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    color: var(--text-subtle);
    font-variant-numeric: tabular-nums;
  }

  .menu-item-entry {
    padding: 8px 10px;
  }

  .menu-entry-title {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    font-size: 0.8125rem;
    line-height: 1.35;
  }

  .menu-desc {
    margin-top: 8px;
    padding: 0 10px 2px;
    font-size: 0.75rem;
    line-height: 1.48;
    color: var(--text-subtle);
  }

  /* ── Right Actions (Theme Toggle Pill + Mobile Trigger) ─ */
  .nav-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
  }

  .theme-toggle {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 9999px;
    background: var(--pill-bg);
    border: 1px solid var(--pill-border);
    color: var(--text-muted);
    cursor: pointer;
    transition: color 0.15s ease, border-color 0.15s ease, background 0.15s ease;
    line-height: 0;
  }

  .theme-toggle:hover {
    color: var(--text);
    border-color: var(--pill-border-hover);
    background: var(--menu-item-hover);
  }

  .mobile-toggle {
    display: none;
  }

  .mobile-shell {
    display: none;
  }

  a:focus-visible,
  button:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  @media (max-width: 720px) {
    .nav-inner {
      padding: 0 16px;
      grid-template-columns: auto auto;
      justify-content: space-between;
    }

    .pill-nav {
      display: none;
    }

    .mobile-toggle {
      display: inline-flex;
    }

    .mobile-shell {
      display: block;
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      padding: 8px 16px 0;
      z-index: 120;
    }

    .mobile-panel {
      border-radius: 16px;
      background: var(--menu-bg);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      border: 1px solid var(--menu-border);
      box-shadow: var(--menu-shadow), inset 0 1px 0 var(--menu-inner-highlight);
      padding: 10px;
      animation: dropdownIn 160ms cubic-bezier(0.16, 1, 0.3, 1);
      transform-origin: top center;
    }

    .mobile-group {
      padding-bottom: 6px;
      margin-bottom: 6px;
      border-bottom: 1px solid var(--border);
    }

    .mobile-group-last {
      padding-bottom: 0;
      margin-bottom: 0;
      border-bottom: none;
    }

    .mobile-section-link {
      justify-content: space-between;
      font-weight: 500;
    }

    .mobile-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      padding: 2px 10px 6px;
    }

    .mobile-tag {
      display: inline-flex;
      align-items: center;
      padding: 4px 10px;
      border-radius: 9999px;
      background: var(--pill-bg);
      border: 1px solid var(--pill-border);
      font-size: 0.71875rem;
      color: var(--text-muted);
    }

    .mobile-tag:hover {
      color: var(--text);
      border-color: var(--pill-border-hover);
    }
  }
</style>
