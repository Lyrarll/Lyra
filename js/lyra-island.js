/* ==========================================================================
   Lyra Island (js/lyra-island.js + css/lyra-island.css), main window only.
   - Closed: a pill in the title bar with the time.
   - Open (click): date, running download, quick access to games, current Steam offers.
   - Downloads: read once a second from Steam's own store (downloadsStore of the shared window); the pill shows progress too.
   - aura-shell.js gives it its place: fit(room) says how wide it will be, place() puts it there.
   - Store and Community are a native view above everything drawn here: while the island is open that view starts below it.
   - Pinned games come first in the quick start, in the order they were pinned (localStorage lyra-island-pins).
   - Random game: the dice in the panel picks a game. A wish narrows it: a quick round (by Steam's own tags), not played for
     two months, or never started (localStorage lyra-dice-wish).
   - window.__LYRA_ISLAND__.kit: library, friends and downloads for js/lyra-quick.js and js/lyra-moments.js, also when the island is off.
   - Playing: the pill shows how long; settings.playMind (<html data-lyra-mind>) reminds after that many minutes, as a Steam message.
   - Wishlist: IWishlistService answers for a public wishlist; games on sale come first among the offers, with a heart.
   - Offers: IStoreQueryService, the one offers source that answers Steam's own window (store/api/featuredcategories sends no CORS header).
   - Top right: recap of the week (lyra-week-v1), countdowns (lyra-countdowns-v1), quiet mode (settings.calm, <html data-lyra-calm>).
   - Friends: friendStore of the shared window, read while the island is open.
   - On/off: Lyra Studio (settings.island, <html data-lyra-isle="off">).
   ========================================================================== */
