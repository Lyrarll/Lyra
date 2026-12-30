/* Lyra: frames, effects and movement for the workshop and artwork editor (js/lyra-box.js).
   Everything is drawn by code, no picture files. Every movement is a function of p, the place in the loop from 0 to 1,
   and is the same at 0 and 1: the finished GIF has no visible jump. */
(() => {
  'use strict';
  if (window.__LYRA_DECOR__) return;

  const TAU = Math.PI * 2;
  const mod1 = (v) => v - Math.floor(v);
  function seeded(n) { // the same picture in the preview and in the file
    let a = n >>> 0;
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const rgba = (hex, a) => `rgba(${rgb(hex).join(',')},${a})`;
  const lighter = (hex, k) => `rgb(${rgb(hex).map((c) => Math.round(c + (255 - c) * k)).join(',')})`;

  // ---------- Frames ----------
  // A point is [x, offset, part of the height]. x and offset are for a picture 630 wide; everything is mirrored to the right.
  // panes: fields cut out of the dark area. mid: left half of the field in the middle, from top to bottom. lines: open lines without a dark area
  const FRAMES = {
    portal: {
      mid: [[158, 14, 0], [134, 38, 0], [134, 70, 0], [118, 86, 0], [118, -46, 1], [150, -14, 1]],
      panes: [
        [[58, 14, 0], [94, 50, 0], [58, 86, 0], [22, 50, 0]],
        [[102, 66, 0], [102, -14, 1], [64, -52, 1], [64, 4, 0.4], [14, -46, 0.4], [14, 66, 0], [58, 110, 0]],
        [[14, -22, 0.4], [50, 14, 0.4], [50, -66, 1], [14, -102, 1]],
      ],
    },
    blades: {
      mid: [[162, 14, 0], [118, 58, 0], [118, -128, 1], [196, -50, 1], [224, -84, 1]],
      panes: [
        [[14, 14, 0], [86, 14, 0], [14, 92, 0]],
        [[102, 20, 0], [102, 190, 0], [24, 104, 0]],
        [[14, 116, 0], [102, 214, 0], [102, -14, 1], [64, -56, 1], [64, 0, 0.46], [14, -54, 0.46]],
        [[14, -28, 0.46], [50, 12, 0.46], [50, 0, 0.76], [14, -38, 0.76]],
        [[14, -14, 0.76], [50, 24, 0.76], [50, -70, 1], [14, -110, 1]],
        [[118, -104, 1], [184, -38, 1], [160, -14, 1], [118, -56, 1]],
      ],
    },
    vault: {
      mid: [[128, 46, 0], [104, 70, 0], [104, 0, 0.3], [90, 16, 0.3], [90, -16, 0.7], [104, 0, 0.7], [104, -70, 1], [128, -46, 1]],
      panes: [
        [[44, 14, 0], [150, 14, 0], [132, 32, 0], [122, 32, 0], [88, 66, 0], [88, -8, 0.3], [74, 8, 0.3], [74, 0, 0.5], [14, 0, 0.5], [14, 44, 0]],
        [[14, 14, 0.5], [74, 14, 0.5], [74, -8, 0.7], [88, 8, 0.7], [88, -66, 1], [122, -32, 1], [132, -32, 1], [150, -14, 1], [44, -14, 1], [14, -44, 1]],
      ],
    },
    columns: {
      mid: [[96, 14, 0], [96, -14, 1]],
      panes: [
        [[14, 14, 0], [34, 14, 0], [34, 36, 0], [14, 56, 0]],
        [[48, 14, 0], [82, 14, 0], [82, -14, 1], [48, -14, 1], [48, -46, 1], [62, -60, 1], [62, 60, 0], [48, 46, 0]],
        [[14, 76, 0], [46, 76, 0], [46, -76, 1], [14, -76, 1]],
        [[14, -56, 1], [34, -36, 1], [34, -14, 1], [14, -14, 1]],
      ],
    },
    circuit: {
      lines: [
        [[88, 0, 0], [88, 40, 0], [70, 58, 0], [70, 0, 0.36], [88, 18, 0.36], [88, 0, 0.7], [70, 18, 0.7], [70, -40, 1], [104, -6, 1]],
        [[16, 24, 0], [16, 70, 0], [70, 124, 0]],
        [[34, 24, 0], [34, 66, 0], [70, 102, 0]],
        [[16, 0, 0.5], [44, 28, 0.5], [44, 0, 0.62], [70, 26, 0.62]],
        [[16, -96, 1], [70, -150, 1]],
        [[16, -66, 1], [70, -120, 1]],
        [[16, -36, 1], [70, -90, 1]],
      ],
    },
    hooks: {
      lines: [
        [[14, 90, 0], [14, 34, 0], [34, 14, 0], [118, 14, 0]],
        [[26, 74, 0], [26, 44, 0], [44, 26, 0], [92, 26, 0]],
        [[14, -90, 1], [14, -34, 1], [34, -14, 1], [118, -14, 1]],
        [[26, -74, 1], [26, -44, 1], [44, -26, 1], [92, -26, 1]],
        [[14, -34, 0.5], [24, -24, 0.5], [24, 24, 0.5], [14, 34, 0.5]],
      ],
    },
    rails: { lines: [[[84, 0, 0], [84, 0, 1]], [[94, 0, 0], [94, 0, 1]], [[14, 0, 0], [14, 0, 1]]] },
    lattice: { lines: [[[24, 0, 0], [24, 0, 1]], [[78, 0, 0], [78, 0, 1]]], cross: [24, 78] },
    neon: { neon: true },
  };

  const shapes = new Map();
  function shapesOf(name, w, h) {
    const key = `${name}|${w}|${h}`;
    if (shapes.has(key)) return shapes.get(key);
    const f = FRAMES[name];
    const u = w / 630;
    const v = Math.min(u, h / 580); // low pictures: the slopes get flatter instead of running into each other
    const at = ([x, o, part]) => [x * u, o * v + part * h];
    const flip = (list) => list.map(([x, y]) => [w - x, y]);
    const closed = [];
    const open = [];
    for (const s of f.panes || []) { const a = s.map(at); closed.push(a, flip(a)); }
    if (f.mid) { const a = f.mid.map(at); closed.push([...a, ...flip(a).reverse()]); }
    for (const s of f.lines || []) { const a = s.map(at); open.push(a, flip(a)); }
    if (f.cross) {
      const [a, b] = f.cross.map((x) => x * u);
      const n = Math.max(2, Math.round(h / (b - a)));
      for (let i = 0; i < n; i++) for (const s of [[[a, (i * h) / n], [b, ((i + 1) * h) / n]], [[b, (i * h) / n], [a, ((i + 1) * h) / n]]]) open.push(s, flip(s));
    }
    if (shapes.size > 20) shapes.clear();
    const out = { closed, open };
    shapes.set(key, out);
    return out;
  }
  const length = (pts, round) => { let n = 0; for (let i = 1; i < pts.length; i++) n += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return round ? n + Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) : n; };
  const trace = (ctx, pts, round) => { pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); if (round) ctx.closePath(); };

  // Glow from a few wide, faint strokes: canvas shadows on shapes this large would leave the preview at a few pictures per second
  function halo(ctx, thick, r) {
    ctx.save();
    ctx.lineJoin = 'round';
    for (const [k, a] of [[1, 0.05], [0.7, 0.07], [0.44, 0.1], [0.24, 0.17], [0.1, 0.3]]) { ctx.globalAlpha = a; ctx.lineWidth = thick + 2 * r * k; ctx.stroke(); }
    ctx.restore();
  }

  // Colours along a line: [place from 0 to 1, colour], the end meets the start again
  const TONES = {
    metal: (m) => [[0, m.color], [0.35, lighter(m.color, 0.85)], [0.62, rgba(m.color, 0.62)]],
    solid: (m) => [[0, m.color]],
    two: (m) => [[0, m.color], [0.5, m.color2]],
    rainbow: () => [0, 60, 120, 180, 240, 300].map((d) => [d / 360, `hsl(${d} 95% 62%)`]),
  };
  function frame(ctx, w, h, m, p) {
    if (!FRAMES[m.frame]) return;
    const u = w / 630;
    const thick = m.thick * u;
    ctx.save();
    ctx.lineJoin = 'miter';
    if (FRAMES[m.frame].neon) {
      const at = 7 * u + thick;
      const turn = m.frameMove ? p * TAU : -Math.PI / 2;
      const g = ctx.createConicGradient(turn, w / 2, h / 2);
      const tones = TONES[m.mix](m);
      for (const [k, c] of [...tones, [1, tones[0][1]]]) g.addColorStop(k, c);
      ctx.strokeStyle = g;
      ctx.lineWidth = thick;
      ctx.beginPath();
      ctx.roundRect(at, at, w - at * 2, h - at * 2, 14 * u);
      if (m.glow) halo(ctx, thick, 0.62 * m.glow * u);
      ctx.stroke();
      ctx.restore();
      return;
    }
    const { closed, open } = shapesOf(m.frame, w, h);
    if (closed.length && m.fill > 0) {
      ctx.fillStyle = rgba(m.fillColor, m.fill);
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      for (const s of closed) trace(ctx, s, true);
      ctx.fill('evenodd');
    }
    if (open.length) { // a dark edge keeps thin lines readable on bright pictures
      ctx.strokeStyle = 'rgba(3, 5, 10, 0.6)';
      ctx.lineWidth = thick + 2.4 * u;
      ctx.beginPath();
      for (const s of open) trace(ctx, s);
      ctx.stroke();
    }
    // Bands of colour that wander along
    const tones = TONES[m.mix](m);
    const span = { two: 420, rainbow: 700 }[m.mix] * u || 260 * u;
    const move = m.frameMove ? p * span : 0;
    const n = Math.ceil((h + w) / span) + 2;
    const long = ctx.createLinearGradient(0, -span + move, w * 0.25, (n - 1) * span + move);
    for (let i = 0; i < n; i++) for (const [k, c] of tones) long.addColorStop((i + k) / n, c);
    long.addColorStop(1, tones[0][1]);
    ctx.strokeStyle = long;
    ctx.lineWidth = thick;
    ctx.beginPath();
    for (const s of closed) trace(ctx, s, true);
    for (const s of open) trace(ctx, s);
    if (m.glow) halo(ctx, thick, 0.4 * m.glow * u);
    ctx.stroke();
    if (m.frameMove) { // a light that runs once around every field per loop
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = thick * 1.5;
      ctx.lineCap = 'round';
      for (const [list, round] of [[closed, true], [open, false]]) {
        for (const s of list) {
          const len = length(s, round);
          if (len < 90 * u) continue;
          const lit = Math.min(len * 0.16, 90 * u);
          ctx.setLineDash([lit, len - lit]);
          ctx.lineDashOffset = -p * len;
          ctx.beginPath();
          trace(ctx, s, round);
          if (m.glow) halo(ctx, thick * 1.5, 6 * u);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // ---------- Effects ----------
  const made = new Map();
  function pieces(key, n, make) { // stays the same as long as nothing is changed
    if (!made.has(key)) { if (made.size > 30) made.clear(); const r = seeded(4711); made.set(key, Array.from({ length: n }, (_, i) => make(r, i))); }
    return made.get(key);
  }
  const many = (w, h, m, most) => Math.max(3, Math.round(((most * m.fxLevel) / 100) * Math.min(1.8, (w * h) / 378000)));
  const turns = (speed, m, h) => Math.max(1, Math.round((speed * m.loopNow) / h)); // whole rounds per loop
  const dot = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  function glow(ctx, x, y, r, color, a) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba('#ffffff', a));
    g.addColorStop(0.18, rgba(color, a * 0.9));
    g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const sway = (o, p) => Math.sin(TAU * (p * o.k + o.t));

  const EFFECTS = {
    snow(ctx, w, h, m, p) {
      ctx.fillStyle = m.fxColor;
      for (const o of pieces(keyOf(w, h, m), many(w, h, m, 260), (r) => { const z = r(); return { x: r() * w, y: r(), z, v: turns(40 + z * 90, m, h), a: 8 + r() * 20, k: 1 + Math.floor(r() * 2), t: r() }; })) {
        ctx.globalAlpha = 0.35 + o.z * 0.6;
        dot(ctx, o.x + sway(o, p) * o.a, mod1(o.y + p * o.v) * (h + 12) - 6, 0.9 + o.z * 2.4);
      }
    },
    rain(ctx, w, h, m, p) {
      ctx.strokeStyle = m.fxColor;
      for (const o of pieces(keyOf(w, h, m), many(w, h, m, 240), (r) => { const z = r(); return { x: r() * w * 1.2 - w * 0.2, y: r(), z, v: turns(520 + z * 620, m, h) }; })) {
        const y = mod1(o.y + p * o.v) * (h + 60) - 30;
        const len = 12 + o.z * 22;
        ctx.globalAlpha = 0.16 + o.z * 0.36;
        ctx.lineWidth = 0.8 + o.z * 0.9;
        ctx.beginPath();
        ctx.moveTo(o.x + y * 0.14, y);
        ctx.lineTo(o.x + (y - len) * 0.14, y - len);
        ctx.stroke();
      }
    },
    stars(ctx, w, h, m, p) {
      for (const o of pieces(keyOf(w, h, m), many(w, h, m, 130), (r) => ({ x: r() * w, y: r() * h, z: r() ** 3, k: 1 + Math.floor(r() * 3), t: r() }))) {
        const a = 0.5 + 0.5 * sway(o, p);
        ctx.globalAlpha = (0.25 + o.z * 0.75) * a;
        ctx.fillStyle = m.fxColor;
        dot(ctx, o.x, o.y, 0.7 + o.z * 1.3);
        if (o.z > 0.35) { const s = (4 + o.z * 13) * a; ctx.fillRect(o.x - s, o.y - 0.5, s * 2, 1); ctx.fillRect(o.x - 0.5, o.y - s, 1, s * 2); }
      }
    },
    fireflies(ctx, w, h, m, p) {
      ctx.globalCompositeOperation = 'lighter';
      for (const o of pieces(keyOf(w, h, m), many(w, h, m, 44), (r) => ({ x: r() * w, y: r() * h, a: 14 + r() * 34, b: 10 + r() * 28, k: 1, t: r(), s: 1 + Math.floor(r() * 2), r: 7 + r() * 9 }))) {
        const lit = Math.max(0, Math.sin(TAU * (p * o.s + o.t * 3))) ** 1.4;
        if (lit > 0.02) glow(ctx, o.x + sway(o, p) * o.a, o.y + Math.cos(TAU * (p + o.t * 2)) * o.b, o.r, m.fxColor, lit);
      }
    },
    sparks(ctx, w, h, m, p) {
      ctx.globalCompositeOperation = 'lighter';
      for (const o of pieces(keyOf(w, h, m), many(w, h, m, 110), (r) => { const z = r(); return { x: r() * w, y: r(), z, v: turns(110 + z * 170, m, h), a: 8 + r() * 26, k: 1 + Math.floor(r() * 3), t: r() }; })) {
        const way = mod1(o.y + p * o.v);
        const a = Math.min(1, way * 8) * (1 - way) ** 0.8;
        glow(ctx, o.x + sway(o, p) * o.a, h - way * (h + 10) + 5, 2.4 + o.z * 5, m.fxColor, a);
      }
    },
    petals(ctx, w, h, m, p) {
      for (const o of pieces(keyOf(w, h, m), many(w, h, m, 60), (r) => { const z = r(); return { x: r() * w, y: r(), z, v: turns(46 + z * 60, m, h), a: 16 + r() * 34, k: 1, t: r(), rot: r() * TAU, d: r() < 0.5 ? 1 : -1, n: 5 + z * 7 }; })) {
        ctx.save();
        ctx.translate(o.x + sway(o, p) * o.a, mod1(o.y + p * o.v) * (h + 30) - 15);
        ctx.rotate(o.rot + o.d * p * TAU);
        ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(TAU * (p + o.t))));
        ctx.globalAlpha = 0.55 + o.z * 0.4;
        ctx.fillStyle = o.z > 0.5 ? m.fxColor : lighter(m.fxColor, 0.4);
        const n = o.n;
        ctx.beginPath();
        ctx.moveTo(-n, 0); ctx.quadraticCurveTo(-n * 0.2, -n * 0.95, n, -n * 0.3); ctx.quadraticCurveTo(n * 0.72, 0, n, n * 0.3); ctx.quadraticCurveTo(-n * 0.2, n * 0.95, -n, 0);
        ctx.fill();
        ctx.restore();
      }
    },
    hearts(ctx, w, h, m, p) {
      const rows = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
      for (const o of pieces(keyOf(w, h, m), many(w, h, m, 34), (r) => { const z = r(); return { x: r() * w, y: r(), z, v: turns(50 + z * 60, m, h), a: 6 + r() * 14, k: 1, t: r(), s: 2 + Math.floor(z * 2.6) }; })) {
        const way = mod1(o.y + p * o.v);
        ctx.globalAlpha = Math.min(1, way * 6, (1 - way) * 6) * (0.6 + o.z * 0.4);
        ctx.fillStyle = o.z > 0.5 ? m.fxColor : lighter(m.fxColor, 0.35);
        const [x, y] = [Math.round(o.x + sway(o, p) * o.a), Math.round(h - way * (h + 40) + 20)];
        rows.forEach((row, j) => [...row].forEach((c, i) => { if (c === '1') ctx.fillRect(x + (i - 3) * o.s, y + j * o.s, o.s, o.s); }));
      }
    },
    aura(ctx, w, h, m, p) {
      const n = 14;
      const far = Math.hypot(w, h);
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(w / 2, h * 0.56);
      ctx.rotate((p * TAU) / n);
      const g = ctx.createRadialGradient(0, 0, w * 0.06, 0, 0, far * 0.62);
      const a = 0.1 + (m.fxLevel / 100) * 0.5;
      g.addColorStop(0, rgba(m.fxColor, 0));
      g.addColorStop(0.2, rgba(m.fxColor, a));
      g.addColorStop(1, rgba(m.fxColor, 0));
      ctx.fillStyle = g;
      for (let i = 0; i < n; i++) { const c = (i / n) * TAU; const b = (TAU / n) * 0.24; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, far, c - b, c + b); ctx.fill(); }
    },
    sweep(ctx, w, h, m, p) {
      ctx.globalCompositeOperation = 'lighter';
      const wide = w * 0.55;
      const x = -wide - h * 0.35 + p * (w + wide * 2 + h * 0.35);
      const g = ctx.createLinearGradient(x, 0, x + wide, wide * 0.35);
      const a = 0.12 + (m.fxLevel / 100) * 0.6;
      [[0, 0], [0.42, a * 0.35], [0.5, a], [0.58, a * 0.35], [1, 0]].forEach(([k, v]) => g.addColorStop(k, rgba(m.fxColor, v)));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    },
    matrix(ctx, w, h, m, p) {
      const size = 14;
      const cols = Math.ceil(w / size);
      const signs = 'アイウエオカキクケコサシスセソ0123456789';
      ctx.font = `600 ${size - 1}px "MS Gothic", monospace`;
      ctx.textAlign = 'center';
      const rows = Math.ceil(h / size) + 1;
      for (const [x, o] of pieces(keyOf(w, h, m), cols, (r) => ({ on: r() * 100 < 15 + m.fxLevel * 0.8, y: r(), v: turns(120 + r() * 170, m, h * 1.6), len: 6 + Math.floor(r() * 14), text: Array.from({ length: rows }, () => signs[Math.floor(r() * signs.length)]) })).entries()) {
        if (!o.on) continue;
        const head = Math.floor(mod1(o.y + p * o.v) * (rows + o.len));
        for (let i = 0; i < o.len; i++) {
          const row = head - i;
          if (row < 0 || row >= rows) continue;
          ctx.globalAlpha = i ? 0.85 * (1 - i / o.len) : 1;
          ctx.fillStyle = i ? m.fxColor : '#ffffff';
          ctx.fillText(o.text[row], (x + 0.5) * size, row * size);
        }
      }
    },
    glitch(ctx, w, h, m, p) {
      const step = Math.floor(p * m.loopNow * 9 + 1e-6);
      const r = seeded(step * 7919 + 13);
      const hard = m.fxLevel / 100;
      if (r() > 0.25 + hard * 0.45) return;
      const c = ctx.canvas;
      for (let i = 0, n = 2 + Math.floor(r() * 7 * (0.4 + hard)); i < n; i++) {
        const [y, high, dx] = [Math.floor(r() * h), 3 + Math.floor(r() * h * 0.05), Math.round((r() - 0.5) * w * 0.16 * (0.4 + hard))];
        const tall = Math.min(high, h - y);
        if (tall < 1) continue;
        ctx.globalAlpha = 1;
        ctx.drawImage(c, 0, y, w, tall, dx, y, w, tall);
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = i % 2 ? m.fxColor : '#ff2d6f';
        ctx.fillRect(dx > 0 ? 0 : w + dx, y, Math.abs(dx), tall);
      }
    },
    screen(ctx, w, h, m, p) {
      const a = 0.12 + (m.fxLevel / 100) * 0.4;
      ctx.fillStyle = `rgba(0, 0, 0, ${a})`;
      for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
      const y = p * h * 1.5 - h * 0.25;
      const g = ctx.createLinearGradient(0, y - h * 0.12, 0, y + h * 0.12);
      g.addColorStop(0, rgba(m.fxColor, 0));
      g.addColorStop(0.5, rgba(m.fxColor, a * 0.6));
      g.addColorStop(1, rgba(m.fxColor, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    },
  };
  const keyOf = (w, h, m) => [m.fx, w, h, m.fxLevel, m.loopNow].join('|');
  const COLORS = { snow: '#ffffff', rain: '#cfe2ff', stars: '#ffffff', fireflies: '#d8f06a', sparks: '#ff9a3d', petals: '#ffb7cd', hearts: '#ff5d8f', aura: '#8fd0ff', sweep: '#ffffff', matrix: '#4dff88', glitch: '#38e8ff', screen: '#8fd0ff' };

  // ---------- Movement of the picture: { sx, sy, dx, dy }, stretched from the bottom, moved in parts of the size ----------
  const MOVES = {
    breath: (p, k) => { const b = 0.5 - 0.5 * Math.cos(TAU * p); return { sx: 1 + b * 0.012 * k, sy: 1 + b * 0.03 * k, dx: 0, dy: 0 }; },
    float: (p, k) => ({ sx: 1 + 0.04 * k, sy: 1 + 0.04 * k, dx: 0, dy: Math.sin(TAU * p) * 0.016 * k }),
    zoom: (p, k) => { const b = 0.5 - 0.5 * Math.cos(TAU * p); return { sx: 1 + b * 0.12 * k, sy: 1 + b * 0.12 * k, dx: 0, dy: 0 }; },
    drift: (p, k) => ({ sx: 1 + 0.06 * k, sy: 1 + 0.06 * k, dx: Math.sin(TAU * p) * 0.024 * k, dy: Math.sin(TAU * p * 2) * 0.01 * k }),
  };

  function draw(ctx, w, h, m, p) {
    if (EFFECTS[m.fx]) { ctx.save(); EFFECTS[m.fx](ctx, w, h, m, p); ctx.restore(); }
    frame(ctx, w, h, m, p);
  }
  window.__LYRA_DECOR__ = {
    FRAMES: Object.keys(FRAMES), EFFECTS: Object.keys(EFFECTS), MOVES: Object.keys(MOVES), MIXES: Object.keys(TONES), COLORS,
    filled: (name) => Boolean(FRAMES[name]?.panes),
    draw,
    move: (m, p) => MOVES[m.move]?.(p, m.moveLevel / 50) || null,
    lively: (m) => Boolean(EFFECTS[m.fx] || MOVES[m.move] || (FRAMES[m.frame] && m.frameMove)),
  };
})();
