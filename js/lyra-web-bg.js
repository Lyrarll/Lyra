/* Lyra: own background picture on Store and Community pages.
   These pages are another origin than the library, so they cannot read the picture there. js/aura-studio.js (main window)
   hands it over through Steam's own channel between the window and its page view (SteamClient.BrowserView). It stays inside
   Steam; sessionStorage keeps it for the next page, so it is there from the first frame. Drawn by css/lyra-web-bg.css. */
(() => {
  'use strict';
  const path = location.pathname;
  if (
    (location.hostname === 'store.steampowered.com' && /^\/+(?:checkout|login|account|cart|twofactor|join|mobileconf|phone)(?:\/|$)/i.test(path)) ||
    (location.hostname === 'steamcommunity.com' && /^\/+(?:login|openid|tradeoffer|oauth)(?:\/|$)/i.test(path))
  ) return;
  if (window !== window.top || window.__LYRA_WEB_BG__) return;
  window.__LYRA_WEB_BG__ = true;

  const LOOK = 'lyra-web-bg';
  const PIC = 'lyra-web-bg-pic';
  const PIC_RE = /^data:image\/webp;base64,[A-Za-z0-9+/=]+$/;
  const root = document.documentElement;
  let pic = null; // { id, data }
  let look = null;
  let parts = null;
  const read = (k) => { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch { return null; } };
  const keep = (k, v) => { try { if (v) sessionStorage.setItem(k, JSON.stringify(v)); else sessionStorage.removeItem(k); } catch {} };
  const pct = (n) => `${Math.max(0, Math.min(100, Math.round((Number(n) || 0) * 10) / 10))}%`;

  function draw() {
    if (!look?.id) {
      root.removeAttribute('data-lyra-bg');
      root.style.removeProperty('--lyra-bg');
      return;
    }
    if (pic?.id !== look.id) return; // the old one stays until the new one is here
    const s = root.style;
    if (draw.id !== pic.id) { s.setProperty('--lyra-bg', `url("${pic.data}")`); draw.id = pic.id; }
    s.setProperty('--lyra-bg-dim', pct(look.dim));
    s.setProperty('--lyra-bg-x', pct(look.x ?? 50));
    s.setProperty('--lyra-bg-y', pct(look.y ?? 50));
    s.setProperty('--lyra-bg-zoom', String(Math.max(1, Math.min(4, Number(look.zoom) || 1))));
    s.setProperty('--lyra-bg-blur', look.blur ? '14px' : '0px');
    root.setAttribute('data-lyra-bg', ['soft', 'balanced', 'strong'].includes(look.view) ? look.view : 'full');
  }

  const view = () => window.SteamClient?.BrowserView;
  const ask = (want) => { try { view().PostMessageToParent('LyraBackground', JSON.stringify({ want })); } catch {} };

  function onMessage(name, text) {
    if (name !== 'LyraBackground' && name !== 'LyraBackgroundPart') return;
    let m;
    try { m = JSON.parse(text); } catch { return; }
    if (name === 'LyraBackground') {
      look = { id: String(m?.id || ''), view: m?.view, dim: m?.dim, blur: m?.blur === true, x: m?.x, y: m?.y, zoom: m?.zoom, quick: typeof m?.quick === 'string' ? m.quick : 'Ctrl+K' };
      keep(LOOK, look);
      if (!look.id) { pic = null; draw.id = ''; keep(PIC, null); }
      else if (pic?.id !== look.id) ask(look.id);
      draw();
      return;
    }
    if (!m || m.id !== look?.id || !(m.n > 0 && m.n < 200) || !(m.i >= 0 && m.i < m.n)) return;
    if (parts?.id !== m.id || parts.list.length !== m.n) parts = { id: m.id, list: new Array(m.n).fill(null) };
    parts.list[m.i] = String(m.s);
    if (parts.list.includes(null)) return;
    const data = parts.list.join('');
    parts = null;
    if (!PIC_RE.test(data)) return;
    pic = { id: m.id, data };
    keep(PIC, pic);
    draw();
  }

  look = read(LOOK);
  const old = read(PIC);
  if (old && PIC_RE.test(old.data || '')) pic = old;
  draw();

  // Steam's object may come a moment after this script
  let tries = 0;
  (function start() {
    if (typeof view()?.RegisterForMessageFromParent === 'function') {
      try { view().RegisterForMessageFromParent(onMessage); } catch { return; }
      ask('');
    } else if (++tries < 40) setTimeout(start, 250);
  })();
  // Key press as text, such as 'Ctrl+K' or 'F3'; '' = only a modifier or a key that cannot be used
  function comboOf(e) {
    if (e.getModifierState?.('AltGraph')) return ''; // types a character
    const c = String(e.code || '');
    const letter = /^Key[A-Z]$/.test(c) ? (/^[a-z]$/i.test(e.key) ? e.key.toUpperCase() : c.slice(3)) : '';
    const key = letter || (/^Digit\d$/.test(c) ? c.slice(5) : /^F(?:[1-9]|1[0-2])$/.test(c) || c === 'Space' ? c : '');
    return key && [(e.ctrlKey || e.metaKey) && 'Ctrl', e.altKey && 'Alt', e.shiftKey && 'Shift', key].filter(Boolean).join('+');
  }
  // The quick search opens in the window around this page; only that its keys were pressed is reported
  window.addEventListener('keydown', (e) => {
    if (!e.isTrusted || e.repeat || comboOf(e) !== (look?.quick ?? 'Ctrl+K')) return;
    if (!look?.quick && look) return;
    try { view().PostMessageToParent('LyraQuick', '{}'); e.preventDefault(); } catch {}
  }, true);
  // Back/forward shows a stored copy of the page: ask for the current picture
  window.addEventListener('pageshow', (e) => { if (e.persisted) ask(''); });
})();
