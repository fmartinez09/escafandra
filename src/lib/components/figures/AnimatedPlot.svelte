<script>
  import { onMount } from 'svelte';
  import Figure from './Figure.svelte';

  export let label = '';
  export let title = '';
  export let caption = '';
  export let wide = false;
  export let series = [];
  export let xLabel = '';
  export let yLabel = '';
  export let xTicks = [];
  export let yTicks = [];
  export let xDomain = null;
  export let yDomain = null;
  export let animateOnScroll = true;
  export let height = 240;

  const DEFAULT_PALETTE = ['var(--fig-s1)', 'var(--fig-s2)', 'var(--fig-s3)', 'var(--fig-s4)'];
  const SVG_W = 640;
  const pad = { top: 18, right: 20, bottom: 38, left: 52 };

  let hostEl;
  let hiddenIds = new Set();
  let drawn = !animateOnScroll;
  let replayKey = 0;
  let hoverX = null;

  $: plotW = SVG_W - pad.left - pad.right;
  $: plotH = Math.max(100, height - pad.top - pad.bottom);

  function computeExtent(allPoints, domain, idx) {
    if (Array.isArray(domain) && domain.length === 2) return domain;
    if (allPoints.length === 0) return [0, 1];
    let min = Infinity;
    let max = -Infinity;
    for (const pt of allPoints) {
      if (pt[idx] < min) min = pt[idx];
      if (pt[idx] > max) max = pt[idx];
    }
    if (min === max) return [min - 1, max + 1];
    return [min, max];
  }

  $: flatPoints = series.flatMap(s => s.points ?? []);
  $: [xMin, xMax] = computeExtent(flatPoints, xDomain, 0);
  $: [yMin, yMax] = computeExtent(flatPoints, yDomain, 1);

  $: resolvedXTicks = xTicks.length
    ? xTicks
    : Array.from({ length: 5 }, (_, i) => xMin + ((xMax - xMin) / 4) * i);
  $: resolvedYTicks = yTicks.length
    ? yTicks
    : Array.from({ length: 5 }, (_, i) => yMin + ((yMax - yMin) / 4) * i);

  function sx(val) {
    if (xMax === xMin) return pad.left;
    return pad.left + ((val - xMin) / (xMax - xMin)) * plotW;
  }

  function sy(val) {
    if (yMax === yMin) return pad.top + plotH * 0.5;
    return pad.top + plotH - ((val - yMin) / (yMax - yMin)) * plotH;
  }

  function buildPath(points) {
    if (!points || points.length === 0) return '';
    return points
      .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${sx(x).toFixed(2)},${sy(y).toFixed(2)}`)
      .join(' ');
  }

  function formatTick(val) {
    if (Math.abs(val) >= 100 || Number.isInteger(val)) return String(Math.round(val * 10) / 10);
    return Number(val.toFixed(2)).toString();
  }

  $: visibleSeries = series.map((s, idx) => ({
    ...s,
    color: s.color ?? DEFAULT_PALETTE[idx % DEFAULT_PALETTE.length],
    visible: !hiddenIds.has(s.id ?? s.name),
    path: buildPath(s.points),
  }));

  function toggleSeries(id) {
    const next = new Set(hiddenIds);
    if (next.has(id)) {
      next.delete(id);
    } else if (series.length - next.size > 1) {
      next.add(id);
    } else {
      next.clear();
    }
    hiddenIds = next;
  }

  function replay() {
    drawn = false;
    replayKey += 1;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        drawn = true;
      });
    });
  }

  function handlePointerMove(e) {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    if (!rect.width) return;
    const svgX = ((e.clientX - rect.left) / rect.width) * SVG_W;
    if (svgX < pad.left || svgX > SVG_W - pad.right) {
      hoverX = null;
      return;
    }
    const rawX = xMin + ((svgX - pad.left) / plotW) * (xMax - xMin);
    let bestX = null;
    let bestDist = Infinity;
    for (const s of visibleSeries) {
      if (!s.visible || !s.points?.length) continue;
      for (const [px] of s.points) {
        const d = Math.abs(px - rawX);
        if (d < bestDist) {
          bestDist = d;
          bestX = px;
        }
      }
    }
    hoverX = bestX;
  }

  function handlePointerLeave() {
    hoverX = null;
  }

  $: hoverPoints =
    hoverX === null
      ? []
      : visibleSeries
          .filter(s => s.visible && s.points?.length)
          .map(s => {
            let closest = s.points[0];
            let best = Infinity;
            for (const pt of s.points) {
              const d = Math.abs(pt[0] - hoverX);
              if (d < best) {
                best = d;
                closest = pt;
              }
            }
            return { id: s.id ?? s.name, name: s.name, color: s.color, x: closest[0], y: closest[1] };
          });

  onMount(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !animateOnScroll) {
      drawn = true;
      return;
    }
    if (!hostEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some(entry => entry.isIntersecting)) {
          drawn = true;
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(hostEl);
    return () => observer.disconnect();
  });
</script>

<div bind:this={hostEl}>
  <Figure {label} {title} {caption} {wide}>
    <svelte:fragment slot="controls">
      {#if hoverPoints.length > 0}
        <span class="readout" aria-live="polite">
          x={formatTick(hoverX)}
          {#each hoverPoints as hp}
            <span class="readout-item">
              <i class="swatch" style:background={hp.color}></i>
              {formatTick(hp.y)}
            </span>
          {/each}
        </span>
      {/if}
      <button type="button" class="replay-btn" on:click={replay} aria-label="Replay plot animation">
        Replay
      </button>
    </svelte:fragment>

    <svg
      viewBox="0 0 {SVG_W} {height}"
      class="plot-svg"
      role="img"
      aria-label={title || label || 'Line plot'}
      on:pointermove={handlePointerMove}
      on:pointerleave={handlePointerLeave}
    >
      <!-- Horizontal gridlines & Y ticks -->
      {#each resolvedYTicks as tick}
        {@const ty = sy(tick)}
        <line x1={pad.left} y1={ty} x2={SVG_W - pad.right} y2={ty} class="grid-line" />
        <text x={pad.left - 8} y={ty + 3} class="tick-label tick-y">{formatTick(tick)}</text>
      {/each}

      <!-- Vertical gridlines & X ticks -->
      {#each resolvedXTicks as tick}
        {@const tx = sx(tick)}
        <line x1={tx} y1={pad.top} x2={tx} y2={pad.top + plotH} class="grid-line grid-v" />
        <text x={tx} y={pad.top + plotH + 16} class="tick-label tick-x">{formatTick(tick)}</text>
      {/each}

      <!-- Axes -->
      <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} class="axis-line" />
      <line
        x1={pad.left}
        y1={pad.top + plotH}
        x2={SVG_W - pad.right}
        y2={pad.top + plotH}
        class="axis-line"
      />

      {#if xLabel}
        <text x={pad.left + plotW * 0.5} y={height - 4} class="axis-title">{xLabel}</text>
      {/if}
      {#if yLabel}
        <text
          x={14}
          y={pad.top + plotH * 0.5}
          transform="rotate(-90 14 {pad.top + plotH * 0.5})"
          class="axis-title"
        >
          {yLabel}
        </text>
      {/if}

      <!-- Series lines -->
      {#key replayKey}
        {#each visibleSeries as s, idx}
          {#if s.visible && s.path}
            <path
              d={s.path}
              fill="none"
              stroke={s.color}
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-dasharray={s.dashed ? '4 4' : '1'}
              pathLength="1"
              class="series-path"
              class:is-drawn={drawn}
              class:is-dashed={Boolean(s.dashed)}
              style:--draw-delay="{idx * 90}ms"
            />
          {/if}
        {/each}
      {/key}

      <!-- Hover crosshair -->
      {#if hoverX !== null}
        {@const cx = sx(hoverX)}
        <line x1={cx} y1={pad.top} x2={cx} y2={pad.top + plotH} class="crosshair" />
        {#each hoverPoints as hp}
          <circle cx={sx(hp.x)} cy={sy(hp.y)} r="3.5" fill={hp.color} stroke="var(--fig-bg)" stroke-width="1.5" />
        {/each}
      {/if}
    </svg>

    <svelte:fragment slot="legend">
      {#each visibleSeries as s}
        {@const key = s.id ?? s.name}
        <button
          type="button"
          class="legend-btn"
          class:is-hidden={!s.visible}
          on:click={() => toggleSeries(key)}
        >
          <span class="legend-line" class:dashed={Boolean(s.dashed)} style:border-color={s.color}></span>
          <span>{s.name}</span>
        </button>
      {/each}
    </svelte:fragment>
  </Figure>
</div>

<style>
  .plot-svg {
    width: 100%;
    height: auto;
    display: block;
    overflow: visible;
    touch-action: pan-y;
  }

  .grid-line {
    stroke: var(--fig-grid);
    stroke-width: 1;
    stroke-dasharray: 2 3;
  }

  .grid-v {
    opacity: 0.6;
  }

  .axis-line {
    stroke: var(--border-strong);
    stroke-width: 1;
  }

  .tick-label {
    font-family: var(--font-mono);
    font-size: 9.5px;
    font-variant-numeric: tabular-nums;
    fill: var(--fig-muted);
  }

  .tick-y {
    text-anchor: end;
  }

  .tick-x {
    text-anchor: middle;
  }

  .axis-title {
    font-family: var(--font-mono);
    font-size: 9.5px;
    fill: var(--fig-muted);
    text-anchor: middle;
  }

  .series-path:not(.is-dashed) {
    stroke-dashoffset: 1;
    transition: stroke-dashoffset 0.85s cubic-bezier(0.22, 1, 0.36, 1) var(--draw-delay, 0ms);
  }

  .series-path.is-drawn:not(.is-dashed) {
    stroke-dashoffset: 0;
  }

  .series-path.is-dashed {
    opacity: 0;
    transition: opacity 0.55s ease var(--draw-delay, 0ms);
  }

  .series-path.is-dashed.is-drawn {
    opacity: 0.9;
  }

  .crosshair {
    stroke: var(--fig-muted);
    stroke-width: 1;
    stroke-dasharray: 2 2;
    opacity: 0.7;
  }

  .replay-btn {
    background: none;
    border: 1px solid var(--border);
    border-radius: 3px;
    padding: 2px 8px;
    font-family: var(--font-mono);
    font-size: 0.625rem;
    color: var(--text-subtle);
    cursor: pointer;
    transition: color 0.15s, border-color 0.15s;
  }

  .replay-btn:hover {
    color: var(--accent);
    border-color: var(--accent);
  }

  .readout {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-family: var(--font-mono);
    font-size: 0.625rem;
    font-variant-numeric: tabular-nums;
    color: var(--text-muted);
    margin-right: 6px;
  }

  .readout-item {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .swatch {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    display: inline-block;
  }

  .legend-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    background: none;
    border: none;
    padding: 2px 0;
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    color: var(--text-muted);
    cursor: pointer;
    transition: opacity 0.15s, color 0.15s;
  }

  .legend-btn:hover {
    color: var(--text);
  }

  .legend-btn.is-hidden {
    opacity: 0.38;
  }

  .legend-line {
    width: 14px;
    height: 0;
    border-top: 2px solid;
    display: inline-block;
  }

  .legend-line.dashed {
    border-top-style: dashed;
  }

  @media (prefers-reduced-motion: reduce) {
    .series-path:not(.is-dashed) {
      transition: none;
      stroke-dashoffset: 0;
    }

    .series-path.is-dashed {
      transition: none;
      opacity: 0.9;
    }
  }
</style>
