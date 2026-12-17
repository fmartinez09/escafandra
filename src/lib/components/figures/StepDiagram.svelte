<script>
  import { onDestroy, onMount } from 'svelte';
  import Figure from './Figure.svelte';

  export let label = '';
  export let title = '';
  export let caption = '';
  export let wide = false;
  export let steps = [];
  export let autoplayMs = 0;

  let index = 0;
  let playing = autoplayMs > 0;
  let timer = null;

  $: safeIndex = steps.length ? Math.min(index, steps.length - 1) : 0;
  $: activeStep = steps[safeIndex] ?? null;

  function setStep(next) {
    if (!steps.length) return;
    index = (next + steps.length) % steps.length;
  }

  function stopTimer() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function startTimer() {
    stopTimer();
    if (!playing || steps.length <= 1 || autoplayMs <= 0) return;
    timer = setInterval(() => {
      setStep(index + 1);
    }, autoplayMs);
  }

  function togglePlay() {
    playing = !playing;
    if (playing) {
      if (autoplayMs <= 0) autoplayMs = 2400;
      startTimer();
    } else {
      stopTimer();
    }
  }

  function handleKeydown(e) {
    if (steps.length <= 1) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      playing = false;
      stopTimer();
      setStep(safeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      playing = false;
      stopTimer();
      setStep(safeIndex - 1);
    }
  }

  onMount(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) playing = false;
    startTimer();
  });

  onDestroy(stopTimer);
</script>

<Figure {label} {title} {caption} {wide}>
  <svelte:fragment slot="controls">
    {#if steps.length > 0}
      <div class="step-tabs" role="tablist" aria-label="Diagram steps" on:keydown={handleKeydown}>
        {#each steps as s, i}
          <button
            type="button"
            role="tab"
            class="step-tab"
            class:active={i === safeIndex}
            aria-selected={i === safeIndex}
            on:click={() => {
              playing = false;
              stopTimer();
              setStep(i);
            }}
          >
            <span class="step-num">{String(i + 1).padStart(2, '0')}</span>
            <span class="step-name">{s.label}</span>
          </button>
        {/each}
      </div>
      {#if steps.length > 1}
        <button type="button" class="play-btn" on:click={togglePlay}>
          {playing ? 'Pause' : 'Play'}
        </button>
      {/if}
    {/if}
  </svelte:fragment>

  <div class="step-stage">
    <slot index={safeIndex} step={activeStep} />
  </div>

  {#if activeStep?.note}
    <p class="step-note">{activeStep.note}</p>
  {/if}
</Figure>

<style>
  .step-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  .step-tab {
    display: inline-flex;
    align-items: baseline;
    gap: 5px;
    background: none;
    border: 1px solid var(--border);
    border-radius: 3px;
    padding: 3px 8px;
    font-family: var(--font-mono);
    font-size: 0.625rem;
    color: var(--text-subtle);
    cursor: pointer;
    transition: color 0.15s, border-color 0.15s, background-color 0.15s;
  }

  .step-tab:hover {
    color: var(--text);
    border-color: var(--border-strong);
  }

  .step-tab.active {
    color: var(--accent);
    border-color: var(--accent);
    background: var(--accent-muted);
  }

  .step-num {
    font-variant-numeric: tabular-nums;
    opacity: 0.75;
  }

  .play-btn {
    background: none;
    border: 1px solid var(--border);
    border-radius: 3px;
    padding: 3px 8px;
    font-family: var(--font-mono);
    font-size: 0.625rem;
    color: var(--text-subtle);
    cursor: pointer;
    transition: color 0.15s, border-color 0.15s;
  }

  .play-btn:hover {
    color: var(--accent);
    border-color: var(--accent);
  }

  .step-stage {
    width: 100%;
  }

  .step-note {
    margin-top: 12px;
    padding-top: 10px;
    border-top: 1px solid var(--border);
    font-family: var(--font-body);
    font-size: 0.8125rem;
    line-height: 1.5;
    color: var(--text-muted);
  }
</style>
