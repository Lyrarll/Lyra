/* ==========================================================================
   Lyra Moments (js/lyra-moments.js + css/lyra-extras.css), main window only.
   - Launch: when Steam starts a game, its cover flies in from the last click and dissolves into sparks.
     Steam reports every start itself (SteamClient.Apps.RegisterForGameActionStart), wherever it came from.
     One canvas that lets every click through; nothing waits for it. On/off: settings.launch, <html data-lyra-launch="off">.
   - Rest screen: after some minutes without mouse or keyboard only the background, the effects and a large clock stay.
     Minutes: settings.rest, <html data-lyra-rest="0|3|10">, 5 without the attribute.
     Store and Community are a view of their own whose mouse we cannot see, so it never comes up there.
   - The library data comes from the island (window.__LYRA_ISLAND__.kit).
   ========================================================================== */
(() => {
  'use strict';
  if (/^https?:$/.test(location.protocol) && location.hostname !== 'steamloopback.host') return;
  const root = document.documentElement;
  if (!root.classList.contains('MillenniumWindow_MainSteamWindow') && !/^Steam$/i.test((document.title || '').trim())) return;
  try { window.__LYRA_MOMENTS_CLEANUP__?.(); } catch {}

  const shared = (() => { try { return window.opener?.appStore ? window.opener : window; } catch { return window; } })();
  const DE = /^(?:de|german)/i.test(String(shared.LocalizationManager?.m_strLanguage || navigator.language || ''));
  const LOCALE = DE ? 'de-DE' : undefined;
  const kit = () => window.__LYRA_ISLAND__?.kit || null;
  const calmMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const webShown = () => [...document.querySelectorAll('.BrowserWrapper')].some((n) => n.getClientRects().length && n.offsetHeight > 50);

  // ---------- Launch ----------
  const FLY = 0.55; // seconds until the cover is in the middle
  const BREAK = 0.95; // then it starts to dissolve
  const END = 2.5;
  let stage = null; // { stop }
  let click = null; // last click: { x, y, at }

  // First cover that loads. With crossOrigin its colours can be read; without, the sparks take the accent colour
  async function loadCover(urls) {
    const until = performance.now() + 1200;
    for (const cors of [true, false]) {
      for (const src of urls) {
        const left = until - performance.now();
        if (left <= 0) return null;
        const img = new Image();
        if (cors) img.crossOrigin = 'anonymous';
        const ok = await new Promise((resolve) => {
          const timer = setTimeout(resolve, left, false);
          img.onload = () => { clearTimeout(timer); resolve(img.naturalWidth > 0); };
          img.onerror = () => { clearTimeout(timer); resolve(false); };
          img.src = src;
        });
        if (ok) return img;
      }
    }
    return null;
  }

  const clamp = (x) => Math.max(0, Math.min(1, x));
  const easeOut = (k) => 1 - (1 - k) ** 4;

  async function playLaunch(app, doc = document) {
    const data = kit();
    if (!data || !app) return false;
    stage?.stop();
    const from = click && doc === document && performance.now() - click.at < 6000 ? click : null;
    const img = await loadCover(data.covers(app));
    if (!img || stage) return false;

    const win = doc.defaultView;
    const [W, H] = [win.innerWidth, win.innerHeight];
    const canvas = doc.createElement('canvas');
    canvas.id = 'lyra-launch';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = W;
    canvas.height = H;
    Object.assign(canvas.style, { position: 'fixed', inset: '0', zIndex: '2147482500', width: '100%', height: '100%', pointerEvents: 'none' });
    const ctx = canvas.getContext('2d');
    const css = win.getComputedStyle(doc.documentElement);
    const accent = css.getPropertyValue('--aura-accent').trim() || '#8fd0ff';
    const dark = css.getPropertyValue('--aura-canvas').trim() || '#0c1222';

    const h = Math.round(Math.min(400, H * 0.5));
    const w = Math.round((h * 2) / 3);
    const [cx, cy] = [W / 2, H / 2 - 18];
    // The cover once in its final size, rounded; the pieces are cut from it
    const pic = doc.createElement('canvas');
    pic.width = w;
    pic.height = h;
    const p = pic.getContext('2d', { willReadFrequently: true });
    p.beginPath();
    p.roundRect(0, 0, w, h, 16);
    p.clip();
    const k0 = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    p.drawImage(img, (w - img.naturalWidth * k0) / 2, (h - img.naturalHeight * k0) / 2, img.naturalWidth * k0, img.naturalHeight * k0);

    const CELL = Math.max(6, Math.round(w / 38));
    let px = null;
    try { px = p.getImageData(0, 0, w, h).data; } catch {}
    const bits = [];
    for (let y = 0; y < h; y += CELL) {
      for (let x = 0; x < w; x += CELL) {
        const at = (Math.min(h - 1, y + (CELL >> 1)) * w + Math.min(w - 1, x + (CELL >> 1))) * 4;
        // From the bottom to the top, with a ragged edge
        const start = BREAK + (1 - y / h) * 0.55 + Math.random() * 0.22;
        const angle = Math.atan2(y - h / 2, x - w / 2) + (Math.random() - 0.5) * 1.3;
        const speed = 50 + Math.random() ** 2 * 420;
        const lift = (c) => Math.round(c + (255 - c) * 0.28);
        bits.push({
          x, y, start, life: 0.5 + Math.random() * 0.55, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed * 0.6 - 90 - Math.random() * 130,
          size: 1.4 + Math.random() * 2.8, color: px ? `rgb(${lift(px[at])},${lift(px[at + 1])},${lift(px[at + 2])})` : accent,
        });
      }
    }

    // The name stays readable on any background
    const name = String(app.display_name || '');
    const x0 = from ? from.x : cx;
    const y0 = from ? from.y : H * 0.82;
    let frame = 0;
    let begin = 0;
    const paint = (now) => {
      begin ||= now;
      const t = (now - begin) / 1000;
      if (t >= END) { stop(); return; }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);

      const veil = Math.min(clamp(t / 0.35), clamp((END - t) / 0.7));
      ctx.globalAlpha = veil * 0.62;
      ctx.fillStyle = dark;
      ctx.fillRect(0, 0, W, H);
      const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, h * 1.35);
      halo.addColorStop(0, accent);
      halo.addColorStop(1, 'transparent');
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = veil * 0.34;
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, W, H);

      const go = easeOut(clamp(t / FLY));
      const [x, y] = [x0 + (cx - x0) * go, y0 + (cy - y0) * go - Math.sin(go * Math.PI) * 60];
      const scale = 0.16 + 0.84 * go + Math.max(0, t - FLY) * 0.03;
      const turn = Math.cos((1 - go) * Math.PI * 0.9); // like a card that turns to face you
      // Ring of light when it arrives
      const ring = clamp((t - FLY + 0.12) / 0.7);
      if (ring > 0 && ring < 1) {
        ctx.globalAlpha = (1 - ring) ** 2 * 0.9;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 7 * (1 - ring) + 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, h * (0.35 + 0.75 * easeOut(ring)), 0, 6.2832);
        ctx.stroke();
      }

      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = clamp(t / 0.12);
      ctx.setTransform(Math.max(0.04, Math.abs(turn)) * scale, 0, 0, scale, x, y);
      if (t < BREAK) {
        ctx.shadowColor = accent;
        ctx.shadowBlur = 46;
        ctx.drawImage(pic, -w / 2, -h / 2);
        ctx.shadowBlur = 0;
      } else {
        for (const b of bits) if (t < b.start) ctx.drawImage(pic, b.x, b.y, CELL, CELL, b.x - w / 2, b.y - h / 2, CELL + 0.6, CELL + 0.6);
        ctx.globalCompositeOperation = 'lighter';
        for (const b of bits) {
          const d = t - b.start;
          if (d <= 0 || d >= b.life) continue;
          const left = 1 - d / b.life;
          const drag = (1 - Math.exp(-d * 2.6)) / 2.6;
          const s = b.size * (0.5 + left);
          ctx.globalAlpha = left;
          ctx.fillStyle = b.color;
          ctx.fillRect(b.x - w / 2 + CELL / 2 + b.vx * drag - s / 2, b.y - h / 2 + CELL / 2 + b.vy * drag - s / 2, s, s);
        }
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = Math.min(clamp((t - 0.32) / 0.3), clamp((END - t) / 0.45));
      ctx.fillStyle = '#ffffff';
      ctx.font = `600 ${Math.round(Math.max(18, Math.min(28, H * 0.034)))}px Poppins, "Segoe UI", sans-serif`;
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
      ctx.shadowBlur = 12;
      ctx.fillText(name, cx, cy + h / 2 + 54, W - 60);
      ctx.shadowBlur = 0;
      frame = win.requestAnimationFrame(paint);
    };
    const onHide = () => { if (doc.hidden) stop(); };
    const late = setTimeout(() => stop(), (END + 1.5) * 1000); // a window that no longer draws
    function stop() {
      win.cancelAnimationFrame(frame);
      clearTimeout(late);
      doc.removeEventListener('visibilitychange', onHide);
      canvas.remove();
      if (stage?.stop === stop) stage = null;
    }
    stage = { stop };
    doc.addEventListener('visibilitychange', onHide);
    doc.body.appendChild(canvas);
    frame = win.requestAnimationFrame(paint);
    return true;
  }

  function appOfGame(gid) {
    const data = kit();
    if (!data) return null;
    const direct = data.appOf(Number(gid));
    if (direct) return direct;
    return data.allGames().find((a) => { try { return String(a.GetGameID?.()) === gid; } catch { return false; } }) || null; // own shortcuts have a longer number
  }
  function onStart(id, gid, action) {
    if (action !== 'LaunchApp') return;
    hideRest();
    if (root.getAttribute('data-lyra-launch') === 'off' || document.hidden || calmMotion() || webShown()) return;
    playLaunch(appOfGame(String(gid))).catch((err) => console.warn('[Lyra] launch', err));
  }
  let startHandle = null;
  function watchStarts(tries = 0) {
    if (disposed || startHandle) return;
    for (const w of [shared, window]) {
      try {
        const apps = w.SteamClient?.Apps;
        if (typeof apps?.RegisterForGameActionStart === 'function') { startHandle = apps.RegisterForGameActionStart(onStart); return; }
      } catch (err) { console.warn('[Lyra] launch', err); return; }
    }
    if (tries < 60) startTimer = setTimeout(watchStarts, 1000, tries + 1);
  }
  let startTimer = 0;
  let disposed = false;

  // ---------- Rest screen ----------
  const fmtTime = new Intl.DateTimeFormat(LOCALE, { hour: '2-digit', minute: '2-digit' });
  const fmtDate = new Intl.DateTimeFormat(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' });
  const minutes = () => { const a = root.getAttribute('data-lyra-rest'); return a === null ? 5 : Number(a) || 0; };
  let rest = null; // { box, timer, at }
  let lastMove = performance.now();
  let spot = '';

  function drawRest() {
    if (!rest) return;
    const now = new Date();
    rest.time.textContent = fmtTime.format(now);
    rest.date.textContent = fmtDate.format(now);
    const data = kit();
    const load = data?.readLoad();
    const next = data?.countdowns()[0];
    const lines = [];
    if (load && (load.active || load.paused)) lines.push([data.appOf(load.id)?.display_name || '', `${load.pct} %`, load.left ? data.T.left(data.span(load.left)) : load.paused ? data.T.held : ''].filter(Boolean).join(' · '));
    if (next) lines.push(`${next.n}: ${data.T.days(data.daysTo(next.d))}`);
    const text = lines.join('\n');
    if (rest.info.textContent !== text) rest.info.textContent = text;
    // A few pixels every minute, so nothing burns into the screen
    const m = now.getMinutes();
    rest.text.style.transform = `translate(${Math.round(Math.sin(m * 1.9) * 26)}px, ${Math.round(Math.cos(m * 2.7) * 18)}px)`;
    if (kit()?.runningId() || webShown()) hideRest();
  }
  function showRest() {
    if (rest || !document.body) return;
    const make = (tag, cls, parent) => { const n = document.createElement(tag); if (cls) n.className = cls; parent?.appendChild(n); return n; };
    const box = make('div');
    box.id = 'lyra-rest';
    const text = make('div', 'lr-text', box);
    rest = { box, text, time: make('b', '', text), date: make('span', '', text), info: make('p', '', text), timer: 0, at: performance.now() };
    window.__LYRA_ISLAND__?.close();
    window.__LYRA_QUICK__?.close();
    drawRest();
    rest.timer = setInterval(drawRest, 1000);
    document.body.appendChild(box);
    box.getBoundingClientRect(); // the fade needs a first frame
    root.classList.add('lyra-rest');
  }
  function hideRest() {
    lastMove = performance.now();
    if (!rest) return;
    const { box, timer } = rest;
    rest = null;
    clearInterval(timer);
    root.classList.remove('lyra-rest');
    root.classList.add('lyra-rest-out');
    box.classList.add('is-out');
    setTimeout(() => { box.remove(); if (!rest) root.classList.remove('lyra-rest-out'); }, 420);
  }
  function onActive(e) {
    if (e.type === 'pointermove') {
      // Chromium also reports a move when only the page under a still mouse changed
      const here = `${e.screenX}|${e.screenY}`;
      if (here === spot) return;
      spot = here;
    }
    if (e.type === 'pointerdown') click = { x: e.clientX, y: e.clientY, at: performance.now() };
    if (!rest) { lastMove = performance.now(); return; }
    if (performance.now() - rest.at < 700) return; // the click that opened it
    // The click or key that ends it does nothing else
    if (e.type !== 'pointermove') { e.preventDefault(); e.stopImmediatePropagation(); }
    hideRest();
  }
  const EVENTS = ['pointermove', 'pointerdown', 'keydown', 'wheel'];
  const busy = () => document.hidden || calmStart() || webShown() || Boolean(kit()?.runningId()) || Boolean(stage) || Boolean(window.__LYRA_QUICK__?.isOpen())
    || [...document.querySelectorAll('video')].some((v) => !v.paused && !v.muted);
  const calmStart = () => root.getAttribute('data-pb-intro') === 'hold';
  function check() {
    const m = minutes();
    if (rest || !m) return;
    if (busy()) { lastMove = performance.now(); return; }
    if (performance.now() - lastMove >= m * 60000) showRest();
  }
  const onBack = () => { if (!document.hidden) lastMove = performance.now(); };
  const attr = new MutationObserver(() => { lastMove = performance.now(); });
  attr.observe(root, { attributes: true, attributeFilter: ['data-lyra-rest'] });

  for (const n of EVENTS) window.addEventListener(n, onActive, { capture: true, passive: false });
  document.addEventListener('visibilitychange', onBack);
  const checkTimer = setInterval(check, 5000);
  watchStarts();

  window.__LYRA_MOMENTS__ = {
    showRest,
    hideRest,
    // For the preview in Lyra Studio: the game played last
    previewLaunch: (doc) => playLaunch(kit()?.pickGames('')[0] || null, doc),
  };
  window.__LYRA_MOMENTS_CLEANUP__ = () => {
    disposed = true;
    clearTimeout(startTimer);
    clearInterval(checkTimer);
    attr.disconnect();
    try { startHandle?.unregister?.(); } catch {}
    for (const n of EVENTS) window.removeEventListener(n, onActive, { capture: true });
    document.removeEventListener('visibilitychange', onBack);
    stage?.stop();
    if (rest) { clearInterval(rest.timer); rest.box.remove(); rest = null; }
    root.classList.remove('lyra-rest', 'lyra-rest-out');
    delete window.__LYRA_MOMENTS__;
  };
})();
