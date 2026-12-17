<svelte:head>
  <title>About — Fernando Martínez</title>
</svelte:head>

<div class="about">
  <aside class="about-sidebar">
    <span class="about-idx">04</span>
    <h1>About</h1>
  </aside>

  <section class="about-body">
    <div class="about-bar">
      <span>Profile</span>
    </div>
    <p>Coming soon.</p>
  </section>
</div>

<style>
  .about {
    max-width: var(--page-w);
    margin: 0 auto;
    padding: 48px 28px 72px;
    display: grid;
    grid-template-columns: 260px minmax(0, 1fr);
    gap: 56px;
    align-items: start;
  }

  .about-sidebar {
    padding-bottom: 24px;
    border-bottom: 1px solid var(--border);
  }

  .about-idx {
    display: block;
    font-family: var(--font-mono);
    font-size: 0.6875rem;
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
  }

  .about-bar {
    padding-bottom: 10px;
    border-bottom: 1px solid var(--border);
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    color: var(--text-subtle);
    margin-bottom: 20px;
  }

  p {
    color: var(--text-muted);
    font-size: 0.9375rem;
    line-height: 1.65;
  }

  @media (max-width: 860px) {
    .about {
      grid-template-columns: 1fr;
      gap: 32px;
      padding: 36px 28px 56px;
    }
  }

  @media (max-width: 640px) {
    .about {
      padding: 32px 16px 56px;
    }
  }
</style>