(() => {
  'use strict';
  if (/^https?:$/.test(location.protocol) && location.hostname !== 'steamloopback.host') return;
  const root = document.documentElement;
  if (!root.classList.contains('MillenniumWindow_MainSteamWindow') && !/^Steam$/i.test((document.title || '').trim())) return;
  try { window.__LYRA_ISLAND_CLEANUP__?.(); } catch {}

  const shared = (() => { try { return window.opener?.appStore ? window.opener : window; } catch { return window; } })();
  const RAW = String(shared.LocalizationManager?.m_strLanguage || navigator.language || '');
  const LANG = /^(?:de|german)/i.test(RAW) ? 'de' : 'en';
  const LOCALE = LANG === 'de' ? 'de-DE' : undefined;
  const T = {
    de: { open: 'Insel öffnen', games: 'Schnellstart', search: 'Spiel suchen', none: 'Kein Spiel gefunden', play: 'Spielen', install: 'Installieren', running: 'Läuft gerade', page: 'Zur Spieleseite', offers: 'Angebote auf Steam', all: 'Alle ansehen', noOffers: 'Angebote sind gerade nicht erreichbar.', fresh: 'Neue Angebote', loads: 'Alle Downloads', hold: 'Download pausieren', go: 'Download fortsetzen', held: 'Pausiert', waits: 'Wartet', check: 'Dateien werden geprüft', build: 'Wird installiert', left: (x) => `noch ${x}`, h: 'Std.', m: 'Min.', s: 'Sek.', more: (n) => `${n} in der Warteschlange`, dice: 'Zufallsspiel', diceTip: 'Schlägt dir ein Spiel vor. Worauf du Lust hast, wählst du danach aus.', wish_any: 'Egal', wish_short: 'Kurze Runde', wish_long: 'Lange nicht gespielt', wish_never: 'Nie gestartet', wishes: 'Worauf hast du Lust?', noShort: 'Keins deiner installierten Spiele passt zu einer kurzen Runde.', noLong: 'Du hast alle installierten Spiele in den letzten 2 Monaten gespielt.', again: 'Anderes Spiel', back: 'Zurück', noneHere: 'Es ist kein Spiel installiert.', never: 'Noch nie gespielt', lastOn: (d) => `Zuletzt gespielt am ${d}`, played: (x) => `${x} gespielt`, since: (n, x) => `${n} läuft seit ${x}`, mindTitle: (x) => `Du spielst seit ${x}`, mindBody: (n) => `${n}: Zeit für eine kleine Pause?`, pin: 'Vorne anheften', unpin: 'Nicht mehr anheften', never2: 'Spielstapel', never2Tip: 'Spiele, die du besitzt und noch nie gestartet hast', noNever: 'Du hast jedes deiner Spiele schon gestartet.', friends: 'Freunde online', friendsAll: 'Alle Freunde', inGame: 'Im Spiel', away: 'Abwesend', online: 'Online', chat: (n) => `Mit ${n} schreiben`, week: 'Diese Woche', weeks2: 'Letzte 2 Wochen', weekGames: (n) => n === 1 ? '1 Spiel' : `${n} Spiele`, weekLast: (x) => `Letzte Woche: ${x}`, weekSoon: 'Ab Montag zählt Lyra jede Woche einzeln.', weekNone: 'Noch nichts gespielt', weekTip: 'Rückblick zeigen', countAdd: 'Countdown', countAddTip: 'Zählt die Tage bis zu einem Datum', countName: 'Worauf wartest du?', countDate: 'Datum', countSave: 'Speichern', countBad: 'Bitte einen Namen und ein Datum ab heute eintragen.', countFull: 'Mehr als 6 Countdowns gehen nicht.', countDrop: (n) => `${n} entfernen`, days: (n) => n === 0 ? 'heute' : n === 1 ? 'morgen' : `${n} Tage`, countNow: 'Heute ist es so weit!', calm: 'Ruhemodus einschalten', calmOff: 'Ruhemodus ausschalten', wish: 'Auf deiner Wunschliste', wishFresh: 'Wunschliste im Angebot' },
    en: { open: 'Open the island', games: 'Quick start', search: 'Find a game', none: 'No game found', play: 'Play', install: 'Install', running: 'Running', page: 'Go to the game page', offers: 'Offers on Steam', all: 'See all', noOffers: 'Offers cannot be reached right now.', fresh: 'New offers', loads: 'All downloads', hold: 'Pause download', go: 'Resume download', held: 'Paused', waits: 'Waiting', check: 'Checking files', build: 'Installing', left: (x) => `${x} left`, h: 'h', m: 'min', s: 's', more: (n) => `${n} in the queue`, dice: 'Random game', diceTip: 'Suggests a game. You choose what you feel like afterwards.', wish_any: 'Anything', wish_short: 'Quick round', wish_long: 'Not in a while', wish_never: 'Never started', wishes: 'What do you feel like?', noShort: 'None of your installed games suits a quick round.', noLong: 'You played every installed game within the last 2 months.', again: 'Another one', back: 'Back', noneHere: 'No game is installed.', never: 'Never played', lastOn: (d) => `Last played on ${d}`, played: (x) => `${x} played`, since: (n, x) => `${n} has been running for ${x}`, mindTitle: (x) => `You have been playing for ${x}`, mindBody: (n) => `${n}: time for a short break?`, pin: 'Pin to the front', unpin: 'Unpin', never2: 'Unplayed', never2Tip: 'Games you own and have never started', noNever: 'You have started every game you own.', friends: 'Friends online', friendsAll: 'All friends', inGame: 'In a game', away: 'Away', online: 'Online', chat: (n) => `Chat with ${n}`, week: 'This week', weeks2: 'Last 2 weeks', weekGames: (n) => n === 1 ? '1 game' : `${n} games`, weekLast: (x) => `Last week: ${x}`, weekSoon: 'From Monday on, Lyra counts every week on its own.', weekNone: 'Nothing played yet', weekTip: 'Show the recap', countAdd: 'Countdown', countAddTip: 'Counts the days to a date', countName: 'What are you waiting for?', countDate: 'Date', countSave: 'Save', countBad: 'Please enter a name and a date from today on.', countFull: '6 countdowns is the limit.', countDrop: (n) => `Remove ${n}`, days: (n) => n === 0 ? 'today' : n === 1 ? 'tomorrow' : `${n} days`, countNow: 'Today is the day!', calm: 'Turn on quiet mode', calmOff: 'Turn off quiet mode', wish: 'On your wishlist', wishFresh: 'Wishlist game on sale' },
  }[LANG];

  const svg = (body, fill) => `<svg viewBox="0 0 24 24" aria-hidden="true" ${fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"'}>${body}</svg>`;
  const ICON = {
    play: svg('<path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2z"/>', true),
    hold: svg('<rect x="6.500" y="5" width="4" height="14" rx="1.200"/><rect x="13.500" y="5" width="4" height="14" rx="1.200"/>', true),
    get: svg('<path d="M12 4v12"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/>'),
    dice: svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01" stroke-width="2.800"/>'),
    moon: svg('<path d="M20 14.500A8.300 8.300 0 0 1 9.500 4a8.300 8.300 0 1 0 10.500 10.500z"/>'),
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    pin: svg('<path d="M9 3h6l-1 6 4 4v2H6v-2l4-4z"/><path d="M12 15v6"/>'),
    heart: svg('<path d="M12 20.500 4.300 12.800a5 5 0 0 1 7.100-7.100l.6.600.6-.6a5 5 0 0 1 7.100 7.100z"/>', true),
    info: svg('<path d="M7 17 17 7"/><path d="M8 7h9v9"/>'),
    find: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.800-3.800"/>'),
  };

  function h(tag, cls, parent, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    if (tag === 'button') n.type = 'button';
    parent?.appendChild(n);
    return n;
  }
  const label = (n, text) => { n.title = text; n.setAttribute('aria-label', text); };

  // ---------- Steam ----------
  const steamUrl = (u) => {
    for (const w of [shared, window]) {
      try { const api = w.SteamClient?.['URL']; if (typeof api?.ExecuteSteamURL === 'function') { api.ExecuteSteamURL(u); return; } } catch {}
    }
  };
  const history = () => {
    try { return shared.SteamUIStore?.WindowStore?.SteamUIWindows?.find((i) => i.BrowserWindow === window)?.m_history || null; } catch { return null; }
  };
  const openPage = (id) => {
    const hist = history();
    if (typeof hist?.push === 'function') hist.push(`/library/app/${id}`);
    else steamUrl(`steam://nav/games/details/${id}`);
  };
  const isInstalled = (a) => { try { return Boolean(a.installed || a.per_client_data?.some((c) => c?.installed)); } catch { return false; } };
  const runningId = () => { try { return Number(shared.SteamUIStore?.MainRunningAppID || 0); } catch { return 0; } };

  function allGames() {
    const store = shared.appStore;
    let raw = [];
    try { raw = Array.isArray(store?.allApps) ? store.allApps : store?.GetAllApps?.() || []; } catch {}
    return raw.filter((a) => {
      if (!a || a.visible_in_game_list === false || !/^\d+$/.test(String(a.appid))) return false;
      if (Number(a.app_type) !== 1 && Number(a.app_type) !== 1073741824) return false; // games and own shortcuts
      try { return !shared.collectionStore?.BIsHidden?.(a.appid); } catch { return true; }
    });
  }

  const plain = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const PINS_KEY = 'lyra-island-pins';
  const PINS_MAX = 8; // the quick start has eight places
  const pinned = () => {
    try { const l = JSON.parse(localStorage.getItem(PINS_KEY) || '[]'); return Array.isArray(l) ? l.map(String).slice(0, PINS_MAX) : []; } catch { return []; }
  };
  function togglePin(id) {
    const list = pinned();
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id].slice(-PINS_MAX); // the oldest one makes room
    try { localStorage.setItem(PINS_KEY, JSON.stringify(next)); } catch {}
  }
  function pickGames(query) {
    const last = (a) => Number(a.rt_last_time_played) || 0;
    const q = plain(query).trim();
    const games = allGames();
    if (!q) {
      const run = runningId();
      const pins = pinned();
      const front = pins.map((id) => games.find((a) => String(a.appid) === id)).filter(Boolean);
      const rest = games.filter((a) => !front.includes(a) && (isInstalled(a) || last(a) > 0))
        .sort((a, b) => (b.appid === run) - (a.appid === run) || isInstalled(b) - isInstalled(a) || last(b) - last(a));
      return [...front, ...rest].slice(0, 8);
    }
    // Starts with the words first, then installed, then last played
    return games.map((a) => ({ a, at: plain(a.display_name).indexOf(q) })).filter((x) => x.at >= 0)
      .sort((x, y) => (y.at === 0) - (x.at === 0) || isInstalled(y.a) - isInstalled(x.a) || last(y.a) - last(x.a)).slice(0, 8).map((x) => x.a);
  }

  const safeImg = (u) => {
    try {
      const p = new URL(u, location.origin);
      return p.protocol === 'https:' || p.origin === location.origin ? p.href : '';
    } catch { return ''; }
  };
  function covers(a) {
    const ask = (fn) => { try { return [].concat(shared.appStore?.[fn]?.(a) || []); } catch { return []; } };
    const urls = [...(a.rt_custom_image_mtime ? ask('GetCustomVerticalCapsuleURLs') : []), ...ask('GetCachedVerticalCapsuleURL'), ...ask('GetVerticalCapsuleURLForApp')];
    if (Number(a.appid) < 2147483648) urls.push(`https://shared.steamstatic.com/store_item_assets/steam/apps/${a.appid}/library_600x900.jpg`);
    return [...new Set(urls.map(safeImg).filter(Boolean))];
  }

  // ---------- The pill and the panel ----------
  const isle = h('div');
  isle.id = 'lyra-island';
  isle.hidden = true;
  const pill = h('button', 'li-pill', isle);
  pill.setAttribute('aria-expanded', 'false');
  label(pill, T.open);
  const pillTime = h('span', 'li-time', pill);
  const pillPlay = h('span', 'li-pplay', pill);
  const pillLoad = h('span', 'li-pload', pill);
  const pillDot = h('span', 'li-dot', pill);
  pillDot.hidden = pillLoad.hidden = pillPlay.hidden = true;
  const pillBar = h('i', 'li-pbar', pill);
  pillBar.hidden = true;

  const panel = h('div', 'li-panel', isle);
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Lyra');
  const top = h('div', 'li-top', panel);
  const clock = h('div', 'li-clock', top);
  const bigTime = h('b', '', clock);
  const bigDate = h('span', '', clock);
  const right = h('div', 'li-right', top);
  const side = h('div', 'li-side', right); // scrolls when there are many
  const tools = h('div', 'li-tools', right);
  const load = h('div', 'li-load', panel);
  load.hidden = true;
  const loadPic = h('button', 'li-lpic', load);
  const loadText = h('div', 'li-ltext', load);
  const loadName = h('b', '', loadText);
  const loadInfo = h('span', '', loadText);
  const loadBar = h('div', 'li-lbar', loadText);
  loadBar.setAttribute('role', 'progressbar');
  const loadFill = h('i', '', loadBar);
  const loadHold = h('button', 'li-lbtn', load);
  const loadAll = h('button', 'li-link', load, T.loads);
  const gHead = h('div', 'li-head', panel);
  let mode = 'games';
  const tabs = h('div', 'li-tabs', gHead);
  const tabGames = h('button', 'is-on', tabs, T.games);
  const tabNever = h('button', '', tabs, T.never2);
  tabNever.title = T.never2Tip;
  const dice = h('button', 'li-dice', gHead);
  dice.innerHTML = ICON.dice;
  h('span', '', dice, T.dice);
  dice.title = T.diceTip;
  const find = h('label', 'li-find', gHead);
  h('span', '', find).innerHTML = ICON.find;
  const query = h('input', '', find);
  Object.assign(query, { type: 'text', placeholder: T.search, spellcheck: false });
  query.setAttribute('aria-label', T.search);
  const grid = h('div', 'li-games', panel);

  const fHead = h('div', 'li-head', panel);
  const fTitle = h('b', '', fHead, T.friends);
  const fAll = h('button', 'li-link', fHead, T.friendsAll);
  const crew = h('div', 'li-friends', panel);
  fHead.hidden = crew.hidden = true;

  const oHead = h('div', 'li-head', panel);
  h('b', '', oHead, T.offers);
  const all = h('button', 'li-link', oHead, T.all);
  const strip = h('div', 'li-offers', panel);

  // ---------- Time ----------
  const fmtTime = new Intl.DateTimeFormat(LOCALE, { hour: '2-digit', minute: '2-digit' });
  const fmtDate = new Intl.DateTimeFormat(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' });
  let clockTimer = 0;
  function tick() {
    clearTimeout(clockTimer);
    const now = new Date();
    pillTime.textContent = bigTime.textContent = fmtTime.format(now);
    bigDate.textContent = fmtDate.format(now);
    if (!off()) announce();
    clockTimer = setTimeout(tick, 60020 - (now.getTime() % 60000));
  }

  // ---------- Games ----------
  function neverPlayed() {
    const own = (a) => { try { return a.BIsOwned?.() !== false; } catch { return true; } };
    return allGames().filter((a) => Number(a.app_type) === 1 && !(Number(a.rt_last_time_played) > 0) && !(Number(a.minutes_playtime_forever) > 0) && own(a))
      .sort((a, b) => isInstalled(b) - isInstalled(a) || (Number(b.rt_purchased_time) || 0) - (Number(a.rt_purchased_time) || 0));
  }
  function setMode(next) {
    mode = next;
    clearTimeout(rollTimer);
    query.value = '';
    drawGames();
  }
  tabGames.addEventListener('click', () => setMode('games'));
  tabNever.addEventListener('click', () => setMode('never'));
  function drawGames() {
    if (query.value.trim()) mode = 'games';
    const stack = mode === 'never';
    grid.textContent = '';
    grid.classList.toggle('is-strip', stack);
    for (const [b, on] of [[tabGames, !stack], [tabNever, stack]]) { b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); }
    const run = runningId();
    const pins = pinned();
    const unplayed = stack ? neverPlayed() : [];
    if (stack) tabNever.textContent = unplayed.length ? `${T.never2} (${unplayed.length})` : T.never2;
    const list = stack ? unplayed.slice(0, 60) : pickGames(query.value);
    if (!list.length) { grid.classList.remove('is-strip'); h('p', 'li-note', grid, stack ? T.noNever : T.none); return; }
    for (const a of list) {
      const id = String(a.appid);
      const here = isInstalled(a);
      const on = Number(a.appid) === run;
      const box = h('div', `li-game${on ? ' is-on' : ''}${here ? '' : ' is-away'}`, grid);
      const go = h('button', 'li-go', box);
      const word = on ? T.running : here ? T.play : T.install;
      label(go, `${a.display_name}: ${word}`);
      h('span', 'li-name', go, a.display_name);
      const urls = covers(a);
      const img = h('img', '', go);
      img.alt = '';
      if (stack) img.loading = 'lazy';
      img.addEventListener('load', () => img.classList.add('is-in'));
      img.addEventListener('error', () => { const next = urls.shift(); if (next) img.src = next; else img.remove(); });
      const first = urls.shift();
      if (first) img.src = first; else img.remove();
      h('span', 'li-act', go).innerHTML = here ? ICON.play : ICON.get;
      go.addEventListener('click', () => {
        if (on) openPage(id);
        else if (here) { startGame(a); return; }
        else steamUrl(`steam://install/${id}`);
        close();
      });
      const isPin = pins.includes(id);
      const pin = h('button', `li-pin${isPin ? ' is-pin' : ''}`, box);
      pin.innerHTML = ICON.pin;
      label(pin, `${a.display_name}: ${isPin ? T.unpin : T.pin}`);
      pin.setAttribute('aria-pressed', String(isPin));
      pin.dataset.id = id;
      pin.addEventListener('click', () => {
        togglePin(id);
        drawGames();
        grid.querySelector(`.li-pin[data-id="${id}"]`)?.focus({ preventScroll: true });
      });
      const more = h('button', 'li-more', box);
      more.innerHTML = ICON.info;
      label(more, `${a.display_name}: ${T.page}`);
      more.addEventListener('click', () => { openPage(id); close(); });
    }
  }
  grid.addEventListener('wheel', (e) => { if (mode === 'never' && e.deltaY && !e.shiftKey) { grid.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  // An empty card in the place of the games
  function makeCard(cls) {
    clearTimeout(rollTimer);
    grid.textContent = '';
    grid.classList.remove('is-strip');
    return h('div', `li-pick ${cls}`, grid);
  }

  // ---------- Random game ----------
  let bag = []; // every game comes once before one repeats
  let rollTimer = 0;
  // Steam knows no length of a round, but its tags tell what a game is like (numbers: store.steampowered.com/tagdata/populartags)
  const TAG_SHORT = 4234;
  const TAGS_QUICK = [597, 1773, 699, 701, 1254546, 3959, 42804, 1716, 5154, 5390, 4255, 4885, 8666, 1752, 1743, 1665, 13070, 8093, 6621, 24003, 7178, 1770, 1666, 1645, 1738]; // casual, arcade, racing, sports, football, roguelites, score and time attack, shoot 'em up, bullet hell, runner, rhythm, fighting, match 3, solitaire, minigames, pinball, word, party, board, card, tower defense, hidden object
  const TAGS_LONG = [122, 1695, 1742, 1754, 4364, 1670, 4434, 3799]; // RPG, open world, story rich, MMORPG, grand strategy, 4X, JRPG, visual novel
  const hasTag = (a, id) => { try { return Boolean(a.BHasStoreTag?.(id)); } catch { return false; } };
  const WISHES = ['any', 'short', 'long', 'never'];
  const WISH_KEY = 'lyra-dice-wish';
  let wish = (() => { try { const w = localStorage.getItem(WISH_KEY); return WISHES.includes(w) ? w : 'any'; } catch { return 'any'; } })();
  function wishPool() {
    const run = runningId();
    if (wish === 'never') return neverPlayed().filter((a) => Number(a.appid) !== run); // these are mostly not installed
    const here = allGames().filter((a) => isInstalled(a) && Number(a.appid) !== run);
    if (wish === 'short') return here.filter((a) => hasTag(a, TAG_SHORT) || (TAGS_QUICK.some((id) => hasTag(a, id)) && !TAGS_LONG.some((id) => hasTag(a, id))));
    if (wish === 'long') return here.filter((a) => { const t = Number(a.rt_last_time_played) || 0; return t > 0 && t < Date.now() / 1000 - 60 * 86400; });
    return here;
  }
  function startGame(a) {
    let gid = String(a.appid);
    try { gid = a.GetGameID?.() || gid; } catch {}
    steamUrl(`steam://rungameid/${gid}`);
    close();
  }
  function takeGame(not) {
    const pool = wishPool();
    let left = pool.filter((a) => bag.includes(a.appid));
    if (!left.length) left = pool.length > 1 ? pool.filter((a) => a.appid !== not) : pool;
    const a = left[Math.floor(Math.random() * left.length)] || null;
    bag = left.filter((x) => x !== a).map((x) => x.appid);
    return a;
  }
  function showCover(img, a) {
    const urls = covers(a);
    img.onerror = () => { const next = urls.shift(); if (next) img.src = next; else img.removeAttribute('src'); };
    img.src = urls.shift() || '';
  }
  let lastPick = 0;
  function roll() {
    clearTimeout(rollTimer);
    const a = takeGame(lastPick);
    grid.textContent = '';
    grid.classList.remove('is-strip');
    const card = h('div', 'li-pick', grid);
    const drawWishes = () => {
      const row = h('div', 'li-wishes', card);
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', T.wishes);
      for (const w of WISHES) {
        const b = h('button', w === wish ? 'is-on' : '', row, T[`wish_${w}`]);
        b.setAttribute('aria-pressed', String(w === wish));
        b.addEventListener('click', () => { wish = w; bag = []; try { localStorage.setItem(WISH_KEY, w); } catch {} roll(); });
      }
    };
    if (!a) {
      const text = h('div', 'li-ptext', card);
      text.style.paddingLeft = '8px';
      h('span', 'li-wnone', text, { any: T.noneHere, short: T.noShort, long: T.noLong, never: T.noNever }[wish]);
      h('button', 'li-link', h('div', 'li-pacts', text), T.back).addEventListener('click', drawGames);
      drawWishes();
      return;
    }
    lastPick = a.appid;
    const pic = h('div', 'li-ppic', card);
    const img = h('img', '', pic);
    img.alt = '';
    const text = h('div', 'li-ptext', card);
    const name = h('b', '', text);
    const info = h('span', '', text);
    const acts = h('div', 'li-pacts', text);
    const here = isInstalled(a);
    const go = h('button', 'li-pgo', acts, here ? T.play : T.install);
    const again = h('button', 'li-link', acts, T.again);
    const back = h('button', 'li-link', acts, T.back);
    go.addEventListener('click', () => { if (here) startGame(a); else { steamUrl(`steam://install/${a.appid}`); close(); } });
    again.addEventListener('click', roll);
    back.addEventListener('click', () => { clearTimeout(rollTimer); drawGames(); });
    drawWishes();
    const land = () => {
      showCover(img, a);
      card.classList.remove('is-rolling');
      name.textContent = a.display_name;
      const last = Number(a.rt_last_time_played) || 0;
      const min = Number(a.minutes_playtime_forever) || 0;
      info.textContent = last ? [T.lastOn(new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' }).format(last * 1000)), min ? T.played(span(min * 60)) : ''].filter(Boolean).join(' · ') : T.never;
      go.disabled = false;
      go.focus({ preventScroll: true });
    };
    // A few covers flick past first
    const pool = wishPool();
    let n = pool.length > 2 && root.getAttribute('data-lyra-motion') !== 'off' && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 7 : 0;
    go.disabled = true;
    card.classList.add('is-rolling');
    (function flick() {
      if (!n--) { land(); return; }
      const x = pool[Math.floor(Math.random() * pool.length)];
      showCover(img, x);
      name.textContent = x.display_name;
      rollTimer = setTimeout(flick, 70 + (6 - n) * 16);
    })();
  }
  dice.addEventListener('click', () => { query.value = ''; mode = 'games'; roll(); });
  query.addEventListener('input', () => { clearTimeout(rollTimer); drawGames(); });
  query.addEventListener('keydown', (e) => { if (e.key === 'Enter') grid.querySelector('.li-go')?.click(); });

  // ---------- Downloads ----------
  const num = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 });
  function span(sec) {
    if (sec < 60) return `${Math.max(1, Math.round(sec))} ${T.s}`;
    const min = Math.round(sec / 60);
    return min < 60 ? `${min} ${T.m}` : `${Math.floor(min / 60)} ${T.h}${min % 60 && min < 600 ? ` ${min % 60} ${T.m}` : ''}`;
  }
  // What Steam is loading on this PC, or null
  function readLoad() {
    try {
      const store = shared.downloadsStore;
      const now = store?.LocalDownloadOverview;
      if (!now) return null;
      const queue = (store.m_DownloadItems?.get?.('0') || []).filter((i) => i.queue_index >= 0 && !i.completed && !i.deferred_time).sort((a, b) => a.queue_index - b.queue_index);
      const id = Number(now.update_appid) || Number(queue[0]?.appid) || 0;
      if (!id) return null;
      const active = Number(now.update_appid) === id;
      const item = queue.find((i) => Number(i.appid) === id);
      const pct = Number(active ? now.overall_percent_complete : item?.overall_percent_complete) || 0;
      const left = active && !now.paused ? Number(now.overall_estimated_time_remaining_sec) : 0;
      return {
        id, active, paused: Boolean(now.paused), state: active ? String(now.update_state || '') : '',
        pct: Math.max(0, Math.min(100, Math.floor(pct))), left: left > 0 ? left : 0,
        speed: Number(now.update_network_bytes_per_second) || 0,
        more: queue.filter((i) => Number(i.appid) !== id).length,
      };
    } catch { return null; }
  }
  const appOf = (id) => { try { return shared.appStore?.GetAppOverviewByAppID?.(id) || allGames().find((a) => Number(a.appid) === id) || null; } catch { return null; } };

  const readJson = (key, or) => { try { return JSON.parse(localStorage.getItem(key) || 'null') ?? or; } catch { return or; } };
  const writeJson = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} };
  const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  // ---------- Recap of the week ----------
  // Steam only knows totals and the last two weeks, so the totals of every Monday are written down:
  // { id: account, start: Monday, full: counted from its Monday on, base: { appid: minutes }, last: { start, total } }
  const WEEK_KEY = 'lyra-week-v1';
  let week = null; // { total, full, top: [[app, minutes]], count, last }
  let weekAt = Date.now() - 45000; // Steam reads the library first
  function updateWeek(now) {
    if (!now && Date.now() - weekAt < 60000) return;
    weekAt = Date.now();
    const id = steamId();
    const games = allGames().filter((a) => Number(a.minutes_playtime_forever) > 0);
    if (!/^7656\d{13}$/.test(id) || !games.length) return;
    const monday = (back) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) - back); return dayKey(d); };
    const totals = () => Object.fromEntries(games.map((a) => [a.appid, Number(a.minutes_playtime_forever)]));
    const played = (base) => games.map((a) => {
      const two = Number(a.minutes_playtime_last_two_weeks) || 0;
      return [a, Math.min(two, Math.max(0, Number(a.minutes_playtime_forever) - (Number(base[a.appid]) || 0)))]; // never more than Steam says
    }).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]);
    const sum = (list) => list.reduce((n, x) => n + x[1], 0);
    let rec = readJson(WEEK_KEY, null);
    if (!rec || rec.id !== id || !rec.base || typeof rec.base !== 'object') {
      rec = { id, start: monday(0), full: false, base: totals(), last: null };
      writeJson(WEEK_KEY, rec);
    } else if (rec.start !== monday(0)) {
      const last = rec.full && rec.start === monday(7) ? { start: rec.start, total: sum(played(rec.base)) } : null;
      rec = { id, start: monday(0), full: true, base: totals(), last };
      writeJson(WEEK_KEY, rec);
    }
    const list = rec.full ? played(rec.base) : games.map((a) => [a, Number(a.minutes_playtime_last_two_weeks) || 0]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]);
    week = { total: sum(list), full: rec.full, top: list.slice(0, 5), count: list.length, last: rec.last };
  }
  function showWeek() {
    updateWeek(true);
    if (!week) return;
    const card = makeCard('li-week');
    const text = h('div', 'li-ptext', card);
    h('b', '', text, week.total ? span(week.total * 60) : T.weekNone);
    h('span', '', text, [week.full ? T.week : T.weeks2, week.count ? T.weekGames(week.count) : ''].filter(Boolean).join(' · '));
    h('span', 'li-wsub', text, !week.full ? T.weekSoon : week.last ? T.weekLast(week.last.total ? span(week.last.total * 60) : `0 ${T.m}`) : '');
    h('button', 'li-link', h('div', 'li-pacts', text), T.back).addEventListener('click', drawGames);
    const row = h('div', 'li-wtop', card);
    for (const [a, min] of week.top) {
      const b = h('button', '', row);
      const time = span(min * 60);
      label(b, `${a.display_name}: ${time}`);
      const img = h('img', '', b);
      img.alt = '';
      showCover(img, a);
      h('i', '', h('span', 'li-wbar', b)).style.width = `${Math.max(6, Math.round((100 * min) / week.top[0][1]))}%`;
      h('small', '', b, time);
      b.addEventListener('click', () => { openPage(String(a.appid)); close(); });
    }
  }

  // ---------- Countdowns ----------
  const COUNT_KEY = 'lyra-countdowns-v1'; // [{ n: name, d: '2027-03-01', s: 1 once announced }]
  const daysTo = (d) => { const [y, m, n] = d.split('-').map(Number); const t = new Date(); return Math.round((Date.UTC(y, m - 1, n) - Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5); };
  // Past ones are left out
  const countdowns = () => { const l = readJson(COUNT_KEY, []); return (Array.isArray(l) ? l : []).filter((c) => typeof c?.n === 'string' && /^\d{4}-\d\d-\d\d$/.test(c.d) && daysTo(c.d) >= 0).sort((a, b) => (a.d < b.d ? -1 : 1)).slice(0, 6); };
  function announce() {
    const list = countdowns();
    const due = list.filter((c) => !c.s && daysTo(c.d) === 0);
    if (!due.length) return;
    for (const c of due) { c.s = 1; say(c.n, T.countNow); }
    writeJson(COUNT_KEY, list);
  }
  function newCountdown() {
    const card = makeCard('li-count');
    const text = h('div', 'li-ptext', card);
    const row = h('div', 'li-crow', text);
    const name = h('input', '', row);
    Object.assign(name, { type: 'text', maxLength: 40, placeholder: T.countName, spellcheck: false });
    name.setAttribute('aria-label', T.countName);
    const date = h('input', '', row);
    date.type = 'date';
    date.min = dayKey(new Date());
    date.setAttribute('aria-label', T.countDate);
    const info = h('span', '', text);
    const acts = h('div', 'li-pacts', text);
    const ok = h('button', 'li-pgo', acts, T.countSave);
    h('button', 'li-link', acts, T.back).addEventListener('click', drawGames);
    const store = () => {
      const n = name.value.trim();
      const list = countdowns();
      if (!n || !/^\d{4}-\d\d-\d\d$/.test(date.value) || daysTo(date.value) < 0) { info.textContent = T.countBad; return; }
      if (list.length >= 6) { info.textContent = T.countFull; return; }
      writeJson(COUNT_KEY, [...list, { n, d: date.value, ...(daysTo(date.value) ? {} : { s: 1 }) }]);
      drawSide();
      drawGames();
    };
    ok.addEventListener('click', store);
    for (const i of [name, date]) i.addEventListener('keydown', (e) => { if (e.key === 'Enter') store(); });
    name.focus({ preventScroll: true });
  }

  // ---------- Top right ----------
  const calm = () => root.getAttribute('data-lyra-calm') === 'on';
  function drawSide() {
    side.textContent = tools.textContent = '';
    if (week && !calm()) {
      const b = h('button', 'li-chip', side);
      b.title = T.weekTip;
      h('span', '', b, week.full ? T.week : T.weeks2);
      h('b', '', b, week.total ? span(week.total * 60) : `0 ${T.m}`);
      b.addEventListener('click', showWeek);
    }
    const counts = countdowns();
    for (const c of counts) {
      const box = h('div', 'li-chip', side);
      box.title = `${c.n}: ${new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${c.d}T12:00`))}`;
      h('span', '', box, c.n);
      h('b', '', box, T.days(daysTo(c.d)));
      const x = h('button', 'li-cx', box);
      x.innerHTML = ICON.close;
      label(x, T.countDrop(c.n));
      x.addEventListener('click', () => { writeJson(COUNT_KEY, countdowns().filter((k) => k.n !== c.n || k.d !== c.d)); drawSide(); });
    }
    const add = h('button', 'li-chip is-add', tools, counts.length ? '+' : `+ ${T.countAdd}`);
    label(add, `${T.countAdd}: ${T.countAddTip}`);
    add.addEventListener('click', newCountdown);
    const moon = h('button', `li-moon${calm() ? ' is-on' : ''}`, tools);
    moon.innerHTML = ICON.moon;
    label(moon, calm() ? T.calmOff : T.calm);
    moon.setAttribute('aria-pressed', String(calm()));
    moon.addEventListener('click', () => window.__AURA_STUDIO__?.set('calm', !calm()));
  }
  side.addEventListener('wheel', (e) => { if (e.deltaY && !e.shiftKey) { side.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });

  // ---------- Friends ----------
  function onlineFriends() {
    try {
      return [...(shared.friendStore?.allFriends || [])].filter((f) => f?.persona?.is_online).map((f) => {
        const p = f.persona;
        return { id: String(p.GetSteamIDAsString?.() || ''), name: String(f.display_name || p.m_strPlayerName || ''), game: p.is_ingame ? String(f.current_game_name || '') || T.inGame : '', away: Boolean(p.is_awayOrSnooze), img: safeImg(p.avatar_url_medium || '') };
      }).filter((f) => /^7656\d{13}$/.test(f.id)).sort((a, b) => Boolean(b.game) - Boolean(a.game) || a.away - b.away || a.name.localeCompare(b.name));
    } catch { return []; }
  }
  let crewSig = '';
  function drawFriends() {
    const list = calm() ? [] : onlineFriends();
    const sig = JSON.stringify(list);
    if (sig === crewSig) return;
    crewSig = sig;
    fTitle.textContent = `${T.friends} (${list.length})`;
    const keep = crew.scrollLeft;
    crew.textContent = '';
    for (const f of list.slice(0, 40)) {
      const b = h('button', `li-friend${f.game ? ' is-game' : f.away ? ' is-away' : ''}`, crew);
      label(b, T.chat(f.name));
      const img = h('img', '', b);
      img.alt = '';
      if (f.img) img.src = f.img;
      const text = h('span', '', b);
      h('b', '', text, f.name);
      h('small', '', text, f.game || (f.away ? T.away : T.online));
      b.addEventListener('click', () => { steamUrl(`steam://friends/message/${f.id}`); close(); });
    }
    crew.scrollLeft = keep;
    const none = !list.length;
    if (none === crew.hidden) return;
    fHead.hidden = crew.hidden = none;
    if (isOpen) { apply(); pushWeb(true); }
  }
  fAll.addEventListener('click', () => { steamUrl('steam://open/friends'); close(); });
  crew.addEventListener('wheel', (e) => { if (e.deltaY && !e.shiftKey) { crew.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });

  // ---------- Playing ----------
  // Kept in the shared window, so it survives a reload of this one: { id, at (ms), said (reminders given), every (minutes) }
  let playWide = '';
  function readPlay() {
    const id = runningId();
    let p = null;
    try { p = shared.__LYRA_PLAY__ || null; } catch {}
    if (!id) { try { shared.__LYRA_PLAY__ = { id: 0 }; } catch {} return null; }
    if (p?.id === id) return p;
    let at = Date.now();
    // Lyra came later than the game: Steam's "last played" is set when a game starts
    if (!p) { const t = (Number(appOf(id)?.rt_last_time_played) || 0) * 1000; if (t > at - 864e5 && t < at) at = t; }
    p = { id, at, said: 0, every: -1 };
    try { shared.__LYRA_PLAY__ = p; } catch {}
    return p;
  }
  const mindMin = () => Number(root.getAttribute('data-lyra-mind')) || 0;
  function say(title, body) {
    for (const w of [shared, window]) {
      try {
        const api = w.MILLENNIUM_API?.toaster;
        if (typeof api?.toast === 'function') { api.toast({ title, body, duration: 8000, critical: true }); return; }
      } catch (err) { console.warn('[Lyra] reminder', err); return; }
    }
  }
  let playing = null;
  function drawPlay() {
    playing = readPlay();
    if (playing) {
      const sec = Math.max(0, (Date.now() - playing.at) / 1000);
      const name = appOf(playing.id)?.display_name || '';
      const every = mindMin();
      const due = every ? Math.floor(sec / 60 / every) : 0;
      if (playing.every !== every) { playing.every = every; playing.said = due; } // just switched on: counts from here
      if (due > playing.said) say(T.mindTitle(span(due * every * 60)), T.mindBody(name));
      playing.said = due;
      const text = span(Math.max(60, Math.floor(sec / 60) * 60));
      if (pillPlay.textContent !== text) pillPlay.textContent = text;
      pillPlay.title = T.since(name, text);
    }
    pillPlay.hidden = !playing || off();
    const wide = `${Boolean(playing)}|${pillPlay.textContent.length > 7}`;
    if (wide !== playWide) { playWide = wide; if (!isOpen) relayout(); }
  }

  let now = null;
  let loadId = 0;
  function drawLoad() {
    const was = now;
    now = off() ? null : readLoad();
    const moving = Boolean(now && (now.active || now.paused));
    const wide = `${moving}|${Boolean(now?.left)}`;
    pillLoad.hidden = pillBar.hidden = !moving;
    if (moving) {
      pillLoad.textContent = now.paused ? `${T.held} · ${now.pct} %` : now.left ? `${now.pct} % · ${span(now.left)}` : `${now.pct} %`;
      pillLoad.dataset.short = `${now.pct} %`;
      pillBar.style.width = `${now.pct}%`;
    }
    drawPlay();
    if (isOpen) drawFriends();
    isle.classList.toggle('is-held', Boolean(now?.paused));
    load.hidden = !now;
    if (now) {
      if (loadId !== now.id) {
        loadId = now.id;
        const app = appOf(now.id);
        loadName.textContent = app?.display_name || `App ${now.id}`;
        label(loadPic, `${loadName.textContent}: ${T.page}`);
        loadPic.textContent = '';
        const urls = covers(app || { appid: now.id });
        const img = h('img', '', loadPic);
        img.alt = '';
        img.addEventListener('error', () => { const next = urls.shift(); if (next) img.src = next; else img.remove(); });
        img.src = urls.shift() || '';
      }
      const doing = now.paused ? T.held : !now.active ? T.waits
        : now.state === 'Downloading' || now.state === 'Preloading' ? `${num.format(now.speed / 1e6)} MB/s`
          : /^(?:Validating|Verifying|Reconfiguring)$/.test(now.state) ? T.check : T.build;
      loadInfo.textContent = [`${now.pct} %`, doing, now.left ? T.left(span(now.left)) : '', now.more ? T.more(now.more) : ''].filter(Boolean).join(' · ');
      loadFill.style.width = `${now.pct}%`;
      loadBar.setAttribute('aria-valuenow', String(now.pct));
      const stopped = now.paused || !now.active;
      if (loadHold.dataset.on !== String(stopped)) {
        loadHold.dataset.on = String(stopped);
        loadHold.innerHTML = stopped ? ICON.play : ICON.hold;
        label(loadHold, stopped ? T.go : T.hold);
      }
      loadHold.classList.remove('is-busy');
    } else loadId = 0;
    if (wide !== loadWide) { loadWide = wide; if (!isOpen) relayout(); }
    if (isOpen && Boolean(was) !== Boolean(now)) { apply(); pushWeb(true); }
  }
  let loadWide = 'false|false';
  loadHold.addEventListener('click', () => {
    if (!now) return;
    const api = [shared, window].map((w) => { try { return w.SteamClient?.Downloads; } catch { return null; } }).find((d) => typeof d?.EnableAllDownloads === 'function');
    if (!api) { steamUrl('steam://open/downloads'); close(); return; }
    loadHold.classList.add('is-busy');
    try {
      if (!now.paused && !now.active) api.ResumeAppUpdate(now.id, '0');
      else api.EnableAllDownloads(now.paused, '0');
    } catch (err) { console.warn('[Lyra] download', err); }
    setTimeout(drawLoad, 350);
  });
  loadPic.addEventListener('click', () => { if (now) openPage(String(now.id)); close(); });
  loadAll.addEventListener('click', () => { steamUrl('steam://open/downloads'); close(); });

  // ---------- Offers ----------
  const OFFERS_KEY = 'lyra-island-offers';
  const SEEN_KEY = 'lyra-island-seen';
  const OFFERS_MS = 30 * 60 * 1000;
  let offers = null;
  let offersAt = 0;
  let offersBusy = null;
  try {
    const kept = JSON.parse(sessionStorage.getItem(OFFERS_KEY) || 'null');
    if (Array.isArray(kept?.list)) { offers = kept.list; offersAt = kept.at; }
  } catch {}

  const country = (() => {
    for (const w of [shared, window]) {
      try { const c = new URLSearchParams(w.location.search).get('COUNTRY'); if (/^[A-Z]{2}$/.test(c || '')) return c; } catch {}
    }
    return 'US';
  })();
  const OFFERS_URL = 'https://api.steampowered.com/IStoreQueryService/Query/v1/?input_json=' + encodeURIComponent(JSON.stringify({
    query: { start: 0, count: 24, sort: 11, filters: { type_filters: { include_games: true }, price_filters: { exclude_free_items: true, min_discount_percent: 10 } } },
    context: { language: LANG === 'de' ? 'german' : 'english', country_code: country, steam_realm: 1 },
    data_request: { include_assets: true },
  }));
  function offerImg(a) {
    const file = a?.header || a?.main_capsule;
    return file && a.asset_url_format ? safeImg(`https://shared.steamstatic.com/store_item_assets/${a.asset_url_format.replace('${FILENAME}', file)}`) : '';
  }
  const toOffer = (o) => {
    const p = o.best_purchase_option;
    return { id: String(o.appid), name: String(o.name || ''), off: Math.round(p.discount_pct), was: String(p.formatted_original_price || ''), now: String(p.formatted_final_price || ''), img: offerImg(o.assets) };
  };
  function loadOffers() {
    if (offers && Date.now() - offersAt < OFFERS_MS) return Promise.resolve();
    offersBusy ??= fetch(OFFERS_URL, { credentials: 'omit' })
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((j) => {
        const seen = new Set();
        const list = (j?.response?.store_items || []).filter((o) => {
          const id = String(o?.appid);
          if (!/^\d+$/.test(id) || id === '0' || !(o.best_purchase_option?.discount_pct > 0) || seen.has(id)) return false;
          seen.add(id);
          return true;
        }).slice(0, 12).map(toOffer);
        if (!list.length) throw new Error('empty');
        offers = list;
        offersAt = Date.now();
        try { sessionStorage.setItem(OFFERS_KEY, JSON.stringify({ at: offersAt, list })); } catch {}
      })
      .catch((err) => { console.warn('[Lyra] offers', err); })
      .finally(() => { offersBusy = null; markFresh(); if (isOpen) drawOffers(); });
    return offersBusy;
  }
  // Games of the own wishlist that are on sale. Asks Steam only, and only when the wishlist is public there is an answer.
  const API = 'https://api.steampowered.com/';
  let wishes = [];
  let wishesAt = 0;
  let wishesBusy = null;
  const steamId = () => { try { return String(shared.App?.m_CurrentUser?.strSteamID || ''); } catch { return ''; } };
  async function wishIds() {
    const id = steamId();
    if (!/^7656\d{13}$/.test(id)) return [];
    const r = await fetch(`${API}IWishlistService/GetWishlist/v1/?steamid=${id}`, { credentials: 'omit' });
    if (!r.ok) throw new Error(String(r.status));
    const items = (await r.json())?.response?.items || [];
    return items.sort((a, b) => (a.priority || 1e9) - (b.priority || 1e9)).map((i) => Number(i.appid)).filter((n) => n > 0).slice(0, 400);
  }
  function loadWishes() {
    if (Date.now() - wishesAt < OFFERS_MS) return Promise.resolve();
    wishesBusy ??= (async () => {
      const ids = await wishIds();
      const found = [];
      for (let i = 0; i < ids.length; i += 50) {
        const ask = { ids: ids.slice(i, i + 50).map((appid) => ({ appid })), context: { language: LANG === 'de' ? 'german' : 'english', country_code: country, steam_realm: 1 }, data_request: { include_assets: true } };
        const r = await fetch(`${API}IStoreBrowseService/GetItems/v1/?input_json=${encodeURIComponent(JSON.stringify(ask))}`, { credentials: 'omit' });
        if (!r.ok) throw new Error(String(r.status));
        for (const o of (await r.json())?.response?.store_items || []) if (o?.best_purchase_option?.discount_pct > 0) found.push({ ...toOffer(o), wish: true });
      }
      wishes = found.sort((a, b) => b.off - a.off).slice(0, 12);
    })().catch((err) => { console.warn('[Lyra] wishlist', err); })
      .finally(() => { wishesAt = steamId() ? Date.now() : 0; wishesBusy = null; markFresh(); if (isOpen) drawOffers(); });
    return wishesBusy;
  }
  const allOffers = () => { const ids = new Set(wishes.map((o) => o.id)); return [...wishes, ...(offers || []).filter((o) => !ids.has(o.id))]; };
  const seenIds = () => { try { return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); } catch { return new Set(); } };
  function markFresh() {
    const seen = seenIds();
    const wish = wishes.some((o) => !seen.has(o.id));
    pillDot.hidden = isOpen || calm() || !allOffers().some((o) => !seen.has(o.id));
    pillDot.classList.toggle('is-wish', wish);
    label(pill, pillDot.hidden ? T.open : `${T.open} (${wish ? T.wishFresh : T.fresh})`);
  }
  function drawOffers() {
    strip.textContent = '';
    if (!offers && !wishes.length) {
      if (offersBusy) for (let i = 0; i < 4; i++) h('div', 'li-offer is-wait', strip);
      else h('p', 'li-note', strip, T.noOffers);
      return;
    }
    const seen = seenIds();
    for (const o of allOffers()) {
      const b = h('button', `li-offer${seen.has(o.id) ? '' : ' is-new'}`, strip);
      b.title = o.name;
      if (o.wish) { b.title = `${o.name} (${T.wish})`; h('i', 'li-wish', b).innerHTML = ICON.heart; }
      if (o.img) { const img = h('img', '', b); img.alt = ''; img.loading = 'lazy'; img.src = o.img; }
      h('span', 'li-oname', b, o.name);
      const row = h('span', 'li-price', b);
      h('em', '', row, `-${o.off}%`);
      if (o.was) h('s', '', row, o.was);
      h('b', '', row, o.now);
      b.addEventListener('click', () => {
        steamUrl(`steam://openurl/https://store.steampowered.com/app/${o.id}/`);
        close();
      });
    }
    if (isOpen) try { localStorage.setItem(SEEN_KEY, JSON.stringify(allOffers().map((o) => o.id))); } catch {}
  }
  all.addEventListener('click', () => { steamUrl('steam://openurl/https://store.steampowered.com/specials'); close(); });
  strip.addEventListener('wheel', (e) => { if (e.deltaY && !e.shiftKey) { strip.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });

  let disposed = false;

  // ---------- Place ----------
  const NORMAL = 86;
  const MINI = 66;
  const LOAD_MID = 118;
  const LOAD_WIDE = 194;
  const PLAY_SHORT = 146;
  const PLAY_LONG = 178;
  let isOpen = false;
  let spot = { x: 0, w: 0, top: 12, h: 32 };
  const off = () => root.getAttribute('data-lyra-isle') === 'off';
  const relayout = () => window.dispatchEvent(new Event('lyra-layout'));

  // Width it takes in this much free room; 0 = no place, hidden
  function fit(room) {
    if (off() || disposed) return 0;
    // With a download: percent and time left when there is plenty of room, then percent, then only the line under the clock
    if (now && (now.active || now.paused)) {
      if (room >= LOAD_WIDE + 110) return LOAD_WIDE;
      if (room >= LOAD_MID + 30) return LOAD_MID;
    }
    if (playing) {
      const w = pillPlay.textContent.length > 7 ? PLAY_LONG : PLAY_SHORT;
      if (room >= w + 20) return w;
    }
    return room >= NORMAL ? NORMAL : room >= MINI ? MINI : 0;
  }
  function place(x, w, t = 12, height = 32) {
    if (isOpen && !w) return;
    spot = { x, w, top: t, h: height };
    isle.hidden = !w;
    isle.dataset.play = w >= PLAY_SHORT && !(now && (now.active || now.paused)) ? 'on' : 'off';
    isle.dataset.load = w >= LOAD_WIDE ? 'wide' : w >= LOAD_MID ? 'mid' : 'line';
    apply();
  }
  function apply() {
    const W = window.innerWidth;
    const w = isOpen ? Math.min(700, W - 24) : spot.w;
    const x = isOpen ? Math.max(w / 2 + 12, Math.min(W - w / 2 - 12, spot.x)) : spot.x;
    const s = isle.style;
    s.left = `${Math.round(x - w / 2)}px`;
    s.top = `${isOpen ? Math.min(spot.top, 8) : spot.top}px`;
    s.width = `${Math.round(w)}px`;
    panel.style.width = `${Math.min(700, W - 24) - 2}px`;
    s.height = `${isOpen ? panelHeight() : spot.h}px`;
  }
  const panelHeight = () => Math.min(panel.scrollHeight + 2, window.innerHeight - 24);

  // The native web view: starts below the open island, back to full size when it closes
  let pushTimer = 0;
  function pushWeb(on) {
    clearTimeout(pushTimer);
    const undo = () => { root.classList.remove('lyra-isle-web'); for (const v of ['top', 'h', 'w']) root.style.removeProperty(`--lyra-web-${v}`); };
    if (!on) { pushTimer = setTimeout(undo, 240); return; }
    undo();
    const view = [...document.querySelectorAll('.BrowserWrapper')].find((n) => n.getClientRects().length && n.offsetHeight > 50);
    if (!view) return;
    const r = view.getBoundingClientRect();
    const push = Math.ceil(8 + panelHeight() + 8 - r.top);
    if (push <= 0) return;
    root.style.setProperty('--lyra-web-top', `${push}px`);
    root.style.setProperty('--lyra-web-h', `${Math.max(1, Math.floor(r.height - push))}px`);
    root.style.setProperty('--lyra-web-w', `${Math.round(r.width)}px`);
    root.classList.add('lyra-isle-web');
  }

  function drawCalm() {
    oHead.hidden = strip.hidden = calm();
    if (calm()) return;
    loadOffers();
    loadWishes();
    drawOffers();
  }
  function open() {
    if (isOpen || isle.hidden) return;
    isOpen = true;
    query.value = '';
    mode = 'games';
    tick();
    updateWeek(true);
    drawSide();
    drawLoad();
    drawFriends();
    drawGames();
    drawCalm();
    markFresh();
    pushWeb(true);
    isle.classList.add('is-open');
    pill.setAttribute('aria-expanded', 'true');
    apply();
    query.focus({ preventScroll: true });
  }
  function close(back) {
    if (!isOpen) return;
    isOpen = false;
    clearTimeout(rollTimer);
    isle.classList.remove('is-open');
    pill.setAttribute('aria-expanded', 'false');
    pushWeb(false);
    apply();
    if (back) pill.focus({ preventScroll: true });
    else if (isle.contains(document.activeElement)) document.activeElement.blur();
    relayout();
  }
  pill.addEventListener('click', open);

  const onDown = (e) => { if (isOpen && !isle.contains(e.target)) close(); };
  const onKey = (e) => { if (isOpen && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); } };
  const onAway = () => close();
  const onSize = () => close();
  document.addEventListener('pointerdown', onDown, true);
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('blur', onAway);
  window.addEventListener('resize', onSize);

  // ---------- Start ----------
  let unlisten = null;
  let routeTimer = 0;
  let offerTimer = 0;
  let loadTimer = 0;
  function onRoute() {
    close();
    relayout();
    clearTimeout(routeTimer);
    routeTimer = setTimeout(relayout, 180); // the page is in the window by now
  }
  function watchRoute(tries) {
    if (disposed) return;
    const hist = history();
    if (typeof hist?.listen === 'function') { unlisten = hist.listen(onRoute); onRoute(); return; }
    if (tries < 40) routeTimer = setTimeout(() => watchRoute(tries + 1), 500);
  }
  const attr = new MutationObserver(() => {
    if (off()) { close(); isle.hidden = true; }
    if (isOpen) { drawSide(); drawFriends(); drawCalm(); apply(); pushWeb(true); }
    markFresh();
    drawLoad();
    relayout();
  });

  function start() {
    if (disposed) return;
    document.body.appendChild(isle);
    tick();
    drawSide();
    window.__LYRA_ISLAND__ = {
      fit, place, close, MINI,
      kit: {
        T, allGames, pickGames, isInstalled, runningId, covers, startGame, openPage, steamUrl, onlineFriends, appOf, readLoad, span, countdowns, daysTo,
        openLibrary: () => { const hist = history(); if (typeof hist?.push === 'function') hist.push('/library/home'); else steamUrl('steam://open/games'); },
        canRoll: () => !off() && !isle.hidden,
        dice: () => { open(); if (isOpen) roll(); },
      },
    };
    attr.observe(root, { attributes: true, attributeFilter: ['data-lyra-isle', 'data-lyra-mind', 'data-lyra-calm'] });
    relayout();
    watchRoute(0);
    drawLoad();
    loadTimer = setInterval(() => { if (!document.hidden) drawLoad(); else drawPlay(); if (!off()) updateWeek(); }, 1000);
    // Offers after the start rush; then kept fresh for the dot
    offerTimer = setTimeout(function again() {
      if (!off() && !calm() && !document.hidden) { loadOffers().then(markFresh); loadWishes(); }
      offerTimer = setTimeout(again, OFFERS_MS);
    }, 9000);
  }

  window.__LYRA_ISLAND_CLEANUP__ = () => {
    close();
    disposed = true;
    clearInterval(loadTimer);
    for (const id of [clockTimer, routeTimer, offerTimer, pushTimer]) clearTimeout(id);
    attr.disconnect();
    try { unlisten?.(); } catch {}
    document.removeEventListener('pointerdown', onDown, true);
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('blur', onAway);
    window.removeEventListener('resize', onSize);
    document.removeEventListener('DOMContentLoaded', start);
    root.classList.remove('lyra-isle-web');
    isle.remove();
    delete window.__LYRA_ISLAND__;
    relayout();
  };

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });
})();