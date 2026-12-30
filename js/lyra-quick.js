/* ==========================================================================
   Lyra Quick Search (js/lyra-quick.js + css/lyra-extras.css), main window only.
   Ctrl+K, or the keys chosen in Lyra Studio (settings.quickKey), opens a search field in the middle: games, friends, looks and commands.
   - Enter runs the marked line; Shift+Enter opens a game's page instead of starting it.
   - Store and Community pages are a view of their own: js/lyra-web-bg.js reports the keys from there,
     js/aura-studio.js passes it on as the window event 'lyra-quick'. That view is hidden while the search is open.
   - On/off: settings.quick, <html data-lyra-quick="off">; while Ctrl+K is not used here it goes to the library's own search (js/aura-engine.js).
   - The library data comes from the island (window.__LYRA_ISLAND__.kit).
   ========================================================================== */
(() => {
  'use strict';
  if (/^https?:$/.test(location.protocol) && location.hostname !== 'steamloopback.host') return;
  const root = document.documentElement;
  if (!root.classList.contains('MillenniumWindow_MainSteamWindow') && !/^Steam$/i.test((document.title || '').trim())) return;
  try { window.__LYRA_QUICK_CLEANUP__?.(); } catch {}

  const shared = (() => { try { return window.opener?.appStore ? window.opener : window; } catch { return window; } })();
  const DE = /^(?:de|german)/i.test(String(shared.LocalizationManager?.m_strLanguage || navigator.language || ''));
  const T = DE ? {
    title: 'Schnellsuche', hint: 'Spiel, Freund, Look oder Befehl', games: 'Spiele', recent: 'Zuletzt gespielt', friends: 'Freunde', looks: 'Looks', acts: 'Befehle', none: 'Nichts gefunden',
    play: 'Spielen', page: 'Zur Spieleseite', running: 'Läuft gerade', chat: 'Schreiben', use: 'Wechseln', on: 'Aktiv', open: 'Öffnen', away: 'Abwesend', online: 'Online', missing: 'Nicht installiert',
    kUse: 'Auswählen', kPage: 'Spieleseite', kClose: 'Schließen',
    library: 'Bibliothek', store: 'Shop', community: 'Community', downloads: 'Downloads', people: 'Freundesliste', profile: 'Mein Profil', settings: 'Steam-Einstellungen', studio: 'Lyra Studio',
    dice: 'Zufallsspiel', rest: 'Ruhebildschirm zeigen', calmOn: 'Ruhemodus einschalten', calmOff: 'Ruhemodus ausschalten', find: (q) => `Im Shop nach „${q}“ suchen`,
  } : {
    title: 'Quick search', hint: 'Game, friend, look or command', games: 'Games', recent: 'Recently played', friends: 'Friends', looks: 'Looks', acts: 'Commands', none: 'Nothing found',
    play: 'Play', page: 'Go to the game page', running: 'Running', chat: 'Message', use: 'Switch', on: 'Active', open: 'Open', away: 'Away', online: 'Online', missing: 'Not installed',
    kUse: 'Select', kPage: 'Game page', kClose: 'Close',
    library: 'Library', store: 'Store', community: 'Community', downloads: 'Downloads', people: 'Friends list', profile: 'My profile', settings: 'Steam settings', studio: 'Lyra Studio',
    dice: 'Random game', rest: 'Show the rest screen', calmOn: 'Turn on quiet mode', calmOff: 'Turn off quiet mode', find: (q) => `Search the Store for “${q}”`,
  };
  const svg = (body) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const ICON = {
    find: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.800-3.800"/>'),
    library: svg('<path d="M5 4v16M10 4v16M15 4.500l4.500 15"/>'),
    store: svg('<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>'),
    people: svg('<circle cx="9" cy="8.500" r="3.500"/><path d="M3 20c0-4 2.500-6 6-6s6 2 6 6"/><path d="M16 5.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3 2.700 3 5.500"/>'),
    get: svg('<path d="M12 4v12"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/>'),
    gear: svg('<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/>'),
    dice: svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01" stroke-width="2.800"/>'),
    moon: svg('<path d="M20 14.500A8.300 8.300 0 0 1 9.500 4a8.300 8.300 0 1 0 10.500 10.500z"/>'),
    clock: svg('<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3 2"/>'),
    look: svg('<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v17"/><path d="M12 7.500h5.500M12 12h8M12 16.500h5.500"/>'),
  };

  const kit = () => window.__LYRA_ISLAND__?.kit || null;
  const studio = () => window.__AURA_STUDIO__;
  const off = () => root.getAttribute('data-lyra-quick') === 'off';
  function h(tag, cls, parent, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    parent?.appendChild(n);
    return n;
  }

  // ---------- Matching ----------
  const plain = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  // 0 = no match. "cs" finds Counter-Strike, "eld ri" finds ELDEN RING
  function rate(name, q) {
    const n = plain(name);
    if (!q) return 1;
    if (n === q) return 100;
    if (n.startsWith(q)) return 80;
    const words = n.split(' ');
    if (words.some((_, i) => i && words.slice(i).join(' ').startsWith(q))) return 60;
    if (q.length > 1 && !q.includes(' ') && words.map((w) => w[0]).join('').startsWith(q)) return 50;
    if (n.replace(/ /g, '').startsWith(q.replace(/ /g, ''))) return 45;
    const parts = q.split(' ');
    if (parts.length > 1 && parts.every((p) => words.some((w) => w.startsWith(p)))) return 40;
    return q.length > 1 && n.includes(q) ? 20 : 0;
  }
  const best = (list, name, q, most) => list.map((x, i) => ({ x, i, r: rate(name(x), q) })).filter((e) => e.r).sort((a, b) => b.r - a.r || a.i - b.i).slice(0, most);

  function commands(k) {
    const url = (u) => () => k.steamUrl(u);
    const calm = root.getAttribute('data-lyra-calm') === 'on';
    return [
      { name: T.library, icon: 'library', kw: 'bibliothek library spiele games', run: () => k.openLibrary() },
      { name: T.store, icon: 'store', kw: 'shop store kaufen buy', run: url('steam://openurl/https://store.steampowered.com/') },
      { name: T.community, icon: 'people', kw: 'community workshop', run: url('steam://openurl/https://steamcommunity.com/') },
      { name: T.downloads, icon: 'get', kw: 'downloads updates herunterladen', run: url('steam://open/downloads') },
      { name: T.people, icon: 'people', kw: 'freunde friends chat', run: url('steam://open/friends') },
      { name: T.profile, icon: 'people', kw: 'profil profile', run: url('steam://url/SteamIDMyProfile') },
      k.canRoll() && { name: T.dice, icon: 'dice', kw: 'zufall wurfel wuerfel random dice', run: () => k.dice() },
      window.__LYRA_MOMENTS__ && { name: T.rest, icon: 'clock', kw: 'ruhebildschirm bildschirmschoner uhr screensaver clock idle', run: () => window.__LYRA_MOMENTS__.showRest() },
      studio() && { name: calm ? T.calmOff : T.calmOn, icon: 'moon', kw: 'ruhemodus quiet calm', run: () => studio().set('calm', !calm) },
      studio() && { name: T.studio, icon: 'gear', kw: 'lyra studio theme aussehen farben colors', run: () => studio().open(document) },
      { name: T.settings, icon: 'gear', kw: 'einstellungen settings optionen', run: url('steam://open/settings') },
    ].filter(Boolean);
  }

  // Groups of lines: { title, list: [{ name, sub, word, run, page, img | icon | dots }] }; the best match decides which group comes first
  function find(text) {
    const k = kit();
    if (!k) return [];
    const q = plain(text);
    const run = k.runningId();
    const last = (a) => Number(a.rt_last_time_played) || 0;
    const game = (a) => {
      const here = k.isInstalled(a);
      const on = Number(a.appid) === run;
      const page = () => k.openPage(String(a.appid));
      return { name: String(a.display_name || ''), sub: on ? T.running : here ? '' : T.missing, word: here && !on ? T.play : T.page, img: k.covers(a), run: here && !on ? () => k.startGame(a) : page, page };
    };
    const pool = k.allGames().sort((a, b) => k.isInstalled(b) - k.isInstalled(a) || last(b) - last(a));
    const groups = [];
    const add = (title, found, make) => { if (found.length) groups.push({ title, top: found[0].r, list: found.map((e) => make(e.x)) }); };
    if (!q) {
      add(T.recent, pool.filter((a) => last(a) && k.isInstalled(a)).slice(0, 5).map((x) => ({ x, r: 1 })), game);
      add(T.acts, commands(k).slice(0, 12).filter((c) => ['library', 'store', 'get', 'dice', 'gear'].includes(c.icon)).slice(0, 5).map((x) => ({ x, r: 1 })), (c) => ({ ...c, word: T.open }));
      return groups;
    }
    add(T.games, best(pool, (a) => a.display_name, q, 6), game);
    add(T.friends, best(k.onlineFriends(), (f) => f.name, q, 4), (f) => ({ name: f.name, sub: f.game || (f.away ? T.away : T.online), word: T.chat, img: f.img ? [f.img] : [], round: true, run: () => k.steamUrl(`steam://friends/message/${f.id}`) }));
    add(T.looks, best(studio()?.listLooks?.() || [], (l) => l.name, q, 4), (l) => ({ name: l.name, sub: '', word: l.on ? T.on : T.use, dots: [l.palette?.play, l.palette?.accent], run: () => studio().useLook(l.name) }));
    const cmds = commands(k).map((c) => ({ x: c, r: Math.max(rate(c.name, q), Math.min(30, ...[Math.max(...c.kw.split(' ').map((w) => (q.length > 1 ? rate(w, q) : 0)))])) })).filter((e) => e.r).sort((a, b) => b.r - a.r).slice(0, 4);
    add(T.acts, cmds, (c) => ({ ...c, word: T.open }));
    groups.sort((a, b) => b.top - a.top);
    groups.push({ title: '', top: 0, list: [{ name: T.find(text.trim()), icon: 'find', word: T.open, run: () => k.steamUrl(`steam://openurl/https://store.steampowered.com/search/?term=${encodeURIComponent(text.trim())}`) }] });
    return groups;
  }

  // ---------- The window ----------
  let box = null;
  let input = null;
  let listBox = null;
  let lines = [];
  let mark = 0;
  let openedAt = 0;
  let before = null;

  function setMark(i, scroll) {
    if (!lines.length) { input.removeAttribute('aria-activedescendant'); return; }
    mark = (i + lines.length) % lines.length;
    lines.forEach((l, n) => { l.node.classList.toggle('is-on', n === mark); l.node.setAttribute('aria-selected', String(n === mark)); });
    input.setAttribute('aria-activedescendant', lines[mark].node.id);
    if (scroll) lines[mark].node.scrollIntoView({ block: 'nearest' });
  }
  function run(i, page) {
    const l = lines[i];
    if (!l) return;
    close();
    try { (page && l.page ? l.page : l.run)(); } catch (err) { console.warn('[Lyra] search', err); }
  }
  function picture(l, parent) {
    const pic = h('span', `lq-pic${l.round ? ' is-round' : ''}`, parent);
    if (l.icon) { pic.classList.add('is-icon'); pic.innerHTML = ICON[l.icon]; return; }
    if (l.dots) { pic.classList.add('is-icon'); pic.innerHTML = ICON.look; if (/^#[0-9a-f]{6}$/i.test(l.dots[1] || '')) pic.style.color = l.dots[1]; return; }
    const urls = [...(l.img || [])];
    const img = h('img', '', pic);
    img.alt = '';
    const next = () => { const u = urls.shift(); if (u) img.src = u; else img.remove(); };
    img.addEventListener('error', next);
    next();
  }
  function draw() {
    listBox.textContent = '';
    lines = [];
    for (const g of find(input.value)) {
      const part = h('div', 'lq-group', listBox);
      part.setAttribute('role', 'group');
      if (g.title) { part.setAttribute('aria-label', g.title); h('div', 'lq-title', part, g.title).setAttribute('aria-hidden', 'true'); }
      for (const l of g.list) {
        const node = h('div', 'lq-line', part);
        const i = lines.length;
        node.id = `lyra-quick-${i}`;
        node.setAttribute('role', 'option');
        picture(l, node);
        const text = h('span', 'lq-text', node);
        h('b', '', text, l.name);
        if (l.sub) h('small', '', text, l.sub);
        h('span', 'lq-word', node, l.word);
        node.addEventListener('pointermove', () => { if (mark !== i) setMark(i); });
        node.addEventListener('click', (e) => run(i, e.shiftKey));
        lines.push({ ...l, node });
      }
    }
    if (!lines.length) h('p', 'lq-none', listBox, T.none);
    listBox.scrollTop = 0;
    setMark(0);
  }

  function open() {
    if (box || off() || !kit() || !document.body || root.getAttribute('data-pb-intro') === 'hold') return;
    window.__LYRA_ISLAND__.close();
    window.__LYRA_MOMENTS__?.hideRest();
    before = document.activeElement;
    box = h('div');
    box.id = 'lyra-quick';
    const panel = h('div', 'lq-panel', box);
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', T.title);
    const head = h('label', 'lq-head', panel);
    h('span', 'lq-find', head).innerHTML = ICON.find;
    input = h('input', '', head);
    Object.assign(input, { type: 'text', placeholder: T.hint, spellcheck: false, autocomplete: 'off' });
    for (const [k, v] of [['role', 'combobox'], ['aria-label', T.title], ['aria-expanded', 'true'], ['aria-controls', 'lyra-quick-list'], ['aria-autocomplete', 'list']]) input.setAttribute(k, v);
    listBox = h('div', 'lq-list', panel);
    listBox.id = 'lyra-quick-list';
    listBox.setAttribute('role', 'listbox');
    listBox.setAttribute('aria-label', T.title);
    const foot = h('div', 'lq-foot', panel);
    for (const [key, text] of [['↵', T.kUse], ['⇧ ↵', T.kPage], ['Esc', T.kClose]]) { const s = h('span', '', foot); h('kbd', '', s, key); s.append(text); }
    input.addEventListener('input', draw);
    box.addEventListener('pointerdown', (e) => { if (e.target === box) close(true); else if (e.target !== input) e.preventDefault(); }); // the field keeps the focus
    openedAt = performance.now();
    root.classList.add('lyra-noweb');
    document.body.appendChild(box);
    draw();
    input.focus({ preventScroll: true });
  }
  function close(back) {
    if (!box) return;
    box.remove();
    box = input = listBox = null;
    lines = [];
    root.classList.remove('lyra-noweb');
    if (back && before?.isConnected) before.focus?.({ preventScroll: true });
    before = null;
  }

  // Lyra Studio asks for new keys. done(keys, true) | done(null, false): not usable, still listening | done('', true): given up
  let recorder = null;
  function record(done) { stopRecord(); recorder = done; }
  function stopRecord() { const done = recorder; recorder = null; done?.('', true); }

  function onKey(e) {
    if (recorder) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.key === 'Escape') { stopRecord(); return; }
      if (['Control', 'Shift', 'Alt', 'AltGraph', 'Meta'].includes(e.key) || e.repeat) return;
      const combo = studio()?.comboOf(e) || '';
      const good = Boolean(studio()?.comboOk(combo));
      const done = recorder;
      if (good) recorder = null;
      done(good ? combo : null, good);
      return;
    }
    if (!off() && kit() && studio() && studio().comboOf(e) === studio().get().quickKey) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.repeat) return;
      if (box) close(true); else open();
      return;
    }
    if (!box || e.isComposing) return;
    const act = { ArrowDown: () => setMark(mark + 1, true), ArrowUp: () => setMark(mark - 1, true), Tab: () => setMark(mark + (e.shiftKey ? -1 : 1), true), Enter: () => { if (!e.repeat) run(mark, e.shiftKey); }, Escape: () => close(true) }[e.key];
    e.stopPropagation(); // Steam's own shortcuts wait until the search is closed
    if (!act) { if (document.activeElement !== input && e.key.length === 1) input.focus({ preventScroll: true }); return; }
    e.preventDefault();
    act();
  }
  const onAway = () => { stopRecord(); if (performance.now() - openedAt > 600) close(); };
  // From a Store or Community page: that view has the keyboard, take it back
  function onWeb() {
    if (box) return;
    try { (shared.MainWindowBrowserManager || window.MainWindowBrowserManager)?.m_browser?.SetFocus?.(false); } catch {}
    open();
    for (const ms of [60, 200]) setTimeout(() => { window.focus(); input?.focus({ preventScroll: true }); }, ms);
  }
  const attr = new MutationObserver(() => { if (off()) close(); });
  attr.observe(root, { attributes: true, attributeFilter: ['data-lyra-quick'] });
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('blur', onAway);
  window.addEventListener('lyra-quick', onWeb);

  window.__LYRA_QUICK__ = { open, close, record, stopRecord, isOpen: () => Boolean(box) };
  window.__LYRA_QUICK_CLEANUP__ = () => {
    recorder = null;
    close();
    attr.disconnect();
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('blur', onAway);
    window.removeEventListener('lyra-quick', onWeb);
    delete window.__LYRA_QUICK__;
  };
})();
