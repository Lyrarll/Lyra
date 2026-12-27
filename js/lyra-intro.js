/* ==========================================================================
   Lyra Strings (js/lyra-intro.js + css/lyra-intro.css), main window only.
   - Plays once when the window is created; never on a live theme switch, nor on a hidden (tray) start unless "Clean start" is on (settings.curtain):
     then the window stays hidden until the theme is in, and this file shows it.
   - Opens as soon as the first page is ready (MIN_MS to MAX_MS), and never before the theme's style sheets are in. A click or a key skips it.
   - Lyra Studio: on/off (settings.intro) and a preview through window.__PB_INTRO__.play(doc).
   - After an update it opens Lyra Studio on "What's new" once.
   ========================================================================== */
(() => {
  'use strict';
  const root = document.documentElement;
  if (window.__PB_INTRO__) return;

  const BOOT_WINDOW_MS = 20000; // older than this: the theme was enabled or reloaded in an open window
  const MIN_MS = 3500;
  const MAX_MS = 5500;
  const SLOW_MS = 12000; // slow start: longest wait for the theme's own style sheets
  const OUT_MS = 900;
  const SHOWN_MS = 5000; // hidden for longer than this after the window was made: a start in the tray
  const PAGE_MS = 500; // into the exit, once the gap is already wide
  const SEEN_KEY = 'lyra-seen-version';

  const shared = (() => { try { return window.opener || window; } catch { return window; } })();
  const DE = /^(?:de|german)/i.test(String(shared.LocalizationManager?.m_strLanguage || navigator.language || ''));

  const settings = () => { try { return JSON.parse(localStorage.getItem('lyra-settings-v1') || '{}') || {}; } catch { return {}; } };
  const version = () => { try { return String(shared.PLUGIN_LIST?.core?.activeTheme?.data?.version || ''); } catch { return ''; } };
  // Display name only, never the account name
  const persona = () => {
    try {
      const self = shared.g_FriendsUIApp?.FriendStore?.self;
      return String(self?.persona?.m_strPlayerName || '');
    } catch { return ''; }
  };

  // Avatar address as Steam builds it; empty until the profile is in, or with no avatar set
  const avatar = () => {
    try {
      const p = shared.g_FriendsUIApp?.FriendStore?.self?.persona;
      return p?.BHasAvatarSet?.() ? String(p.avatar_url_full || '') : '';
    } catch { return ''; }
  };

  // Greeting, one line under it and the light in the sky (css: data-when), by local time. German when Steam is, else English.
  const WORDS = DE ? {
    morning: ['Guten Morgen', 'Der erste Ton des Tages gehört dir.', 'Erst Kaffee, dann spielen.', 'Neuer Tag, neues Spiel.', 'Heute wird gut, ich hab’s im Gefühl.', 'Ganz in Ruhe, die Welt wartet.', 'Eine Runde vor allem anderen?', 'Schön, den Tag mit dir zu beginnen.'],
    noon: ['Guten Appetit', 'Kurze Pause, kurze Runde.', 'Erst essen, dann der Endboss.', 'Halbzeit, und du machst das gut.', 'Spielstand sichern, Mittag machen.', 'Trink auch mal einen Schluck Wasser.', 'Akku laden, deinen auch.'],
    afternoon: ['Schönen Nachmittag', 'Wo waren wir stehen geblieben?', 'Dein Platz ist noch warm.', 'Eine Pause ist nie verlorene Zeit.', 'Kleine Pause, großes Abenteuer.', 'Mach’s dir bequem.', 'Nebenquest: entspannen.'],
    evening: ['Guten Abend', 'Der Abend gehört dir.', 'Licht aus, Spiel an.', 'Was spielen wir heute?', 'Die Sterne sind gestimmt.', 'Für heute hast du genug getan.', 'Kopfhörer auf und los.', 'Morgen ist morgen. Jetzt wird gespielt.'],
    night: ['Späte Stunde', 'Nur du, die Sterne und ein gutes Spiel.', 'Wega leuchtet dir den Weg.', 'Noch eine Runde, dann ins Bett.', 'Leise, die anderen schlafen schon.', 'Die besten Geschichten passieren nachts.', 'Nur noch ein Level. Ich glaub’s dir.'],
    any: ['Schön, dass du da bist.', 'Alles gestimmt, du hast noch gefehlt.', 'Such dir was aus, den Rest mach ich.', 'Heute gewinnen wir. Oder lachen, zählt auch.', 'Etwas Neues oder ein alter Liebling?', 'Kein Timer, keine Eile.', 'Die Saiten klingen, sobald du da bist.', 'Dein Lieblingsplatz, hoffe ich.', 'Wenn du verlierst, sag ich’s keinem.'],
    week: {
      0: ['Sonntag: Eile verboten.', 'Sofa, Spiel, Sonntag. Perfekt.'],
      1: ['Montag geschafft. Erfahrung erhalten.', 'Neue Woche, neues Level.'],
      2: ['Dienstag, und schon besser als gestern.'],
      3: ['Bergfest! Ab hier geht’s bergab.'],
      4: ['Donnerstag: Das Wochenende ist in Sicht.'],
      5: ['Endlich Freitag!', 'Freitag: Mission erfüllt.'],
      6: ['Samstag! Alle Zeit der Welt.', 'Kein Wecker, nur Spiele.'],
    },
  } : {
    morning: ['Good morning', 'The first note of the day is yours.', 'Coffee first, then we play.', 'New day, new game.', 'Take it easy, the world can wait.', 'One game before everything else?'],
    noon: ['Enjoy your lunch', 'Short break, short game.', 'Lunch first, bosses later.', 'Halfway there, and doing great.', 'Recharge, you too.'],
    afternoon: ['Good afternoon', 'Where were we?', 'Your seat is still warm.', 'A break is never wasted time.', 'Small break, big adventure.', 'Side quest: relax.'],
    evening: ['Good evening', 'The evening is yours.', 'Lights down, game on.', 'What are we playing tonight?', 'The stars are in tune.', 'Headphones on, off we go.'],
    night: ['Late night', 'Just you, the stars and a good game.', 'Vega is lighting your way.', 'One more game, then bed.', 'The best stories happen at night.', 'Just one level. I believe you.'],
    any: ['Glad you’re here.', 'All tuned, only you were missing.', 'Pick a game, I’ll do the rest.', 'Something new or an old favourite?', 'No rush, no timer.', 'The strings ring when you return.', 'If you lose, I won’t tell anyone.'],
    week: {
      0: ['Sunday: no rushing allowed.'], 1: ['New week, new level.'], 2: ['Tuesday, and already better than yesterday.'], 3: ['Midweek already, nicely done.'],
      4: ['Thursday: the weekend is in sight.'], 5: ['It’s Friday!', 'Friday: mission accomplished.'], 6: ['Saturday! All the time you want.'],
    },
  };
  // Month-day, or days from Easter ("e0")
  const DAYS = DE ? {
    '1-1': ['Frohes neues Jahr', 'Das erste Spiel des Jahres: gut wählen.', 'Seite eins von dreihundertfünfundsechzig.'],
    '2-14': ['Alles Liebe zum Valentinstag', 'Player 2 oder nicht, du bist wertvoll.', 'Pralinen und eine Runde?'],
    '4-1': ['Schönen ersten April', 'Half-Life 3 ist da. Vielleicht.', 'Deine Spielstände sind noch da, versprochen.'],
    'e0': ['Frohe Ostern', 'Heute ist jedes Ei ein Easter Egg.', 'Schokolade und eine Runde?'],
    'e1': ['Schönen Ostermontag', 'Noch ein Tag zum Ausruhen.', 'Es ist noch Schokolade da, oder?'],
    '5-1': ['Schönen ersten Mai', 'Einzige Arbeit heute: Spaß haben.'],
    '5-4': ['Möge die Macht mit dir sein', 'Spielen du heute musst.'],
    '9-12': ['Alles Gute, Steam', 'Leert seit 2003 unsere Geldbeutel.'],
    '10-3': ['Schönen Feiertag', 'Heute ist frei. Gut so.'],
    '10-31': ['Happy Halloween', 'Süßes, Saures oder Endboss?', 'Das Geräusch war das Spiel. Wahrscheinlich.'],
    '12-6': ['Schönen Nikolaustag', 'Im Stiefel steckt eine Runde Spielzeit.', 'Hoffentlich war der Stiefel voll.'],
    '12-24': ['Frohe Weihnachten', 'Eine Runde bis zur Bescherung.', 'Heute leuchtet alles etwas heller.'],
    '12-25': ['Frohe Weihnachten', 'Das schönste Geschenk: Du bist da.', 'Plätzchen, Decke, Spiele.'],
    '12-26': ['Schönen zweiten Feiertag', 'Reste, Sofa, Spiele: perfekter Plan.', 'Probieren wir die Geschenke aus?'],
    '12-31': ['Guten Rutsch', 'Das letzte Spiel des Jahres, mach’s schön.', 'Bereit für den Countdown?'],
  } : {
    '1-1': ['Happy New Year', 'First game of the year: choose well.'],
    '2-14': ['Happy Valentine’s Day', 'Player 2 or not, you are loved.'],
    '4-1': ['Happy April Fools’ Day', 'Half-Life 3 is out. Maybe.'],
    'e0': ['Happy Easter', 'Every egg is an easter egg today.'],
    '5-1': ['Happy May Day', 'Today’s only job: have fun.'],
    '5-4': ['May the Force be with you', 'Play today, you must.'],
    '9-12': ['Happy birthday, Steam', 'Emptying our wallets since 2003.'],
    '10-31': ['Happy Halloween', 'Trick, treat or final boss?'],
    '12-24': ['Merry Christmas Eve', 'Everything shines a little more tonight.'],
    '12-25': ['Merry Christmas', 'The best gift is having you here.'],
    '12-26': ['Happy Boxing Day', 'Shall we try the presents?'],
    '12-31': ['Happy New Year’s Eve', 'Ready for the countdown?'],
  };
  // Days from Easter Sunday (Gregorian computus); UTC, so daylight saving never shifts it
  function fromEaster(date) {
    const y = date.getFullYear();
    const a = y % 19, b = Math.floor(y / 100), c = y % 100;
    const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
    const n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
    return Math.round((Date.UTC(y, date.getMonth(), date.getDate()) - Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1)) / 864e5);
  }
  // A random line not shown lately; the holiday's own lines come first
  const LINES_KEY = 'lyra-intro-lines';
  function pick(...pools) {
    let seen = [];
    try { seen = [].concat(JSON.parse(localStorage.getItem(LINES_KEY)) || []); } catch {}
    const fresh = pools.map((p) => p.filter((x) => !seen.includes(x))).find((p) => p.length) || pools[pools.length - 1];
    const line = fresh[Math.floor(Math.random() * fresh.length)];
    try { localStorage.setItem(LINES_KEY, JSON.stringify([...seen.filter((x) => x !== line), line].slice(-40))); } catch {}
    return line;
  }
  // Holidays with their own sky (css: .pb-sky-*)
  const SKIES = { '12-24': 'snow', '12-25': 'snow', '12-26': 'snow', '12-31': 'fireworks', '1-1': 'fireworks', '10-31': 'bats' };
  function moment(date = new Date()) {
    const h = date.getHours();
    const when = h < 5 || h >= 23 ? 'night' : h < 12 ? 'morning' : h < 14 ? 'noon' : h < 18 ? 'afternoon' : 'evening';
    const [word, ...lines] = WORDS[when];
    const day = `${date.getMonth() + 1}-${date.getDate()}`;
    const [feast, ...own] = DAYS[`e${fromEaster(date)}`] || DAYS[day] || [];
    return { when, sky: SKIES[day] || '', word: feast || word, line: pick(own, [...lines, ...WORDS.any, ...(WORDS.week[date.getDay()] || [])]) };
  }

  const div = (doc, cls, parent) => {
    const n = doc.createElement('div');
    n.className = cls;
    parent.appendChild(n);
    return n;
  };

  let active = null;

  // Small surprises in the sky: about one start in two has none, a holiday sky takes their place
  const EGGS = [['star', 0.28], ['notes', 0.14], ['aurora', 0.1]];
  function roll() {
    let r = Math.random();
    for (const [name, chance] of EGGS) if ((r -= chance) < 0) return name;
    return '';
  }
  const svg = (box, body, extra = '') => `<svg viewBox="0 0 ${box}" fill="none" aria-hidden="true"${extra}>${body}</svg>`;
  // The real constellation (Vega, epsilon, zeta, delta, gamma, beta), east to the left as seen from the ground
  const STARS = [[250, 60, 9], [211, 35, 3.4], [206, 93, 3.8], [156, 112, 4.2], [128, 229, 5.4], [178, 209, 5.4]];
  const LINKS = [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 5], [5, 2]];
  const ART = {
    lyra: svg('360 270',
      LINKS.map(([a, b], i) => `<path pathLength="1" style="--i:${i}" d="M${STARS[a][0]} ${STARS[a][1]}L${STARS[b][0]} ${STARS[b][1]}"/>`).join('') +
      STARS.map(([x, y, r], i) => `<circle style="--i:${i}" cx="${x}" cy="${y}" r="${r}"/>`).join('')),
    // The avatar (or the logo's own strings) sits between the arms: circle at 120,178, radius 60
    lyre: svg('240 290',
      '<defs><linearGradient id="ly-arm" x1="60" y1="20" x2="180" y2="280" gradientUnits="userSpaceOnUse"><stop stop-color="#fff"/><stop offset=".5" style="stop-color:var(--aura-accent,#8fd0ff)"/><stop offset="1" style="stop-color:var(--aura-play-bg,#1f6ae0)"/></linearGradient></defs>' +
      '<g class="ly-frame" stroke="url(#ly-arm)" stroke-linecap="round">' +
      '<path pathLength="1" d="M120 268C62 268 30 224 36 172 41 132 72 108 60 62 55 44 38 40 28 53"/>' +
      '<path pathLength="1" d="M120 268C178 268 210 224 204 172 199 132 168 108 180 62 185 44 202 40 212 53"/>' +
      '<path class="ly-yoke" pathLength="1" d="M59 84Q120 74 181 84"/></g>' +
      `<g class="ly-short">${[84, 102, 120, 138, 156].map((x, i) => `<path style="--i:${i}" d="M${x} ${80 - (i === 2 ? 1 : 0)}V${[226, 236, 240, 236, 226][i]}"/>`).join('')}</g>`),
    star: svg('100 100', '<path d="M50 0C52.5 38 62 47.5 100 50 62 52.5 52.5 62 50 100 47.5 62 38 52.5 0 50 38 47.5 47.5 38 50 0Z" fill="#fff"/>'),
    string: svg('100 1000', '<path vector-effect="non-scaling-stroke" d="M50 0Q50 500 50 1000"/>', ' preserveAspectRatio="none"'),
    note: svg('24 24', '<path d="M9 18V5l11-2v12.5" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="6.4" cy="18" rx="3" ry="2.4" fill="currentColor"/><ellipse cx="17.4" cy="15.6" rx="3" ry="2.4" fill="currentColor"/>'),
    bat: svg('64 28', '<path d="M32 9 29 4 28 9Q18 2 2 6 10 10 11 18 17 13 22 19 27 17 32 26 37 17 42 19 47 13 53 18 54 10 62 6 46 2 36 9L35 4Z"/>'),
    burst: svg('100 100', Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2, r = i % 2 ? 46 : 36, p = (k) => `${(50 + Math.cos(a) * k).toFixed(1)} ${(50 + Math.sin(a) * k).toFixed(1)}`;
      return `<path d="M${p(r * 0.5)}L${p(r)}"/>`;
    }).join('')),
  };
  function decorate(doc, el, orb, sky, egg) {
    if (doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const put = (cls, art = '') => {
      const d = doc.createElement('div');
      d.className = cls;
      d.innerHTML = art;
      el.insertBefore(d, orb);
      return d;
    };
    if (sky === 'snow') { put('pb-sky-snow is-far'); put('pb-sky-snow'); }
    if (sky === 'fireworks') for (let i = 0; i < 5; i++) put('pb-sky-burst', ART.burst);
    if (sky === 'bats') { el.classList.add('is-spooky'); for (let i = 0; i < 4; i++) put('pb-sky-bat', ART.bat); }
    if (sky || !egg) return;
    if (egg === 'notes') {
      for (let i = 0; i < 6; i++) {
        const d = put('pb-egg-note', ART.note);
        d.style.setProperty('--i', i);
        d.style.left = `${[24, 70, 31, 64, 19, 76][i]}%`;
      }
      return;
    }
    // Left or right of the lyre, never behind the words
    const right = Math.random() < 0.5;
    const d = put(`pb-egg-${egg}${right ? ' is-right' : ''}`);
    d.style.setProperty('--pb-x', `${Math.round(6 + Math.random() * 14)}%`);
    d.style.setProperty('--pb-y', `${Math.round(9 + Math.random() * 16)}%`);
  }

  // ready(): may the strings part? onOpen(): the gap is wide enough for Steam's own page view
  function play(doc, { ready = () => true, hold = () => false, onStart, onOpen, onEnd, date, egg = roll() } = {}) {
    active?.end();
    const win = doc.defaultView;
    const el = doc.createElement('div');
    el.className = 'pb-intro';
    el.setAttribute('aria-hidden', 'true');
    const now = moment(date);
    const hello = () => (persona() ? `${now.word}, ${persona()}` : now.word);
    el.dataset.when = now.when;
    div(doc, 'pb-intro-horizon', el);
    // Fixed scatter (golden ratio), the same sky at every start
    const sky = div(doc, 'pb-intro-stars', el);
    sky.innerHTML = Array.from({ length: 90 }, (_, i) => {
      const x = (i * 61.803) % 100, y = (i * i * 7.31 + i * 23.7) % 100, r = i % 9 === 0 ? 2.4 : i % 3 === 0 ? 1.6 : 1;
      return `<i style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;width:${r}px;height:${r}px;--i:${i % 7}"></i>`;
    }).join('');
    div(doc, 'ly-constellation', el).innerHTML = ART.lyra;
    // Eight long strings, plucked from the middle outwards; at the end they part like a curtain
    const strings = div(doc, 'ly-strings', el);
    [4, 13, 22, 31, 69, 78, 87, 96].forEach((x, i) => {
      const s = div(doc, `ly-string ${i < 4 ? 'is-left' : 'is-right'}`, strings);
      s.style.left = `${x}%`;
      s.style.setProperty('--i', i < 4 ? 3 - i : i - 4);
      s.innerHTML = ART.string;
    });
    const orb = div(doc, 'pb-intro-orb', el);
    div(doc, 'ly-glow', orb);
    for (let i = 0; i < 3; i++) div(doc, 'ly-wave', orb).style.setProperty('--i', i);
    div(doc, 'ly-lyre', orb).innerHTML = ART.lyre;
    div(doc, 'ly-vega', orb).innerHTML = ART.star;
    const mark = div(doc, 'pb-intro-mark', orb);
    // The user's avatar takes the place of the logo once it has loaded; the logo stays if it cannot
    let face = '';
    const showFace = () => {
      const url = avatar();
      if (!url || url === face) return;
      face = url;
      const img = doc.createElement('img');
      img.alt = '';
      img.onload = () => {
        if (url !== face) return;
        mark.querySelector('img')?.remove();
        mark.appendChild(img);
        mark.classList.add('has-face');
      };
      img.src = url;
    };
    showFace();
    decorate(doc, el, orb, now.sky, egg);
    const text = div(doc, 'pb-intro-text', el);
    const greet = div(doc, 'pb-intro-hello', text);
    div(doc, 'pb-intro-line', text).textContent = now.line;
    const ver = div(doc, 'pb-intro-ver', el);
    greet.textContent = hello();
    ver.textContent = `Lyra ${version()}`.trim();
    doc.documentElement.appendChild(el);

    let t0 = win.performance.now();
    const timers = new Set();
    const later = (fn, ms) => { const id = win.setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
    let leaving = false;
    let named = Boolean(persona());
    let opened = false;
    const open = () => { if (!opened) { opened = true; onOpen?.(); } };

    function end() {
      if (active !== me) return;
      active = null;
      for (const id of timers) win.clearTimeout(id);
      win.removeEventListener('keydown', skip, true);
      el.remove();
      open();
      onEnd?.();
    }
    function leave() {
      if (leaving) return;
      leaving = true;
      const plain = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.classList.add('is-out');
      if (plain) el.classList.add('is-plain');
      later(open, plain ? 0 : PAGE_MS);
      later(end, plain ? 260 : OUT_MS);
    }
    function skip(e) {
      if (leaving || (e.type === 'keydown' && e.repeat)) return;
      e.preventDefault();
      e.stopPropagation();
      leave();
    }
    // Bounded wait: MAX_MS at most
    function check() {
      const age = win.performance.now() - t0;
      if (!hold() && (age >= MAX_MS || (age >= MIN_MS && ready()))) return leave();
      if (!named && persona()) { named = true; greet.textContent = hello(); }
      showFace();
      later(check, 90);
    }
    const me = { end };
    active = me;
    el.addEventListener('pointerdown', skip);
    // On window: runs before Lyra Studio's own Esc handler
    win.addEventListener('keydown', skip, true);
    // Two frames in a row: the boot work is out of the way. The timer covers a window that draws none.
    let started = false;
    const start = () => {
      if (started || active !== me) return;
      started = true;
      t0 = win.performance.now();
      el.classList.add('is-on');
      onStart?.();
      check();
    };
    win.requestAnimationFrame(() => win.requestAnimationFrame(start));
    later(start, 900);
  }

  // Web start page: Steam says when it has loaded. Library Home: our dashboard is in place.
  function firstPageReady() {
    try {
      const m = shared.MainWindowBrowserManager;
      const path = String(m?.m_lastLocation?.pathname || '');
      if (/^\/browser/.test(path)) return !m.m_bLoading;
      if (/^\/library\/home/.test(path)) return settings().home === 'steam' || Boolean(document.querySelector('.pb-home'));
    } catch {}
    return true;
  }

  function whatsNew() {
    const now = version();
    if (!now) return;
    try {
      if (localStorage.getItem(SEEN_KEY) === now) return;
      localStorage.setItem(SEEN_KEY, now);
    } catch { return; } // storage refused: never nag at every start
    window.__AURA_STUDIO__?.open?.(document, 'news');
  }

  // The own welcome sound, once per start. aura-studio.js holds it and can arrive after this file.
  function welcomeSound(tries = 0) {
    if (!settings().sound) return;
    const studio = window.__AURA_STUDIO__;
    if (!studio?.playSound) { if (tries < 50) setTimeout(() => welcomeSound(tries + 1), 100); return; }
    studio.playSound().catch((err) => {
      if (err?.name !== 'NotAllowedError') { console.warn('[Lyra] sound', err); return; }
      // Sound before the first click refused: play it on that click, if it comes soon
      const go = () => { studio.playSound().catch(() => {}); };
      window.addEventListener('pointerdown', go, { once: true, capture: true });
      setTimeout(() => window.removeEventListener('pointerdown', go, true), 15000);
    });
  }

  window.__PB_INTRO__ = { play };

  if (performance.now() > BOOT_WINDOW_MS) {
    root.setAttribute('data-pb-intro', 'done');
    return;
  }
  function launch() {
  const curtain = document.hidden && settings().curtain === true;
  const show = () => {
    if (!curtain || !document.hidden) return;
    try { window.SteamClient['Window']['ShowWindow'](); window.SteamClient['Window']['BringToFront'](); } catch {}
  };
  const plain = settings().intro === 'off';
  console.info('[Lyra] intro', plain ? 'off' : document.hidden && !curtain ? 'skipped, window hidden' : 'plays', Math.round(performance.now()));
  if ((document.hidden && !curtain) || (plain && !curtain)) {
    root.setAttribute('data-pb-intro', 'done');
    if (!document.hidden) { welcomeSound(); setTimeout(whatsNew, 2500); }
    return;
  }
  const waitFrom = performance.now();
  const waited = () => performance.now() - waitFrom >= SLOW_MS;
  // Every style sheet of this theme has arrived (a failed one keeps sheet null: waited() bounds it)
  const styled = () => {
    const links = [...document.querySelectorAll('link[rel~="stylesheet"]')];
    const own = links.find((l) => l.href.includes('/css/lyra-intro.css'));
    const base = own ? own.href.split('/css/lyra-intro.css')[0] : '';
    return !base || waited() || links.every((l) => l.sheet || !l.href.startsWith(base));
  };
  const boot = () => play(document, {
    ready: firstPageReady,
    hold: () => !styled(),
    onStart: () => welcomeSound(),
    onOpen: () => root.setAttribute('data-pb-intro', 'done'),
    onEnd: () => setTimeout(whatsNew, 700),
  });
  // This file can beat its own style sheet: until that one is in, the lyre would draw unstyled
  const covered = () => getComputedStyle(root).getPropertyValue('--pb-intro-css').trim() === '1';
  (function begin() {
    if (plain ? !styled() : !covered()) {
      if (waited()) { root.setAttribute('data-pb-intro', 'done'); show(); }
      else setTimeout(begin, 30);
      return;
    }
    if (plain) {
      root.setAttribute('data-pb-intro', 'done');
      show();
      welcomeSound();
      setTimeout(whatsNew, 2500);
      return;
    }
    root.setAttribute('data-pb-intro', 'hold');
    // "hold" keeps the Store view one line high: whatever goes wrong, it must be let go
    const release = () => {
      if (root.getAttribute('data-pb-intro') !== 'hold') return;
      try { active?.end(); } catch {}
      document.querySelector('.pb-intro')?.remove();
      root.setAttribute('data-pb-intro', 'done');
    };
    setTimeout(release, 20000);
    try { boot(); } catch { release(); }
    show();
  })();
  }

  // Steam creates its window hidden and shows it a moment later; only one that stays hidden is a start in the tray
  if (!document.hidden || settings().curtain === true) { launch(); return; }
  let launched = false;
  const go = () => {
    if (launched) return;
    launched = true;
    document.removeEventListener('visibilitychange', onShown);
    clearTimeout(giveUp);
    launch();
  };
  const onShown = () => { if (!document.hidden) go(); };
  const giveUp = setTimeout(go, SHOWN_MS);
  document.addEventListener('visibilitychange', onShown);
})();
