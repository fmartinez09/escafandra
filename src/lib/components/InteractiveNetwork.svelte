<script>
  import { onMount } from 'svelte';

  export let variant = 'plate';
  export let cornerSignature = '';

  let canvas;
  let container;
  let stage;

  // Universally supported single-cell glyphs ordered from sparse substrate to dense peaks
  const GLYPHS = ['·', ':', '∘', '─', '╱', '╲', '≺', '⊢', '≡', '∃', '∀', 'Δ', 'Σ', 'Π', 'ω', '◈'];
  const GLYPH_INDEX = Object.fromEntries(GLYPHS.map((g, i) => [g, i]));
  const ATLAS_CELL = 14;
  const JUMP_TOKENS = ['∃', '∀', "0'", '⊢', '≺'];

  // Deterministic 2D Simplex noise tables (zero per-frame allocations)
  const GRAD2 = [
    [1, 1], [-1, 1], [1, -1], [-1, -1],
    [1, 0], [-1, 0], [0, 1], [0, -1],
  ];
  const PERM = new Uint8Array(512);
  const PERM_MOD8 = new Uint8Array(512);
  {
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) p[i] = i;
    let seed = 1337;
    for (let i = 255; i > 0; i--) {
      seed = (seed * 16807) % 2147483647;
      const j = seed % (i + 1);
      const tmp = p[i];
      p[i] = p[j];
      p[j] = tmp;
    }
    for (let i = 0; i < 512; i++) {
      PERM[i] = p[i & 255];
      PERM_MOD8[i] = PERM[i] & 7;
    }
  }

  const F2 = 0.5 * (Math.sqrt(3) - 1);
  const G2 = (3 - Math.sqrt(3)) / 6;

  function simplex2D(xin, yin) {
    let n0 = 0;
    let n1 = 0;
    let n2 = 0;

    const s = (xin + yin) * F2;
    const i = Math.floor(xin + s);
    const j = Math.floor(yin + s);
    const t = (i + j) * G2;
    const X0 = i - t;
    const Y0 = j - t;
    const x0 = xin - X0;
    const y0 = yin - Y0;

    const i1 = x0 > y0 ? 1 : 0;
    const j1 = x0 > y0 ? 0 : 1;

    const x1 = x0 - i1 + G2;
    const y1 = y0 - j1 + G2;
    const x2 = x0 - 1 + 2 * G2;
    const y2 = y0 - 1 + 2 * G2;

    const ii = i & 255;
    const jj = j & 255;

    let t0 = 0.5 - x0 * x0 - y0 * y0;
    if (t0 >= 0) {
      const gi0 = PERM_MOD8[ii + PERM[jj]];
      const g = GRAD2[gi0];
      t0 *= t0;
      n0 = t0 * t0 * (g[0] * x0 + g[1] * y0);
    }

    let t1 = 0.5 - x1 * x1 - y1 * y1;
    if (t1 >= 0) {
      const gi1 = PERM_MOD8[ii + i1 + PERM[jj + j1]];
      const g = GRAD2[gi1];
      t1 *= t1;
      n1 = t1 * t1 * (g[0] * x1 + g[1] * y1);
    }

    let t2 = 0.5 - x2 * x2 - y2 * y2;
    if (t2 >= 0) {
      const gi2 = PERM_MOD8[ii + 1 + PERM[jj + 1]];
      const g = GRAD2[gi2];
      t2 *= t2;
      n2 = t2 * t2 * (g[0] * x2 + g[1] * y2);
    }

    return 70 * (n0 + n1 + n2);
  }

  onMount(() => {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let destroyed = false;

    let width = 0;
    let height = 430;
    let dpr = 1;

    // Grid system (adaptive spacing keeps ultrawide banners smooth at 60fps)
    let grid = [];
    let spacing = 12;
    let cols = 0;
    let rows = 0;

    let time = 0;
    const mouse = { x: -1000, y: -1000, active: false };

    const colors = {
      bg: '#101010',
      haloRgb: '16, 16, 16',
      nodeBase: '120, 170, 255',
      accent: '230, 73, 128',
      kgLine: '255, 255, 255',
      labelBase: '165, 198, 255',
      labelBright: '237, 237, 237',
    };

    // Offscreen glyph sprite sheet: 16 glyphs x 3 color rows (0: nodeBase, 1: accent, 2: kgLine)
    let glyphAtlas = null;
    let atlasDpr = 0;

    function buildGlyphAtlas() {
      if (typeof document === 'undefined' || destroyed) return;
      const targetDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (!glyphAtlas) {
        glyphAtlas = document.createElement('canvas');
      }
      atlasDpr = targetDpr;
      glyphAtlas.width = GLYPHS.length * ATLAS_CELL * atlasDpr;
      glyphAtlas.height = 3 * ATLAS_CELL * atlasDpr;

      const actx = glyphAtlas.getContext('2d');
      if (!actx) return;
      actx.setTransform(atlasDpr, 0, 0, atlasDpr, 0, 0);
      actx.clearRect(0, 0, GLYPHS.length * ATLAS_CELL, 3 * ATLAS_CELL);
      actx.font = '500 10.5px "JetBrains Mono", ui-monospace, "Cascadia Mono", "DejaVu Sans Mono", monospace';
      actx.textAlign = 'center';
      actx.textBaseline = 'middle';

      const rowColors = [
        `rgb(${colors.nodeBase})`,
        `rgb(${colors.accent})`,
        `rgb(${colors.kgLine})`,
      ];

      for (let row = 0; row < rowColors.length; row++) {
        actx.fillStyle = rowColors[row];
        const cy = row * ATLAS_CELL + ATLAS_CELL * 0.52;
        for (let g = 0; g < GLYPHS.length; g++) {
          const cx = g * ATLAS_CELL + ATLAS_CELL * 0.5;
          actx.fillText(GLYPHS[g], cx, cy);
        }
      }
    }

    function updateColors() {
      if (typeof window === 'undefined') return;
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';

      if (isLight) {
        colors.bg = '#f1f0ec';
        colors.haloRgb = '241, 240, 236';
        colors.nodeBase = '37, 99, 235';
        colors.accent = '214, 51, 108';
        colors.kgLine = '17, 24, 39';
        colors.labelBase = '30, 64, 175';
        colors.labelBright = '15, 23, 42';
      } else {
        colors.bg = '#101010';
        colors.haloRgb = '16, 16, 16';
        colors.nodeBase = '120, 170, 255';
        colors.accent = '230, 73, 128';
        colors.kgLine = '255, 255, 255';
        colors.labelBase = '165, 198, 255';
        colors.labelBright = '237, 237, 237';
      }

      buildGlyphAtlas();
    }

    // Living braided Arithmetical / Hyperarithmetical Hierarchy topology
    let hNodes = [];
    let hNodeMap = new Map();
    let hEdges = [];
    let outgoingEdges = new Map();
    let jumpPulses = [];

    function makeNode(id, sym, sub, sup, tagKind, tagText, colFrac, lane, isLimit = false) {
      const padX = Math.max(40, Math.min(88, width * 0.075));
      const maxSpan = variant === 'banner' ? 1040 : width;
      const usableW = Math.max(120, Math.min(width - padX * 2, maxSpan));
      const startX = (width - usableW) * 0.5;
      const centerY = height * 0.47;
      const spreadY = Math.min(92, height * 0.27);
      const bx = startX + usableW * colFrac;
      const by = centerY + lane * spreadY;
      return {
        id,
        sym,
        sub,
        sup,
        tagKind,
        tagText,
        bx,
        by,
        x: bx,
        y: by,
        energy: isLimit ? 0.22 : 0.08,
        accentEnergy: 0,
        cooldown: 0,
        isLimit,
      };
    }

    function initHierarchy() {
      hNodes = [];
      hNodeMap = new Map();
      hEdges = [];
      outgoingEdges = new Map();
      jumpPulses = [];

      const compact = width < 520;

      if (compact) {
        hNodes = [
          makeNode('D0', 'Δ', '0', '0', 'plain', '0', 0.00, 0),
          makeNode('S1', 'Σ', '1', '0', 'plain', '∃', 0.24, -1),
          makeNode('P1', 'Π', '1', '0', 'plain', '∀', 0.24, 1),
          makeNode('D2', 'Δ', '2', '0', 'plain', "0'", 0.50, 0),
          makeNode('S2', 'Σ', '2', '0', 'plain', '∃∀', 0.74, -1),
          makeNode('P2', 'Π', '2', '0', 'plain', '∀∃', 0.74, 1),
          makeNode('Dw', 'Δ', '1', '1', 'ck', '', 1.00, 0, true),
        ];
      } else {
        hNodes = [
          makeNode('D0', 'Δ', '0', '0', 'plain', '0', 0.00, 0),
          makeNode('S1', 'Σ', '1', '0', 'plain', '∃', 0.16, -1),
          makeNode('P1', 'Π', '1', '0', 'plain', '∀', 0.16, 1),
          makeNode('D2', 'Δ', '2', '0', 'plain', "0'", 0.32, 0),
          makeNode('S2', 'Σ', '2', '0', 'plain', '∃∀', 0.48, -1),
          makeNode('P2', 'Π', '2', '0', 'plain', '∀∃', 0.48, 1),
          makeNode('D3', 'Δ', '3', '0', 'plain', "0''", 0.64, 0),
          makeNode('S3', 'Σ', '3', '0', 'plain', '∃∀∃', 0.79, -1),
          makeNode('P3', 'Π', '3', '0', 'plain', '∀∃∀', 0.79, 1),
          makeNode('Dw', 'Δ', 'ω', '0', 'omega', '', 0.91, 0),
          makeNode('D11', 'Δ', '1', '1', 'ck', '', 1.00, 0, true),
        ];
      }

      for (const n of hNodes) {
        hNodeMap.set(n.id, n);
        outgoingEdges.set(n.id, []);
      }

      const addEdge = (fromId, toId, kind, curveSign = 0) => {
        const from = hNodeMap.get(fromId);
        const to = hNodeMap.get(toId);
        if (!from || !to) return;
        const edge = { from, to, kind, curveSign, glow: 0 };
        hEdges.push(edge);
        outgoingEdges.get(fromId).push(edge);
      };

      if (compact) {
        addEdge('D0', 'S1', 'braid', -1);
        addEdge('D0', 'P1', 'braid', 1);
        addEdge('S1', 'D2', 'braid', -1);
        addEdge('P1', 'D2', 'braid', 1);
        addEdge('D2', 'S2', 'braid', -1);
        addEdge('D2', 'P2', 'braid', 1);
        addEdge('S2', 'Dw', 'braid', -1);
        addEdge('P2', 'Dw', 'braid', 1);
        addEdge('S1', 'S2', 'jump', -0.4);
        addEdge('P1', 'P2', 'jump', 0.4);
      } else {
        addEdge('D0', 'S1', 'braid', -1);
        addEdge('D0', 'P1', 'braid', 1);
        addEdge('S1', 'D2', 'braid', -1);
        addEdge('P1', 'D2', 'braid', 1);
        addEdge('D2', 'S2', 'braid', -1);
        addEdge('D2', 'P2', 'braid', 1);
        addEdge('S2', 'D3', 'braid', -1);
        addEdge('P2', 'D3', 'braid', 1);
        addEdge('D3', 'S3', 'braid', -1);
        addEdge('D3', 'P3', 'braid', 1);
        addEdge('S3', 'Dw', 'braid', -1);
        addEdge('P3', 'Dw', 'braid', 1);
        addEdge('Dw', 'D11', 'braid', 0);

        // Subtle horizontal inclusion edges
        addEdge('S1', 'S2', 'jump', -0.35);
        addEdge('S2', 'S3', 'jump', -0.35);
        addEdge('P1', 'P2', 'jump', 0.35);
        addEdge('P2', 'P3', 'jump', 0.35);
      }
    }

    function getEdgeControlPoint(edge) {
      const mx = (edge.from.x + edge.to.x) * 0.5;
      const my = (edge.from.y + edge.to.y) * 0.5;
      const dx = edge.to.x - edge.from.x;
      const dy = edge.to.y - edge.from.y;
      const len = Math.max(1, Math.sqrt(dx * dx + dy * dy));
      const nx = -dy / len;
      const ny = dx / len;
      const offset = edge.curveSign * Math.min(20, len * 0.16);
      return { cx: mx + nx * offset, cy: my + ny * offset };
    }

    function evalEdgePoint(edge, t) {
      const { cx, cy } = getEdgeControlPoint(edge);
      const u = 1 - t;
      return {
        x: u * u * edge.from.x + 2 * u * t * cx + t * t * edge.to.x,
        y: u * u * edge.from.y + 2 * u * t * cy + t * t * edge.to.y,
      };
    }

    function spawnPulseFromNode(nodeId) {
      if (jumpPulses.length >= 5) return;
      const out = outgoingEdges.get(nodeId);
      if (!out || out.length === 0) return;
      const edge = out[Math.floor(Math.random() * out.length)];
      jumpPulses.push({
        edge,
        progress: 0,
        speed: 0.009 + Math.random() * 0.007,
        token: JUMP_TOKENS[Math.floor(Math.random() * JUMP_TOKENS.length)],
        x: edge.from.x,
        y: edge.from.y,
      });
    }

    function initSystem() {
      grid = [];
      spacing = width > 1600 ? 16 : width > 1100 ? 14 : 12;
      cols = Math.ceil(width / spacing) + 2;
      rows = Math.ceil(height / spacing) + 2;

      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          grid.push({
            c,
            r,
            ox: c * spacing,
            oy: r * spacing,
            x: c * spacing,
            y: r * spacing,
            vx: 0,
            vy: 0,
            mouseActivation: 0,
            waveActivation: 0,
            edgeBias: 0,
            edgeGlyph: null,
            pulseBoost: 0,
            nodeMask: 1,
            phaseOffset: Math.random() * Math.PI * 2,
            isKgCapable: Math.random() < 0.05,
          });
        }
      }

      initHierarchy();
    }

    function resize() {
      if (!container || !canvas) return;
      width = stage ? stage.clientWidth : container.clientWidth;
      height = stage ? stage.clientHeight || 430 : 430;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (dpr !== atlasDpr) {
        buildGlyphAtlas();
      }
      initSystem();
    }

    // Isotropic 2-octave domain-warped 2D simplex field (no axis-aligned diamonds)
    function organicField(x, y, t) {
      const scale = 0.0052;
      const nx = x * scale;
      const ny = y * scale;

      const wx = simplex2D(nx * 0.75 + t * 0.06, ny * 0.75 - t * 0.04);
      const wy = simplex2D(nx * 0.75 - t * 0.05 + 17.3, ny * 0.75 + t * 0.07 + 9.1);

      const n1 = simplex2D(nx + wx * 0.9 + t * 0.09, ny + wy * 0.9 - t * 0.06);
      const n2 = simplex2D(
        nx * 2.1 - wy * 0.5 - t * 0.13 + 31.7,
        ny * 2.1 + wx * 0.5 + t * 0.10 + 13.4
      );
      return n1 * 0.68 + n2 * 0.32;
    }

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    updateColors();
    const observer = new MutationObserver(updateColors);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!destroyed) buildGlyphAtlas();
      });
    }

    resize();
    window.addEventListener('resize', resize);

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined' && stage) {
      resizeObserver = new ResizeObserver(() => {
        if (!destroyed && stage && (stage.clientWidth !== width || stage.clientHeight !== height)) {
          resize();
        }
      });
      resizeObserver.observe(stage);
    }

    // Propagating waves state (preserved intact)
    const waves = [];

    function updateHierarchy() {
      // Spawn Turing-jump quantifier pulses periodically from Δ₀⁰
      if (jumpPulses.length < 4 && Math.random() < 0.018) {
        spawnPulseFromNode('D0');
      }

      for (const node of hNodes) {
        if (node.cooldown > 0) node.cooldown--;

        // Keep hierarchy nodes architecturally anchored and serene
        node.x = node.bx;
        node.y = node.by;

        // Read-only illumination reaction to explosion waves (no position bounce)
        for (let wIdx = 0; wIdx < waves.length; wIdx++) {
          const w = waves[wIdx];
          const dx = node.x - w.x;
          const dy = node.y - w.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const ringDist = Math.abs(dist - w.radius);
          if (ringDist < 36) {
            const impact = Math.exp(-(ringDist * ringDist) / (18 * 18)) * w.intensity;
            node.energy = Math.min(1, node.energy + impact * 0.09);
            node.accentEnergy = Math.min(1, node.accentEnergy + impact * 0.13);
            if (node.cooldown === 0 && impact > 0.32) {
              node.cooldown = 45;
              spawnPulseFromNode(node.id);
            }
          }
        }

        // Cursor proximity illumination (no position pull)
        if (mouse.active) {
          const dx = mouse.x - node.x;
          const dy = mouse.y - node.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 130) {
            const inf = 1 - dist / 130;
            node.energy = Math.min(1, node.energy + inf * 0.08);
            node.accentEnergy = Math.min(1, node.accentEnergy + inf * 0.10);
          }
        }

        // Slow, phosphor-like decay toward calm resting state
        const restEnergy = node.isLimit ? 0.20 : 0.07;
        node.energy = restEnergy + (node.energy - restEnergy) * 0.965;
        node.accentEnergy *= 0.955;
      }

      for (const edge of hEdges) {
        edge.glow *= 0.94;
      }

      for (let i = jumpPulses.length - 1; i >= 0; i--) {
        const pulse = jumpPulses[i];
        pulse.progress += pulse.speed;
        pulse.edge.glow = Math.max(pulse.edge.glow, 0.85);

        if (pulse.progress >= 1) {
          const target = pulse.edge.to;
          target.energy = Math.min(1, target.energy + 0.34);
          target.accentEnergy = Math.min(1, target.accentEnergy + 0.45);

          const nextEdges = outgoingEdges.get(target.id);
          if (nextEdges && nextEdges.length > 0 && Math.random() < 0.72) {
            pulse.edge = nextEdges[Math.floor(Math.random() * nextEdges.length)];
            pulse.progress = 0;
            pulse.token = JUMP_TOKENS[Math.floor(Math.random() * JUMP_TOKENS.length)];
          } else {
            jumpPulses.splice(i, 1);
            continue;
          }
        }

        const pt = evalEdgePoint(pulse.edge, pulse.progress);
        pulse.x = pt.x;
        pulse.y = pt.y;
      }
    }

    function injectHierarchyOntoGrid() {
      // Reset per-frame coupling fields
      for (let i = 0; i < grid.length; i++) {
        const p = grid[i];
        p.edgeBias = 0;
        p.edgeGlyph = null;
        p.pulseBoost = 0;
        p.nodeMask = 1;
      }

      // 1. Subtle directional glyph bias along hierarchy edges (bounded cell box)
      for (let eIdx = 0; eIdx < hEdges.length; eIdx++) {
        const edge = hEdges[eIdx];
        const dx = edge.to.x - edge.from.x;
        const dy = edge.to.y - edge.from.y;
        const slope = dy / Math.max(12, Math.abs(dx));
        const dirGlyph = slope < -0.25 ? '╱' : slope > 0.25 ? '╲' : '─';

        const samples = 10;
        for (let s = 1; s < samples; s++) {
          const pt = evalEdgePoint(edge, s / samples);
          const cc = Math.round(pt.x / spacing);
          const rr = Math.round(pt.y / spacing);
          const cMin = Math.max(0, cc - 1);
          const cMax = Math.min(cols - 1, cc + 1);
          const rMin = Math.max(0, rr - 1);
          const rMax = Math.min(rows - 1, rr + 1);

          for (let c = cMin; c <= cMax; c++) {
            for (let r = rMin; r <= rMax; r++) {
              const p = grid[c * rows + r];
              const d = Math.hypot(p.ox - pt.x, p.oy - pt.y);
              if (d < 14) {
                const bias = (1 - d / 14) * (0.14 + edge.glow * 0.24);
                if (bias > p.edgeBias) {
                  p.edgeBias = bias;
                  p.edgeGlyph = dirGlyph;
                }
              }
            }
          }
        }
      }

      // 2. Traveling Turing-jump pulse glow (bounded radius 28px)
      const pulseRadius = 28;
      const cellSpanPulse = Math.ceil(pulseRadius / spacing);
      for (let i = 0; i < jumpPulses.length; i++) {
        const pulse = jumpPulses[i];
        const cc = Math.round(pulse.x / spacing);
        const rr = Math.round(pulse.y / spacing);
        const cMin = Math.max(0, cc - cellSpanPulse);
        const cMax = Math.min(cols - 1, cc + cellSpanPulse);
        const rMin = Math.max(0, rr - cellSpanPulse);
        const rMax = Math.min(rows - 1, rr + cellSpanPulse);

        for (let c = cMin; c <= cMax; c++) {
          for (let r = rMin; r <= rMax; r++) {
            const p = grid[c * rows + r];
            const dx = p.ox - pulse.x;
            const dy = p.oy - pulse.y;
            const dSq = dx * dx + dy * dy;
            if (dSq < pulseRadius * pulseRadius) {
              const inf = (1 - Math.sqrt(dSq) / pulseRadius) * 0.55;
              p.pulseBoost = Math.min(0.55, p.pulseBoost + inf);
            }
          }
        }
      }

      // 3. Soft node exclusion halo (radius 22px) so class labels read crisply
      const maskRadius = 22;
      const cellSpanMask = Math.ceil(maskRadius / spacing);
      for (let i = 0; i < hNodes.length; i++) {
        const node = hNodes[i];
        const cc = Math.round(node.x / spacing);
        const rr = Math.round(node.y / spacing);
        const cMin = Math.max(0, cc - cellSpanMask);
        const cMax = Math.min(cols - 1, cc + cellSpanMask);
        const rMin = Math.max(0, rr - cellSpanMask);
        const rMax = Math.min(rows - 1, rr + cellSpanMask);

        for (let c = cMin; c <= cMax; c++) {
          for (let r = rMin; r <= rMax; r++) {
            const p = grid[c * rows + r];
            const d = Math.hypot(p.ox - node.x, p.oy - node.y);
            if (d < maskRadius) {
              const factor = 0.14 + 0.86 * (d / maskRadius);
              if (factor < p.nodeMask) p.nodeMask = factor;
            }
          }
        }
      }
    }

    function pickGlyph(p, totalActivation, rawNoise) {
      if (totalActivation > 1.25) {
        if (p.pulseBoost > 0.25) return '◈';
        if (p.ox > width * 0.84) return ((p.c + p.r) & 1) === 0 ? 'ω' : 'Δ';
        return ((p.c + p.r) & 1) === 0 ? 'Δ' : 'ω';
      }

      const centerY = height * 0.47;
      const bandOffset = p.oy - centerY;
      const farRight = p.ox > width * 0.84;

      if (totalActivation > 0.92) {
        const m = (p.c * 3 + p.r * 5) & 3;
        if (farRight) {
          return m === 0 ? 'ω' : m === 1 ? 'Δ' : m === 2 ? '≺' : '∃';
        }
        if (bandOffset < -28) {
          return m === 0 ? '∃' : m === 1 ? 'Σ' : m === 2 ? '∃' : 'Δ';
        }
        if (bandOffset > 28) {
          return m === 0 ? '∀' : m === 1 ? 'Π' : m === 2 ? '∀' : 'Δ';
        }
        return m === 0 ? 'Δ' : m === 1 ? '≡' : m === 2 ? '⊢' : '∃';
      }

      if (totalActivation > 0.62) {
        if (p.edgeGlyph && p.edgeBias > 0.14) {
          return p.edgeGlyph;
        }
        const m = (p.c + p.r) & 3;
        if (farRight) {
          return m === 0 ? 'ω' : m === 1 ? '≺' : m === 2 ? 'Δ' : '⊢';
        }
        if (bandOffset < -28) {
          return m === 0 ? '∃' : m === 1 ? '⊢' : m === 2 ? 'Σ' : '≡';
        }
        if (bandOffset > 28) {
          return m === 0 ? '∀' : m === 1 ? '⊢' : m === 2 ? 'Π' : '≡';
        }
        return m === 0 ? '≡' : m === 1 ? '⊢' : m === 2 ? 'Δ' : '≺';
      }

      if (p.edgeGlyph && p.edgeBias > 0.10) {
        return p.edgeGlyph;
      }
      if (totalActivation > 0.36) {
        return rawNoise > 0.22 ? '∘' : ':';
      }
      return (p.c + p.r) % 3 === 0 ? ':' : '·';
    }

    function drawBraidedHierarchy() {
      ctx.save();

      // Delicate braided curves
      ctx.lineWidth = 0.9;
      ctx.setLineDash([2, 5]);
      for (let i = 0; i < hEdges.length; i++) {
        const edge = hEdges[i];
        const { cx, cy } = getEdgeControlPoint(edge);
        const baseAlpha = edge.kind === 'braid' ? 0.08 : 0.045;
        const glowAlpha = edge.glow * 0.30;

        if (edge.glow > 0.12) {
          ctx.strokeStyle = `rgba(${colors.accent}, ${baseAlpha + glowAlpha})`;
        } else {
          ctx.strokeStyle = `rgba(${colors.nodeBase}, ${baseAlpha + 0.03})`;
        }

        ctx.beginPath();
        ctx.moveTo(edge.from.x, edge.from.y);
        ctx.quadraticCurveTo(cx, cy, edge.to.x, edge.to.y);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Traveling Turing-jump quantifier tokens
      if (jumpPulses.length > 0) {
        ctx.font = '500 9.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let i = 0; i < jumpPulses.length; i++) {
          const pulse = jumpPulses[i];
          ctx.fillStyle = `rgba(${colors.accent}, 0.92)`;
          ctx.fillText(pulse.token, pulse.x, pulse.y);
        }
      }

      // Typographic Arithmetical / Hyperarithmetical class labels
      for (let i = 0; i < hNodes.length; i++) {
        const node = hNodes[i];
        const x = node.x;
        const y = node.y;

        // Soft radial halo matching surface bg RGB across all stops (no dark fringe in light mode)
        const grad = ctx.createRadialGradient(x, y, 2, x, y, 20);
        grad.addColorStop(0, `rgba(${colors.haloRgb}, 0.84)`);
        grad.addColorStop(0.55, `rgba(${colors.haloRgb}, 0.36)`);
        grad.addColorStop(1, `rgba(${colors.haloRgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, 20, 0, Math.PI * 2);
        ctx.fill();

        const baseAlpha = node.isLimit ? 0.56 : 0.34;
        const labelAlpha = Math.min(0.95, baseAlpha + node.energy * 0.62);
        const accentMix = Math.min(1, node.accentEnergy);

        // Main Greek class symbol (Δ / Σ / Π)
        ctx.font = '500 13px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle =
          accentMix > 0.35
            ? `rgba(${colors.accent}, ${labelAlpha})`
            : node.energy > 0.55
              ? `rgba(${colors.labelBright}, ${labelAlpha})`
              : `rgba(${colors.labelBase}, ${labelAlpha})`;
        ctx.fillText(node.sym, x - 3, y);

        // Explicit superscript (0 or 1) & subscript (0, 1, 2, 3, ω)
        ctx.font = '500 8px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(node.sup, x + 2.5, y - 4.5);
        ctx.fillText(node.sub, x + 2.5, y + 4.5);

        // Accent ASCII brackets [ ] fade in smoothly on activation
        if (node.energy > 0.24) {
          const bracketAlpha = Math.min(0.82, (node.energy - 0.24) * 1.15);
          ctx.font = '400 11px "JetBrains Mono", ui-monospace, monospace';
          ctx.fillStyle = `rgba(${colors.accent}, ${bracketAlpha})`;
          ctx.textAlign = 'right';
          ctx.fillText('[', x - 10, y);
          ctx.textAlign = 'left';
          ctx.fillText(']', x + 9.5, y);
        }

        // Micro-tag below node (safe explicit sub/sup formatting; zero exotic Unicode glyphs)
        const tagAlpha = node.isLimit
          ? Math.min(0.85, 0.36 + node.energy * 0.55)
          : Math.max(0, Math.min(0.75, (node.energy - 0.22) * 0.95));
        if (tagAlpha > 0.04) {
          ctx.fillStyle =
            node.accentEnergy > 0.30
              ? `rgba(${colors.accent}, ${tagAlpha})`
              : `rgba(${colors.labelBase}, ${tagAlpha})`;
          const tagY = y + 14.5;
          if (node.tagKind === 'ck') {
            ctx.textAlign = 'center';
            ctx.font = '400 8px "JetBrains Mono", ui-monospace, monospace';
            ctx.fillText('ω', x - 5.5, tagY);
            ctx.font = '400 6.5px "JetBrains Mono", ui-monospace, monospace';
            ctx.textAlign = 'left';
            ctx.fillText('1', x - 2, tagY + 2.5);
            ctx.fillText('CK', x - 2, tagY - 2.5);
          } else if (node.tagKind === 'omega') {
            ctx.textAlign = 'center';
            ctx.font = '400 8px "JetBrains Mono", ui-monospace, monospace';
            ctx.fillText('0', x - 4, tagY);
            ctx.font = '400 6.5px "JetBrains Mono", ui-monospace, monospace';
            ctx.textAlign = 'left';
            ctx.fillText('(ω)', x - 0.5, tagY - 2.5);
          } else {
            ctx.textAlign = 'center';
            ctx.font = '400 8px "JetBrains Mono", ui-monospace, monospace';
            ctx.fillText(node.tagText, x, tagY);
          }
        }
      }

      ctx.restore();
    }

    function animate() {
      if (destroyed) return;
      ctx.clearRect(0, 0, width, height);
      time += 0.015;

      const mouseRadius = 120;
      const activeKgNodes = [];

      // Randomly spawn global propagating explosion waves (preserved identical)
      if (Math.random() < 0.02) {
        waves.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 0,
          maxRadius: 200 + Math.random() * 300,
          speed: 2 + Math.random() * 2,
          intensity: 0.5 + Math.random() * 0.5,
        });
      }

      // Update waves
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.radius += w.speed;
        if (w.radius > w.maxRadius) {
          waves.splice(i, 1);
        }
      }

      // Update living hierarchy & couple to grid cells
      updateHierarchy();
      injectHierarchyOntoGrid();

      // 1. UPDATE AND RENDER ASCII SUBSTRATE NODES
      for (let i = 0; i < grid.length; i++) {
        const p = grid[i];

        // Organic 2-octave domain-warped simplex substrate (replaces fixed sin*cos diamonds)
        const n = organicField(p.ox, p.oy, time);
        const noiseActivation = Math.max(0, (n + 0.08) * 0.85);

        // Mouse influence (preserved identical, with zero-dist guard)
        if (mouse.active) {
          const dx = mouse.x - p.ox;
          const dy = mouse.y - p.oy;
          const distSq = dx * dx + dy * dy;
          const rSq = mouseRadius * mouseRadius;

          if (distSq < rSq) {
            const influence = Math.exp(-distSq / (rSq * 0.4));
            p.mouseActivation += influence * 0.15;

            const dist = Math.max(1, Math.sqrt(distSq));
            p.vx += (dx / dist) * influence * 0.5;
            p.vy += (dy / dist) * influence * 0.5;
          }
        }

        // Propagating waves influence (preserved identical)
        p.waveActivation = 0;
        for (let wIdx = 0; wIdx < waves.length; wIdx++) {
          const w = waves[wIdx];
          const dx = w.x - p.ox;
          const dy = w.y - p.oy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const ringDist = Math.abs(dist - w.radius);
          if (ringDist < 40) {
            const waveInfluence = Math.exp(-(ringDist * ringDist) / (20 * 20)) * w.intensity;
            p.waveActivation += waveInfluence;
          }
        }

        // Decay injected energies
        p.mouseActivation *= 0.92;
        p.waveActivation *= 0.95;

        // Total activation (KG threshold uses original substrate + mouse + wave)
        const totalActivation = noiseActivation + p.mouseActivation + p.waveActivation;
        const visualActivation = totalActivation + p.pulseBoost * 0.85 + p.edgeBias * 0.5;

        // Elastic physics for position (returning to origin)
        p.vx += (p.ox - p.x) * 0.1;
        p.vy += (p.oy - p.y) * 0.1;
        p.vx *= 0.8;
        p.vy *= 0.8;
        p.x += p.vx;
        p.y += p.vy;

        // Visual properties: airy quiet background, bold crisp explosion crests & clusters
        const rawAlpha = 0.07 + Math.min(0.93, visualActivation * 0.72);
        const alpha = rawAlpha * p.nodeMask;

        if (alpha > 0.025 && glyphAtlas) {
          const glyph = pickGlyph(p, visualActivation, n);
          const gx = GLYPH_INDEX[glyph] ?? 0;

          // Color row: 0 = nodeBase (blue-violet), 1 = site --accent, 2 = kgLine highlight
          let colorRow = 0;
          if (totalActivation > 1.32 && ((p.c * 5 + p.r * 11) & 3) === 0) {
            colorRow = 2;
          } else if (
            p.pulseBoost > 0.22 ||
            p.waveActivation > 0.84 ||
            (p.waveActivation > 0.62 && ((p.c * 7 + p.r * 13) & 3) === 0) ||
            (p.mouseActivation > 0.90 && ((p.c + p.r) & 1) === 0)
          ) {
            colorRow = 1;
          }

          const scale = 0.86 + Math.min(0.32, visualActivation * 0.22);
          const drawSize = ATLAS_CELL * scale;

          ctx.globalAlpha = alpha;
          ctx.drawImage(
            glyphAtlas,
            gx * ATLAS_CELL * atlasDpr,
            colorRow * ATLAS_CELL * atlasDpr,
            ATLAS_CELL * atlasDpr,
            ATLAS_CELL * atlasDpr,
            p.x - drawSize * 0.5,
            p.y - drawSize * 0.5,
            drawSize,
            drawSize
          );
        }

        // Track potential KG Nodes (capped at 60 so triple triangle loop stays smooth on ultrawide)
        if (p.isKgCapable && totalActivation > 0.8 && activeKgNodes.length < 60) {
          activeKgNodes.push({
            x: p.x,
            y: p.y,
            intensity: Math.min(1, totalActivation),
            accentPeak: p.waveActivation > 0.55 || p.mouseActivation > 0.55,
          });
        }
      }

      ctx.globalAlpha = 1;

      // 2. RENDER SUBTLE HIERARCHY BRAID & CLASS LABELS
      drawBraidedHierarchy();

      // 3. RENDER KNOWLEDGE GRAPH / ACTIVATION CLUSTERS (preserved identical)
      ctx.lineWidth = 0.8;

      for (let i = 0; i < activeKgNodes.length; i++) {
        const a = activeKgNodes[i];

        ctx.fillStyle = a.accentPeak
          ? `rgba(${colors.accent}, ${a.intensity})`
          : `rgba(${colors.kgLine}, ${a.intensity})`;
        ctx.fillRect(a.x - 2, a.y - 2, 4, 4);

        for (let j = i + 1; j < activeKgNodes.length; j++) {
          const b = activeKgNodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < 10000) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / 100;
            const lineAlpha = a.intensity * b.intensity * falloff * 0.6;

            ctx.strokeStyle = `rgba(${colors.kgLine}, ${lineAlpha})`;
            ctx.setLineDash([2, 4]);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();

            for (let k = j + 1; k < activeKgNodes.length; k++) {
              const c = activeKgNodes[k];
              const d1 = Math.sqrt((a.x - c.x) ** 2 + (a.y - c.y) ** 2);
              const d2 = Math.sqrt((b.x - c.x) ** 2 + (b.y - c.y) ** 2);

              if (d1 < 100 && d2 < 100) {
                const polyAlpha = lineAlpha * c.intensity * 0.15;
                ctx.fillStyle = `rgba(${colors.kgLine}, ${polyAlpha})`;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.lineTo(c.x, c.y);
                ctx.closePath();
                ctx.fill();
              }
            }
          }
        }
      }

      ctx.setLineDash([]);
      animationFrameId = requestAnimationFrame(animate);
    }

    animate();

    return () => {
      destroyed = true;
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      if (resizeObserver) resizeObserver.disconnect();
      observer.disconnect();
      if (canvas) {
        canvas.removeEventListener('mousemove', handleMouseMove);
        canvas.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  });
</script>

{#if variant === 'banner'}
  <section class="network-banner" bind:this={container} aria-label="Interactive Arithmetical Hierarchy banner">
    <div class="canvas-stage banner-stage" bind:this={stage}>
      <canvas bind:this={canvas}></canvas>
      {#if cornerSignature}
        <div class="banner-signature-wrap" aria-hidden="true">
          <div class="banner-signature-inner">
            <span class="banner-signature">{cornerSignature}</span>
          </div>
        </div>
      {/if}
    </div>

    <div class="banner-meta">
      <div class="banner-meta-inner">
        <span class="plate-title">
          <span class="plate-id">FIG. 00</span>
          <span>ARITHMETICAL HIERARCHY</span>
          <span class="plate-formula">&Delta;<sub>0</sub><sup>0</sup> &rarr; &Delta;<sub>1</sub><sup>1</sup> (&omega;<sub>1</sub><sup>CK</sup>)</span>
        </span>

        <div class="banner-meta-right">
          <div class="network-legend">
            <div class="legend-item">
              <span class="dot grid-dot"></span> Arithmetical Field
            </div>
            <div class="legend-item legend-jumps">
              <span class="dot accent-dot"></span> Turing Jumps
            </div>
            <div class="legend-item">
              <span class="dot node-dot"></span> Activation Clusters
            </div>
          </div>
          <span class="plate-hint">Hover to perturb</span>
        </div>
      </div>
    </div>
  </section>
{:else}
  <figure class="network-plate" bind:this={container} aria-label="Interactive Arithmetical Hierarchy field">
    <div class="plate-header">
      <span class="plate-title">
        <span class="plate-id">FIG. 00</span>
        <span>ARITHMETICAL HIERARCHY</span>
      </span>
      <span class="plate-formula">&Delta;<sub>0</sub><sup>0</sup> &rarr; &Delta;<sub>1</sub><sup>1</sup> (&omega;<sub>1</sub><sup>CK</sup>)</span>
    </div>

    <div class="canvas-stage" bind:this={stage}>
      <canvas bind:this={canvas}></canvas>
    </div>

    <div class="plate-footer">
      <div class="network-legend">
        <div class="legend-item">
          <span class="dot grid-dot"></span> Arithmetical Field
        </div>
        <div class="legend-item legend-jumps">
          <span class="dot accent-dot"></span> Turing Jumps
        </div>
        <div class="legend-item">
          <span class="dot node-dot"></span> Activation Clusters
        </div>
      </div>
      <span class="plate-hint">Hover to perturb</span>
    </div>
  </figure>
{/if}

<style>
  .network-plate {
    width: 100%;
    position: relative;
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: 4px;
    overflow: hidden;
    margin: 0;
    transition: background-color 0.2s, border-color 0.2s;
  }

  .plate-header,
  .plate-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 9px 14px;
    font-size: 0.625rem;
    font-family: var(--font-mono);
    color: var(--text-subtle);
    letter-spacing: 0.04em;
  }

  .plate-header {
    border-bottom: 1px solid var(--border);
  }

  .plate-footer {
    border-top: 1px solid var(--border);
  }

  .plate-title {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: var(--text-muted);
  }

  .plate-id {
    color: var(--accent);
    font-weight: 500;
  }

  .plate-formula {
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .network-banner {
    width: 100%;
    position: relative;
    background: var(--bg-surface);
    border-bottom: 1px solid var(--border);
    overflow: hidden;
    transition: background-color 0.2s, border-color 0.2s;
  }

  .banner-stage {
    height: 420px;
  }

  .banner-signature-wrap {
    position: absolute;
    inset: 0 0 auto 0;
    pointer-events: none;
    z-index: 2;
  }

  .banner-signature-inner {
    max-width: var(--page-w);
    margin: 0 auto;
    padding: 22px 28px;
    display: flex;
    justify-content: flex-start;
  }

  .banner-signature {
    font-family: var(--font-heading);
    font-size: clamp(1.25rem, 2.2vw, 1.55rem);
    font-weight: 500;
    letter-spacing: -0.02em;
    color: color-mix(in srgb, var(--text) 72%, transparent);
    line-height: 1.2;
  }

  .banner-meta {
    border-top: 1px solid var(--border);
  }

  .banner-meta-inner {
    max-width: var(--page-w);
    margin: 0 auto;
    padding: 9px 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    font-size: 0.625rem;
    font-family: var(--font-mono);
    color: var(--text-subtle);
    letter-spacing: 0.04em;
  }

  .banner-meta-right {
    display: flex;
    align-items: center;
    gap: 20px;
  }

  .banner-meta sub,
  .banner-meta sup,
  .plate-header sub,
  .plate-header sup {
    font-size: 0.72em;
    line-height: 0;
  }

  .canvas-stage {
    width: 100%;
    height: 430px;
    position: relative;
  }

  canvas {
    display: block;
    cursor: crosshair;
  }

  .network-legend {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 14px;
  }

  .legend-item {
    display: flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }

  .plate-hint {
    color: var(--text-subtle);
    white-space: nowrap;
    opacity: 0.8;
  }

  .dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    display: inline-block;
    flex-shrink: 0;
  }

  .grid-dot {
    background: rgba(120, 170, 255, 0.65);
  }

  .accent-dot {
    background: var(--accent);
    box-shadow: 0 0 4px var(--accent);
  }

  .node-dot {
    background: #ffffff;
    box-shadow: 0 0 4px #ffffff;
  }

  :global(html[data-theme="light"]) .grid-dot {
    background: rgba(37, 99, 235, 0.65);
  }

  :global(html[data-theme="light"]) .accent-dot {
    box-shadow: none;
  }

  :global(html[data-theme="light"]) .node-dot {
    background: #1e293b;
    box-shadow: none;
  }

  @media (max-width: 960px) {
    .banner-stage {
      height: 340px;
    }

    .banner-meta-right .network-legend {
      display: none;
    }
  }

  @media (max-width: 640px) {
    .canvas-stage {
      height: 320px;
    }

    .banner-stage {
      height: 280px;
    }

    .banner-signature-inner {
      padding: 14px 16px;
    }

    .banner-meta-inner {
      padding: 8px 16px;
    }

    .plate-header,
    .plate-footer {
      padding: 8px 12px;
    }
  }

  @media (max-width: 480px) {
    .plate-hint,
    .legend-jumps,
    .banner-meta .plate-formula {
      display: none;
    }

    .network-legend {
      gap: 10px;
      font-size: 0.5625rem;
    }
  }
</style>
