/* Lyra: finds the person or figure in a picture, for the artwork editor (js/lyra-box.js, "Automatisch").
   Runs on this PC: the picture is never sent anywhere. Only the two files below are fetched, once, the first time it is used,
   and only taken when their checksum fits. Model: U2-Net small (Apache-2.0). Runtime: ONNX Runtime Web (MIT, vendor/ort). */
(() => {
  'use strict';
  if (window.__LYRA_CUT__) return;

  const HERE = document.currentScript?.src || location.href;
  const STORE = 'lyra-cut-v1';
  const FILES = {
    model: { url: 'https://huggingface.co/BritishWerewolf/U-2-Netp/resolve/7112208dbac3a3642496c8d54e2f0f9bb3dc1dc8/onnx/model.onnx', size: 4574861, sha: '309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8' },
    wasm: { url: 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.17.3/dist/ort-wasm-simd.wasm', size: 10551547, sha: '6783fcd6647ce1b426a527c31412a9c40894552faa609e9c931b3239a3438071' },
  };
  const SIZE = 320; // the model always looks at a picture of this size
  const REST = 120000; // the memory is given back after two minutes without use

  const fail = (code, more) => Object.assign(new Error(`${code}${more ? ` ${more}` : ''}`), { code });
  const good = async (f, buf) => buf.byteLength === f.size && [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map((b) => b.toString(16).padStart(2, '0')).join('') === f.sha;
  async function file(f, tell) {
    let store = null;
    try { store = await caches.open(STORE); } catch {}
    try {
      const kept = await (await store?.match(f.url))?.arrayBuffer();
      if (kept && await good(f, kept)) { tell(f.size); return kept; }
    } catch {}
    let r;
    try { r = await fetch(f.url, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(180000) }); } catch { throw fail('offline'); }
    if (!r.ok || !r.body) throw fail('offline', r.status);
    const parts = [];
    let got = 0;
    try {
      const reader = r.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        got += value.length;
        if (got > f.size) { reader.cancel(); break; }
        parts.push(value);
        tell(got);
      }
    } catch { throw fail('offline'); }
    const buf = await new Blob(parts).arrayBuffer();
    if (!await good(f, buf)) throw fail('changed');
    try { await store?.put(f.url, new Response(buf.slice(0))); } catch {}
    return buf;
  }

  // In Steam the theme comes from another address than the page (millennium.host), and a thread may only start from the page's own.
  // So it starts from a line of our own that fetches the rest
  async function inThread(code, runtime, model, wasm) {
    const seed = URL.createObjectURL(new Blob([`importScripts(${JSON.stringify(code)});`], { type: 'text/javascript' }));
    const waiting = new Map();
    let n = 0;
    const worker = new Worker(seed);
    const stop = (err) => { for (const w of waiting.values()) w.no(err); waiting.clear(); worker.terminate(); URL.revokeObjectURL(seed); engine = null; };
    worker.onmessage = ({ data }) => { const w = waiting.get(data.id); waiting.delete(data.id); if (data.error) w?.no(fail('engine', data.error)); else w?.ok(data.map); };
    worker.onerror = (e) => stop(fail('engine', e.message));
    const ask = (msg, move = []) => new Promise((ok, no) => { const id = ++n; waiting.set(id, { ok, no }); worker.postMessage({ ...msg, id }, move); });
    try { await ask({ model, wasm, runtime }); } catch (err) { stop(err); throw err; }
    return { run: (input) => ask({ input, size: SIZE }, [input.buffer]), stop };
  }
  // Without a thread: the same in the page, which stands still for a moment while it looks
  async function inPage(code, runtime, model, wasm) {
    const script = (src) => new Promise((ok, no) => {
      const el = document.createElement('script');
      el.src = src;
      el.onload = () => { el.remove(); ok(); };
      el.onerror = () => { el.remove(); no(fail('engine', src)); };
      document.head.appendChild(el);
    });
    try {
      if (!window.ort) await script(runtime);
      if (!window.__LYRA_CUT_AI__) await script(code);
      const ai = window.__LYRA_CUT_AI__;
      await ai.load(model, wasm);
      return { run: async (input) => { await new Promise((r) => setTimeout(r, 50)); return ai.run(input, SIZE); }, stop: () => { engine = null; ai.stop().catch(() => {}); } };
    } catch (err) { throw err?.code ? err : fail('engine', err?.message || err); }
  }

  let engine = null;
  let rest = 0;
  function start(tell) {
    engine ??= (async () => {
      const got = { model: 0, wasm: 0 };
      const all = FILES.model.size + FILES.wasm.size;
      const load = (k) => file(FILES[k], (n) => { got[k] = n; tell(Math.round(((got.model + got.wasm) / all) * 100)); });
      const [model, wasm] = await Promise.all([load('model'), load('wasm')]);
      const runtime = new URL('../vendor/ort/ort.wasm.min.js', HERE).href;
      const code = new URL('lyra-cut-worker.js', HERE).href;
      try { return await inThread(code, runtime, model, wasm); } catch (err) { console.warn('[Lyra Studio] cut out: no thread of its own,', err?.message || err); }
      return inPage(code, runtime, model, wasm);
    })().catch((err) => { engine = null; throw err; });
    return engine;
  }

  // Where the figure is inside this part of the picture: 0 to 1 per pixel, 320 x 320
  async function look(run, photo, [x, y, w, h]) {
    const ctx = new OffscreenCanvas(SIZE, SIZE).getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.drawImage(photo, x, y, w, h, 0, 0, SIZE, SIZE);
    const px = ctx.getImageData(0, 0, SIZE, SIZE).data;
    const n = SIZE * SIZE;
    const input = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      input[i] = (px[i * 4] / 255 - 0.485) / 0.229;
      input[n + i] = (px[i * 4 + 1] / 255 - 0.456) / 0.224;
      input[n * 2 + i] = (px[i * 4 + 2] / 255 - 0.406) / 0.225;
    }
    const map = await run(input);
    let lo = Infinity;
    let hi = -Infinity;
    for (const v of map) { if (v < lo) lo = v; if (v > hi) hi = v; }
    return hi - lo < 0.05 ? null : map.map((v) => (v - lo) / (hi - lo));
  }
  function bounds(map, w, h, least) {
    let [x0, y0, x1, y1] = [w, h, -1, -1];
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (map[i] > least) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return x1 < 0 ? null : [x0, y0, x1 + 1, y1 + 1];
  }

  // Mean of the square around every pixel
  function blur(src, w, h, r) {
    const mid = new Float32Array(w * h);
    const out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      let sum = 0;
      const row = y * w;
      for (let x = 0; x <= Math.min(r, w - 1); x++) sum += src[row + x];
      for (let x = 0; x < w; x++) {
        mid[row + x] = sum / (Math.min(w - 1, x + r) - Math.max(0, x - r) + 1);
        if (x + r + 1 < w) sum += src[row + x + r + 1];
        if (x - r >= 0) sum -= src[row + x - r];
      }
    }
    for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let y = 0; y <= Math.min(r, h - 1); y++) sum += mid[y * w + x];
      for (let y = 0; y < h; y++) {
        out[y * w + x] = sum / (Math.min(h - 1, y + r) - Math.max(0, y - r) + 1);
        if (y + r + 1 < h) sum += mid[(y + r + 1) * w + x];
        if (y - r >= 0) sum -= mid[(y - r) * w + x];
      }
    }
    return out;
  }
  // Guided filter (He, Sun, Tang): pulls the coarse edge of the mask onto the edges in the picture
  function sharpen(photo, map, [x, y, w, h]) {
    const ctx = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true });
    const small = new OffscreenCanvas(SIZE, SIZE);
    const sx = small.getContext('2d');
    const im = sx.createImageData(SIZE, SIZE);
    for (let i = 0; i < map.length; i++) { im.data[i * 4] = map[i] * 255; im.data[i * 4 + 3] = 255; }
    sx.putImageData(im, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(small, 0, 0, w, h);
    const rough = ctx.getImageData(0, 0, w, h).data;
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(photo, x, y, w, h, 0, 0, w, h);
    const px = ctx.getImageData(0, 0, w, h).data;
    const n = w * h;
    const I = new Float32Array(n);
    const p = new Float32Array(n);
    const II = new Float32Array(n);
    const Ip = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      I[i] = (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) / 255;
      p[i] = rough[i * 4] / 255;
      II[i] = I[i] * I[i];
      Ip[i] = I[i] * p[i];
    }
    const r = Math.max(2, Math.round(Math.max(w, h) / 160));
    const [mI, mp, mII, mIp] = [I, p, II, Ip].map((v) => blur(v, w, h, r));
    const a = new Float32Array(n);
    const b = new Float32Array(n);
    for (let i = 0; i < n; i++) { a[i] = (mIp[i] - mI[i] * mp[i]) / (mII[i] - mI[i] * mI[i] + 4e-4); b[i] = mp[i] - a[i] * mI[i]; }
    const [ma, mb] = [blur(a, w, h, r), blur(b, w, h, r)];
    const out = ctx.createImageData(w, h);
    for (let i = 0; i < n; i++) { const v = (ma[i] * I[i] + mb[i] - 0.38) / 0.45; out.data[i * 4 + 3] = v <= 0 ? 0 : v >= 1 ? 255 : v * 255; }
    const done = new OffscreenCanvas(w, h);
    done.getContext('2d').putImageData(out, 0, 0);
    return done;
  }

  // photo: a canvas; area: [x, y, w, h] to search in. A canvas of the photo's size whose opacity is the figure, or null when there is none.
  // Looks twice: at the whole area, then closer at what it found
  async function find(photo, area, tell = () => {}) {
    clearTimeout(rest);
    const { run } = await start((p) => tell('load', p));
    try {
      tell('look');
      let box = area.map(Math.round);
      let map = await look(run, photo, box);
      const near = map && bounds(map, SIZE, SIZE, 0.12);
      if (!near) return null;
      const [x, y, w, h] = box;
      const pad = 0.1 * Math.max(((near[2] - near[0]) * w) / SIZE, ((near[3] - near[1]) * h) / SIZE);
      const x0 = Math.floor(Math.max(x, x + (near[0] * w) / SIZE - pad));
      const y0 = Math.floor(Math.max(y, y + (near[1] * h) / SIZE - pad));
      const close = [x0, y0, Math.ceil(Math.min(x + w, x + (near[2] * w) / SIZE + pad)) - x0, Math.ceil(Math.min(y + h, y + (near[3] * h) / SIZE + pad)) - y0];
      if (close[2] * close[3] < w * h * 0.8 && close[2] > 8 && close[3] > 8) {
        const again = await look(run, photo, close);
        if (again) { map = again; box = close; }
      }
      const out = document.createElement('canvas');
      [out.width, out.height] = [photo.width, photo.height];
      out.getContext('2d').drawImage(sharpen(photo, map, box), box[0], box[1]);
      return out;
    } finally { rest = setTimeout(() => { engine?.then((e) => e.stop(fail('engine', 'rest'))).catch(() => {}); }, REST); }
  }

  window.__LYRA_CUT__ = { find, MB: Math.round((FILES.model.size + FILES.wasm.size) / 1e6) };
})();
