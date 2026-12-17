# Publishing content

Create a Markdown file in the section that fits the work:

- `src/research/`: papers, preprints, and work intended to make an original contribution.
- `src/projects/`: built artifacts, tools, experiments, repositories, and systems, whether or not related to research.
- `src/notes/`: surveys, lecture notes, reading notes, technical notes, paper reproductions, idea explorations, and small experiments.

The filename becomes the URL slug. For example, `src/notes/reading-log.md` is published at `/notes/reading-log`.

```yaml
---
title: "Reading log"
date: "04-10-2026"
author: "Fernando Martínez"
summary: "Notes on recent reading."
tags:
  - Distributed Systems
  - "My new topic"
---
```

Tags are optional, free-form text labels. Add as many as you need, omit `tags`, or use `tags: []` for an untagged article. New tags automatically appear in the section's filters when an article is published; there is no separate tag registry to edit. Clicking a tag opens a shareable filter URL. Tag names are case-sensitive, so reuse the same spelling for the same topic. Quote labels containing YAML punctuation such as colons or hashes.

Possible labels include Automata Theory, Distributed Systems, LLM Agents & Harnesses, Model Checking, Computability, Software Testing, and Observability. These are examples, not a required or exhaustive list.

Use `draft: true` to keep work out of the lists and prevent its article URL from being published. Remove it or set `draft: false` when ready. Research and Projects can remain empty until there is work to publish.

`excerpt` is still supported as an alternative to `summary`. Existing `/blog` links redirect to `/notes`.

## Interactive HTML/SVG Figures

Markdown posts (`.md` via `mdsvex`) can import reusable figure components from `$lib/components/figures` inside a `<script>` block right below the frontmatter:

```svelte
<script>
  import { Figure, AnimatedPlot, StepDiagram } from '$lib/components/figures';

  const series = [
    { id: 'raft', name: 'Raft', points: [[1, 1.2], [2, 2.4], [4, 4.1], [8, 6.8]] },
    { id: 'fdb', name: 'FDB Sequencer', points: [[1, 0.8], [2, 1.3], [4, 2.0], [8, 2.9]], dashed: true },
  ];

  const steps = [
    { label: 'Propose', note: 'Coordinator batches mutations into a transaction window.' },
    { label: 'Resolve', note: 'Resolvers check read/write conflict ranges in memory.' },
    { label: 'Commit', note: 'TLogs persist commits before replying to the client.' },
  ];
</script>
```

### 1. Animated Line Plot (`AnimatedPlot`)

Draws gridlines, axes, scroll-triggered `stroke-dashoffset` line animation, interactive series toggles, and a pointer crosshair readout:

```svelte
<AnimatedPlot
  label="Fig. 01"
  title="Commit latency vs. concurrency"
  caption="P99 commit latency (ms) across client concurrency levels."
  xLabel="Concurrent clients"
  yLabel="Latency (ms)"
  {series}
  wide
/>
```

### 2. Interactive Step Diagram (`StepDiagram`)

Provides numbered step tabs, optional `autoplayMs`, keyboard Left/Right navigation, and passes `let:index let:step` to your custom inline SVG or HTML diagram:

```svelte
<StepDiagram
  label="Fig. 02"
  title="Transaction commit pipeline"
  caption="Step through the commit stages."
  {steps}
  let:index
>
  <svg viewBox="0 0 560 120" width="100%">
    <rect x="20" y="30" width="120" height="50" rx="4"
      fill="none" stroke={index === 0 ? 'var(--fig-s2)' : 'var(--fig-grid)'} stroke-width="1.5" />
    <text x="80" y="60" text-anchor="middle" fill="var(--fig-ink)" font-size="12">Propose</text>
  </svg>
</StepDiagram>
```

### 3. Custom SVG/HTML Frame (`Figure`)

Wrap any bespoke animated HTML/SVG visualization with `<Figure label="Fig. 03" title="..." caption="..." wide>`.

### Theme-Safe CSS Tokens for Custom SVGs

Use these variables in custom diagrams so dark and light modes stay crisp automatically:
- `--fig-bg`: figure surface background
- `--fig-grid`: hairline gridlines and inactive borders
- `--fig-ink`: primary SVG text and strokes
- `--fig-muted`: secondary labels and annotations
- `--fig-s1`, `--fig-s2`, `--fig-s3`, `--fig-s4`: series / highlight colors (blue, accent magenta, cyan, slate)
