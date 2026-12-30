/* ==========================================================================
   [Aura Expressive] Settings Runtime & Lazy Studio Launcher (js/aura-studio.js)
   - Runs in Steam client windows (including https://steamloopback.host)
   - Boot cost < 0.2ms: reads localStorage['lyra-settings-v1'] once and injects
     a single <style id="aura-prefs"> + data-aura-* attributes on <html>
   - Syncs live across Main Window, Friends, Lyra Studio Popup & Dialogs
   - Opens Lyra Studio from:
       1. Dedicated 32px header button (#aura-studio-hb injected by aura-shell.js)
       2. Ctrl+Shift+A shortcut in Main Window
       3. "Personalizza Aura" button in Millennium > Temi & Quick-Access Sidebar
   ========================================================================== */
(() => {
  'use strict';
  if (/^https?:$/.test(location.protocol) && location.hostname !== 'steamloopback.host') return;

  try { window.__AURA_STUDIO_CLEANUP__?.(); } catch {}

  const STORAGE_KEY = 'lyra-settings-v1';
  const STYLE_ID = 'aura-prefs';
  const root = document.documentElement;

  const LANG = (() => {
    let raw = '';
    try {
      const sh = (() => { try { return window.opener || null; } catch { return null; } })();
      raw =
        window.LocalizationManager?.m_strLanguage ||
        sh?.LocalizationManager?.m_strLanguage ||
        new URLSearchParams(location.search).get('LANGUAGE') ||
        root.lang ||
        navigator.language ||
        '';
    } catch {}
    return /^(?:de|german)/i.test(String(raw)) ? 'de' : 'en';
  })();
  const I18N = Object.freeze({
    en: Object.freeze({
      custom: 'Custom',
      disallowed: 'Value not allowed',
      apiMissing: 'Millennium API unavailable',
      notActive: 'Lyra is not the active theme',
      saveError: 'Save error',
      error: 'Error',
      customizeBtn: 'Customize Lyra',
      openStudioBtn: 'Open Lyra Studio',
      updTitle: (v) => `Lyra ${v} is out`,
      updBody: 'Open Lyra Studio, then “What’s new”.',
    updHave: (h) => `You have ${h}. Your settings stay.`,
    updHint: 'Then double-click “Lyra-Updater” in the folder.',
    updGo: 'Update',
    updFolder: 'Open updater',
    updWeb: 'Open GitHub',
    updNews: 'What’s new',
    updClose: 'Close',
    updBusy: 'Installing …',
    updDone: 'Installed. Restart Steam to see it.',
    updBoot: 'Restart Steam',
    updFail: 'That did not work. Try it in Lyra Studio under “What’s new”.',
      sidebarHint: 'Live palette, surface, header and Library layout. Options below control Store and Community.',
    }),
    de: Object.freeze({
      custom: 'Eigene',
      disallowed: 'Dieser Wert ist nicht erlaubt',
      apiMissing: 'Millennium ist nicht erreichbar',
      notActive: 'Lyra ist nicht das aktive Theme',
      saveError: 'Speichern hat nicht geklappt',
      error: 'Fehler',
      customizeBtn: 'Lyra anpassen',
      openStudioBtn: 'Lyra Studio öffnen',
      updTitle: (v) => `Lyra ${v} ist da`,
      updBody: 'Öffne Lyra Studio und dann „Neuigkeiten“.',
    updHave: (h) => `Du hast ${h}. Deine Einstellungen bleiben.`,
    updHint: 'Danach im Ordner doppelt auf „Lyra-Updater“ klicken.',
    updGo: 'Aktualisieren',
    updFolder: 'Updater öffnen',
    updWeb: 'GitHub öffnen',
    updNews: 'Was ist neu',
    updClose: 'Schließen',
    updBusy: 'Wird installiert …',
    updDone: 'Installiert. Starte Steam neu, dann ist alles da.',
    updBoot: 'Steam neu starten',
    updFail: 'Das hat nicht geklappt. Versuch es im Lyra Studio unter „Neuigkeiten“.',
      sidebarHint: 'Farben, Grundton, Leiste und Bibliothek, sofort sichtbar. Die Optionen darunter gelten für Shop und Community.',
    }),
  });
  const t = (k) => I18N[LANG][k] ?? I18N.en[k] ?? k;

  const SELF_SRC =
    document.currentScript?.src ||
    [...document.scripts].find((s) => /\/js\/aura-studio\.js(?:[?#]|$)/.test(s.src))?.src ||
    '';

  const THEME_FOLDER =
    (() => {
      const m = /\/themes\/([^/?#]+)\/js\//i.exec(SELF_SRC);
      return m ? decodeURIComponent(m[1]) : 'Lyra';
    })();

  const PRESETS = {
    vega: {
      name: 'Vega Blue',
      mood: 'obsidian',
      accent: '#8fd0ff',
      onAccent: '#06233f',
      container: '#143a63',
      onContainer: '#e3f3ff',
      play: '#1f6ae0',
      playText: '#ffffff',
    },
    violet: {
      name: 'Hyper Violet',
      mood: 'obsidian',
      accent: '#c084fc',
      onAccent: '#2a0a4f',
      container: '#3b1e6d',
      onContainer: '#f3e8ff',
      play: '#9333ea',
      playText: '#ffffff',
    },
    cyan: {
      name: 'Electric Cyan',
      mood: 'cool',
      accent: '#38bdf8',
      onAccent: '#06263d',
      container: '#0f3954',
      onContainer: '#e0f2fe',
      play: '#0ea5e9',
      playText: '#06263d',
    },
    emerald: {
      name: 'Emerald Pulse',
      mood: 'cool',
      accent: '#34d399',
      onAccent: '#03291b',
      container: '#0d4232',
      onContainer: '#d1fae5',
      play: '#10b981',
      playText: '#032016',
    },
    rose: {
      name: 'Rose Neon',
      mood: 'warm',
      accent: '#fb7185',
      onAccent: '#3d0814',
      container: '#5c1729',
      onContainer: '#ffe4e6',
      play: '#e11d48',
      playText: '#ffffff',
    },
    amber: {
      name: 'Amber Gold',
      mood: 'warm',
      accent: '#fbbf24',
      onAccent: '#331c02',
      container: '#54340a',
      onContainer: '#fef3c7',
      play: '#f59e0b',
      playText: '#1c0f02',
    },
    titanium: {
      name: 'Titanium Mono',
      mood: 'obsidian',
      accent: '#d5dce8',
      onAccent: '#161b26',
      container: '#3a4456',
      onContainer: '#f1f5f9',
      play: '#c3ccdb',
      playText: '#131823',
    },
    lime: {
      name: 'Acid Lime',
      mood: 'cool',
      accent: '#bef264',
      onAccent: '#1c2b04',
      container: '#34480f',
      onContainer: '#f0fccf',
      play: '#a3e635',
      playText: '#17240a',
    },
    ember: {
      name: 'Copper Ember',
      mood: 'warm',
      accent: '#ff9650',
      onAccent: '#381303',
      container: '#5e2609',
      onContainer: '#ffe6d5',
      play: '#f2600c',
      playText: '#1d0800',
    },
  };

  const BG_COUNT = 12; // most own backgrounds kept
  const DEFAULTS = Object.freeze({
    v: 1,
    palette: 'vega',
    customHex: '#8fd0ff',
    surface: 'obsidian', // 'obsidian' | 'oled' | 'twilight'
    veil: 'balanced', // 'light' | 'balanced' | 'dark' (Shift+Tab overlay canvas opacity)
    ovDock: 'left', // 'left' | 'right' | 'top' (Shift+Tab overlay command deck side)
    header: 'normal', // 'normal' | 'icons'
    urlbar: 'on', // 'on' | 'off' (title-bar URL pill)
    nav: 'left', // 'left' | 'center' (title-bar pill nav position)
    bar: 'top', // 'top' | 'left' (header on top, or a side bar of icons: js/lyra-rail.js)
    dynamic: false,
    list: 'left', // 'left' | 'right'
    gameList: 'normal', // 'normal' | 'compact' (Library sidebar row height, see js/lyra-gamelist.js)
    home: 'bento', // 'bento' | 'steam'
    whatsnew: 'hide', // 'hide' | 'show'
    ripple: true,
    intro: 'strings', // 'strings' | 'off' (startup animation, see js/lyra-intro.js)
    bg: '', // id of the background on screen ('' = none). The files themselves are in IndexedDB.
    bgList: Object.freeze([]), // ids of all own backgrounds, pictures and videos
    bgCrop: Object.freeze({}), // id: [x, y, zoom], the part of a background that shows; x and y from 0 to 1, zoom from 1 to 4
    bgGame: false, // on a game page the picture of that game is the background
    fx: 'off', // 'off' | 'season' | 'snow' | 'rain' | 'stars' | 'fireflies' | 'petals' | 'leaves' (js/lyra-fx.js)
    fxLevel: 50, // 5 to 100
    bgMix: 'off', // 'off' | 'start' (next one at every Steam start) | 'day' (spread over the day)
    bgView: 'full', // 'soft' | 'balanced' | 'strong' | 'full' (picture fills the whole window)
    bgBlur: false,
    bgColors: true, // accent colour from the picture; a colour picked by hand turns it off
    bgOwn: '', // 'palette|#hex' to go back to; set only while the picture's colour is in use
    sound: '', // id of the own welcome sound ('' = none). The file itself is in IndexedDB.
    soundName: '',
    soundVol: 'normal', // 'low' | 'normal' | 'high'
    soundStart: 0, // second of the song where it begins
    soundLen: 20, // seconds it plays
    island: true, // clock, games and offers in the title bar (js/lyra-island.js)
    calm: false, // quiet: no offers, news, friends and effects
    plan: Object.freeze([]), // [{ at: '20:00', look: name }]: saved looks that come on at that time
    playMind: 0, // minutes of play after which the island reminds; 0 = never
    launch: true, // cover animation when a game starts (js/lyra-moments.js)
    rest: 5, // minutes without mouse and keyboard until the rest screen (js/lyra-moments.js); 0 = never
    restMin: 5, // the time that comes back when the rest screen is turned on again
    quick: true, // quick search (js/lyra-quick.js)
    quickKey: 'Ctrl+K', // keys that open it
    motion: true, // small animations of the main window: island, dice, search, hover
    curtain: false, // Steam started with -silent: show the window once the theme is in (js/lyra-intro.js)
  });

  // Mirrors skin.json Conditions: setWebCondition refuses anything else before touching Core_ChangeCondition or PLUGIN_LIST
  const WEB_ALLOWED = Object.freeze({
    'Trailer Autoplay (/app/)': new Set(['On', 'Cover only']),
    'Hero Background Blur (/app/)': new Set(['Sharp', 'Blurred']),
    'Community Hub Masonry': new Set(['Bento 4 columns', 'Steam grid']),
    'Community Chip Performance': new Set(['Balanced', 'Ultra Fast (no blur)']),
    'URL in Header (Store)': new Set(['On', 'On · Icons only', 'Hidden', 'On · Nav centered']),
  });

  const WEB_DEFAULTS = Object.freeze({
    'Trailer Autoplay (/app/)': 'On',
    'Hero Background Blur (/app/)': 'Sharp',
    'Community Hub Masonry': 'Bento 4 columns',
    'Community Chip Performance': 'Balanced',
    'URL in Header (Store)': 'On',
  });

  function hexToRgb(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return [143, 208, 255];
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    return [h * 360, s * 100, l * 100];
  }

  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s = Math.max(0, Math.min(100, s)) / 100;
    l = Math.max(0, Math.min(100, l)) / 100;
    const k = (n) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    const hx = (x) => Math.round(x * 255).toString(16).padStart(2, '0');
    return `#${hx(f(0))}${hx(f(8))}${hx(f(4))}`;
  }

  function relLum(hex) {
    const [r, g, b] = hexToRgb(hex).map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrastRatio(hexA, hexB) {
    const la = relLum(hexA);
    const lb = relLum(hexB);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  function bestInk(bgHex, darkHex) {
    return contrastRatio(bgHex, '#ffffff') >= contrastRatio(bgHex, darkHex) ? '#ffffff' : darkHex;
  }

  // darkMin: ratio required when the text is dark (buttons shade their background 10% towards black)
  function ensureContrast(h, s, startL, darkHex, minRatio = 4.6, darkMin = minRatio) {
    let l = startL;
    let bg = hslToHex(h, s, l);
    let ink = bestInk(bg, darkHex);
    if (contrastRatio(bg, ink) >= (ink === '#ffffff' ? minRatio : darkMin)) return [bg, ink];
    const dir = ink === '#ffffff' ? -2 : 2;
    for (let i = 0; i < 24; i++) {
      l = Math.max(18, Math.min(88, l + dir));
      bg = hslToHex(h, s, l);
      ink = bestInk(bg, darkHex);
      if (contrastRatio(bg, ink) >= (ink === '#ffffff' ? minRatio : darkMin)) return [bg, ink];
    }
    return [bg, ink];
  }

  // surface: on OLED black a black button needs to be a little lighter than the page
  function derivePalette(hex, surface) {
    const clean = /^#[0-9a-f]{6}$/i.test(hex || '') ? hex.toLowerCase() : '#8fd0ff';
    const rgb = hexToRgb(clean);
    const [h, sat, l] = rgbToHsl(...rgb);
    // White, black and grey have no hue: the saturation floors below would turn them pink.
    // tint 0 = neutral (stays neutral, may be fully white or black), 1 = a real colour
    const tint = Math.min(1, (Math.max(...rgb) - Math.min(...rgb)) / 30);
    const grey = 1 - tint;
    const s = sat * tint;
    const darkest = 46 - grey * (surface === 'oled' ? 32 : 42);
    // The accent is also text and icons on dark surfaces, so black gets a light grey one
    const [accent, onAccent] = ensureContrast(h, Math.max(48 * tint, s), Math.max(62 + grey * 10, Math.min(82 + grey * 18, l)), hslToHex(h, Math.min(72, s), 13));
    const [play, playText] = ensureContrast(h, Math.max(54 * tint, s), Math.max(darkest, Math.min(64 + grey * 36, l - 10 * tint)), hslToHex(h, Math.min(72, s), 11), 4.6, 5.7);
    const container = hslToHex(h, Math.min(62, Math.max(36 * tint, s * 0.72)), 23);
    const onContainer = hslToHex(h, Math.min(90, Math.max(50 * tint, s)), 93);
    return { name: t('custom'), accent, onAccent, container, onContainer, play, playText };
  }

  // Key press as text, such as 'Ctrl+K' or 'F3'; '' = only a modifier or a key that cannot be used
  function comboOf(e) {
    if (e.getModifierState?.('AltGraph')) return ''; // types a character
    const c = String(e.code || '');
    const letter = /^Key[A-Z]$/.test(c) ? (/^[a-z]$/i.test(e.key) ? e.key.toUpperCase() : c.slice(3)) : '';
    const key = letter || (/^Digit\d$/.test(c) ? c.slice(5) : /^F(?:[1-9]|1[0-2])$/.test(c) || c === 'Space' ? c : '');
    return key && [(e.ctrlKey || e.metaKey) && 'Ctrl', e.altKey && 'Alt', e.shiftKey && 'Shift', key].filter(Boolean).join('+');
  }
  // Keys Windows, Steam or a text field need stay free
  const TAKEN = new Set(['Ctrl+A', 'Ctrl+C', 'Ctrl+V', 'Ctrl+X', 'Ctrl+Y', 'Ctrl+Z', 'Ctrl+Shift+A', 'Alt+F4', 'Alt+Space', 'Ctrl+F4']);
  function comboOk(c) {
    if (typeof c !== 'string' || TAKEN.has(c)) return false;
    const m = /^(Ctrl\+)?(Alt\+)?(Shift\+)?([A-Z]|\d|F(?:[1-9]|1[0-2])|Space)$/.exec(c);
    if (!m || (m[1] && m[2])) return false; // Ctrl+Alt is AltGr
    return Boolean(m[1] || m[2]) || /^F\d/.test(m[4]); // a bare letter would open it while typing
  }

  function sanitize(raw) {
    const out = { ...DEFAULTS };
    if (!raw || typeof raw !== 'object') return out;
    if (raw.palette === 'custom' || Object.prototype.hasOwnProperty.call(PRESETS, raw.palette)) out.palette = raw.palette;
    if (typeof raw.customHex === 'string' && /^#[0-9a-f]{6}$/i.test(raw.customHex)) out.customHex = raw.customHex.toLowerCase();
    if (raw.surface === 'obsidian' || raw.surface === 'oled' || raw.surface === 'twilight') out.surface = raw.surface;
    if (raw.veil === 'light' || raw.veil === 'balanced' || raw.veil === 'dark') out.veil = raw.veil;
    if (raw.ovDock === 'left' || raw.ovDock === 'right' || raw.ovDock === 'top') out.ovDock = raw.ovDock;
    out.header = raw.header === 'icons' ? 'icons' : 'normal';
    out.urlbar = raw.urlbar === 'off' ? 'off' : 'on';
    out.nav = raw.nav === 'center' ? 'center' : 'left';
    out.bar = raw.bar === 'left' ? 'left' : 'top';
    if (typeof raw.dynamic === 'boolean') out.dynamic = raw.dynamic;
    if (raw.list === 'left' || raw.list === 'right') out.list = raw.list;
    out.gameList = raw.gameList === 'compact' ? 'compact' : 'normal';
    if (raw.home === 'bento' || raw.home === 'steam') out.home = raw.home;
    if (raw.whatsnew === 'hide' || raw.whatsnew === 'show') out.whatsnew = raw.whatsnew;
    if (typeof raw.ripple === 'boolean') out.ripple = raw.ripple;
    out.intro = raw.intro === 'off' ? 'off' : 'strings';
    out.curtain = raw.curtain === true;
    if (typeof raw.bg === 'string' && /^\d{1,16}$/.test(raw.bg)) out.bg = raw.bg;
    const ids = (Array.isArray(raw.bgList) ? raw.bgList : []).filter((id) => typeof id === 'string' && /^\d{1,16}$/.test(id));
    if (out.bg && !ids.includes(out.bg)) ids.unshift(out.bg); // from before there could be more than one
    out.bgList = [...new Set(ids)].slice(0, BG_COUNT);
    // '' with a list: shown without any of them on purpose
    if (!out.bgList.includes(out.bg)) out.bg = raw.bg === '' ? '' : out.bgList[0] || '';
    out.bgCrop = {};
    for (const id of out.bgList) {
      const c = raw.bgCrop?.[id];
      if (!Array.isArray(c) || c.length !== 3 || !c.every(Number.isFinite)) continue;
      const [x, y, z] = [Math.max(0, Math.min(1, c[0])), Math.max(0, Math.min(1, c[1])), Math.max(1, Math.min(4, c[2]))].map((n) => Math.round(n * 1000) / 1000);
      if (x !== 0.5 || y !== 0.5 || z !== 1) out.bgCrop[id] = [x, y, z];
    }
    if (['season', 'snow', 'rain', 'stars', 'fireflies', 'petals', 'leaves'].includes(raw.fx)) out.fx = raw.fx;
    if (Number.isFinite(raw.fxLevel)) out.fxLevel = Math.max(5, Math.min(100, Math.round(raw.fxLevel)));
    if (raw.bgMix === 'start' || raw.bgMix === 'day') out.bgMix = raw.bgMix;
    if (['soft', 'balanced', 'strong'].includes(raw.bgView)) out.bgView = raw.bgView;
    out.bgBlur = raw.bgBlur === true;
    // A picture from before this setting existed keeps the colours chosen with it
    out.bgColors = typeof raw.bgColors === 'boolean' ? raw.bgColors : !out.bg;
    if (out.bg && typeof raw.bgOwn === 'string' && /^[a-z]+\|#[0-9a-f]{6}$/.test(raw.bgOwn)) out.bgOwn = raw.bgOwn;
    if (typeof raw.sound === 'string' && /^\d{1,16}$/.test(raw.sound)) out.sound = raw.sound;
    if (out.sound && typeof raw.soundName === 'string') out.soundName = raw.soundName.slice(0, 80);
    if (raw.soundVol === 'low' || raw.soundVol === 'high') out.soundVol = raw.soundVol;
    if (Number.isFinite(raw.soundStart)) out.soundStart = Math.max(0, Math.min(36000, Math.round(raw.soundStart * 10) / 10));
    if (Number.isFinite(raw.soundLen)) out.soundLen = Math.max(1, Math.min(36000, Math.round(raw.soundLen * 10) / 10));
    out.bgGame = raw.bgGame === true;
    out.calm = raw.calm === true;
    out.plan = (Array.isArray(raw.plan) ? raw.plan : []).filter((p) => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(p?.at) && typeof p.look === 'string' && p.look).slice(0, 4).map((p) => ({ at: p.at, look: p.look.slice(0, 32) }));
    out.island = raw.island !== false;
    if ([60, 120, 180].includes(raw.playMind)) out.playMind = raw.playMind;
    out.launch = raw.launch !== false;
    if ([0, 3, 5, 10].includes(raw.rest)) out.rest = raw.rest;
    if ([3, 5, 10].includes(raw.restMin)) out.restMin = raw.restMin;
    if (out.rest) out.restMin = out.rest;
    out.quick = raw.quick !== false;
    if (comboOk(raw.quickKey)) out.quickKey = raw.quickKey;
    out.motion = raw.motion !== false;
    return out;
  }

  function readSettings() {
    try {
      const txt = localStorage.getItem(STORAGE_KEY);
      return txt ? sanitize(JSON.parse(txt)) : { ...DEFAULTS };
    } catch {
      return { ...DEFAULTS };
    }
  }

  function applyToDocument(targetDoc, cfg) {
    if (!targetDoc?.documentElement) return;
    const tRoot = targetDoc.documentElement;
    const s = sanitize(cfg);
    const pal = s.palette === 'custom' ? derivePalette(s.customHex, s.surface) : (PRESETS[s.palette] || PRESETS.vega);
    // A black button cannot glow in black: light glow, so its edge stays visible
    const [pr, pg, pb] = relLum(pal.play) < 0.03 ? [225, 232, 245] : hexToRgb(pal.play);
    const [ar, ag, ab] = hexToRgb(pal.accent);

    const isOverlayWindow =
      /^SP Overlay:/i.test(targetDoc.title || '') ||
      Boolean(targetDoc.body?.classList?.contains('_68Ebf3RFJvI-')) ||
      Boolean(targetDoc.body?.classList?.contains('OverlayPopupBody'));

    const setAttr = (name, val, defVal) => {
      if (val === defVal) tRoot.removeAttribute(name);
      else tRoot.setAttribute(name, val);
    };
    if (isOverlayWindow) {
      tRoot.classList.add('aura-ov');
      tRoot.removeAttribute('data-aura-surface');
      setAttr('data-aura-ov-surface', s.surface, 'obsidian');
      setAttr('data-aura-ov-veil', s.veil, 'balanced');
      setAttr('data-aura-ov-dock', s.ovDock, 'left');
    } else {
      tRoot.classList.remove('aura-ov');
      tRoot.removeAttribute('data-aura-ov-surface');
      tRoot.removeAttribute('data-aura-ov-veil');
      tRoot.removeAttribute('data-aura-ov-dock');
      setAttr('data-aura-surface', s.surface, 'obsidian');
    }
    setAttr('data-aura-header', s.header, 'normal');
    setAttr('data-aura-url', s.urlbar, 'on');
    setAttr('data-aura-nav', s.nav, 'left');
    setAttr('data-aura-bar', s.bar, 'top');
    setAttr('data-aura-list', s.list, 'left');
    setAttr('data-aura-gamelist', s.gameList, 'normal');
    setAttr('data-aura-home', s.home, 'bento');
    setAttr('data-aura-whatsnew', s.calm ? 'hide' : s.whatsnew, 'hide');
    setAttr('data-lyra-calm', s.calm ? 'on' : 'off', 'off');
    setAttr('data-lyra-isle', s.island ? 'on' : 'off', 'on');
    setAttr('data-lyra-mind', String(s.playMind), '0');
    setAttr('data-lyra-launch', s.launch ? 'on' : 'off', 'on');
    setAttr('data-lyra-rest', String(s.rest), '5');
    setAttr('data-lyra-quick', s.quick ? 'on' : 'off', 'on');
    setAttr('data-lyra-motion', s.motion ? 'on' : 'off', 'on');
    tRoot.classList.toggle('aura-no-ripple', !s.ripple);

    if (targetDoc === document) {
      if (typeof window.__AURA_ENGINE__?.setDynamic === 'function') {
        window.__AURA_ENGINE__.setDynamic(s.dynamic);
      } else {
        tRoot.classList.toggle('aura-no-dynamic', !s.dynamic);
        if (!s.dynamic) {
          tRoot.style.removeProperty('--aura-dynamic-accent');
          tRoot.style.removeProperty('--aura-dynamic-glow');
        }
      }
    }

    let styleEl = targetDoc.getElementById(STYLE_ID);
    // Always set (violet too): Millennium RootColors may hold a previously synced palette
    if (s.palette) {
      tRoot.setAttribute('data-aura-p', s.palette);
      if (!styleEl) {
        styleEl = targetDoc.createElement('style');
        styleEl.id = STYLE_ID;
        (targetDoc.head || tRoot).appendChild(styleEl);
      }
      styleEl.textContent =
        `html:root[data-aura-p]{` +
        `--aura-accent:${pal.accent};` +
        `--aura-on-accent:${pal.onAccent};` +
        `--aura-accent-container:${pal.container};` +
        `--aura-on-accent-container:${pal.onContainer};` +
        `--aura-play-bg:${pal.play};` +
        `--aura-play-text:${pal.playText};` +
        `--aura-play-glow:rgba(${pr},${pg},${pb},0.42);` +
        `--aura-dynamic-glow:rgba(${ar},${ag},${ab},0.28);` +
        `}`;
    } else {
      tRoot.removeAttribute('data-aura-p');
      if (styleEl) styleEl.textContent = '';
    }
  }

  const isMainWindow = root.classList.contains('MillenniumWindow_MainSteamWindow') || /^Steam$/.test(document.title || '');
  const isTransientPopup =
    /(?:Root Menu|Supernav|Notifications Menu|Account Menu|notificationtoasts_)/i.test(document.title || '') ||
    Boolean(document.body?.classList?.contains('ContextMenuPopupBody')) ||
    Boolean(document.body?.classList?.contains('DesktopToastContainer'));

  let current = readSettings();
  applyToDocument(document, current);

  // ---------- Own background picture (drawn by css/lyra-background.css, main window only) ----------
  const BG_MAX = 3840; // longest side kept
  const BG_LOOK = { soft: [58, 84], balanced: [36, 72], strong: [16, 60], full: [14, 30] }; // [canvas over the picture %, panel %]

  // One database per kind of file. The sound is the record 'current'; backgrounds are stored under their id
  // ({ id, blob, luma, color, thumb, video, still }), the one from before there could be more is still 'current'.
  function bgStore(mode, work, name = 'lyra-background') {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open(name, 1);
      open.onupgradeneeded = () => open.result.createObjectStore('picture');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result;
        const tx = db.transaction('picture', mode);
        const req = work(tx.objectStore('picture'));
        tx.oncomplete = () => { db.close(); resolve(req.result); };
        tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
      };
    });
  }

  const cropOf = (id) => current.bgCrop[id] || [0.5, 0.5, 1];
  async function bgRecord(id) {
    if (!id) return null;
    const rec = await bgStore('readonly', (s) => s.get(id)) || await bgStore('readonly', (s) => s.get('current'));
    return rec?.id === id ? rec : null;
  }

  // A video plays in a layer of its own above the picture; it rests while a game runs, while the window is hidden and with reduced motion
  let bgVideo = null;
  let bgVideoTimer = 0;
  const gameRuns = () => {
    for (const w of [window.opener, window]) { try { if (w?.SteamUIStore) return Boolean(w.SteamUIStore.MainRunningAppID); } catch {} }
    return false;
  };
  function driveVideo() {
    if (!bgVideo) return;
    const rest = document.hidden || gameRuns() || matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (rest) bgVideo.film.pause();
    else if (bgVideo.film.paused) bgVideo.film.play().catch(() => {});
  }
  function dropVideo() {
    clearInterval(bgVideoTimer);
    document.removeEventListener('visibilitychange', driveVideo);
    if (!bgVideo) return;
    bgVideo.film.pause();
    bgVideo.film.removeAttribute('src');
    bgVideo.film.load();
    bgVideo.box.remove();
    URL.revokeObjectURL(bgVideo.url);
    bgVideo = null;
  }
  function showVideo(blob) {
    dropVideo();
    const box = document.createElement('div');
    box.id = 'lyra-bg-video';
    box.setAttribute('aria-hidden', 'true');
    const film = document.createElement('video');
    Object.assign(film, { muted: true, loop: true, playsInline: true, disablePictureInPicture: true });
    const url = film.src = URL.createObjectURL(blob);
    film.addEventListener('playing', () => box.classList.add('is-in'), { once: true });
    box.appendChild(film);
    const put = () => { if (bgVideo?.box === box) document.body.prepend(box); };
    bgVideo = { box, film, url };
    if (document.body) put(); else document.addEventListener('DOMContentLoaded', put, { once: true });
    driveVideo();
    bgVideoTimer = setInterval(driveVideo, 1500);
    document.addEventListener('visibilitychange', driveVideo);
  }

  let bgShown = ''; // id of the picture on screen
  let bgWanted = '';
  let bgUrl = '';
  let bgLuma = 0;

  function clearBackground() {
    root.removeAttribute('data-lyra-bg');
    for (const v of ['--lyra-bg', '--lyra-bg-dim', '--lyra-bg-panel', '--lyra-bg-blur', '--lyra-bg-x', '--lyra-bg-y', '--lyra-bg-zoom']) root.style.removeProperty(v);
    dropVideo();
    if (bgUrl) URL.revokeObjectURL(bgUrl);
    bgUrl = bgShown = '';
  }

  // ---------- Every game its own background, stars and note ----------
  // { appid: { stars, note, bg } }; bg is the id of an own background. A reset of the settings leaves this alone
  const GAMES_KEY = 'lyra-games-v1';
  const readGames = () => { try { const g = JSON.parse(localStorage.getItem(GAMES_KEY) || '{}'); return g && typeof g === 'object' && !Array.isArray(g) ? g : {}; } catch { return {}; } };
  function gameInfo(appid) {
    const g = readGames()[appid] || {};
    return {
      stars: Number.isInteger(g.stars) && g.stars > 0 && g.stars < 6 ? g.stars : 0,
      note: typeof g.note === 'string' ? g.note : '',
      bg: current.bgList.includes(g.bg) ? g.bg : '',
    };
  }
  function setGameInfo(appid, part) {
    const all = readGames();
    const next = { ...gameInfo(appid), ...part };
    const keep = {};
    if (next.stars) keep.stars = next.stars;
    if (next.note.trim()) keep.note = next.note.slice(0, 2000);
    if (next.bg) keep.bg = next.bg;
    if (Object.keys(keep).length) all[appid] = keep; else delete all[appid];
    try { localStorage.setItem(GAMES_KEY, JSON.stringify(all)); } catch { return false; }
    if ('bg' in part) applyBackground();
    return true;
  }

  let gameNow = 0; // game page on screen
  let routeStop = null;
  let gameRouteTimer = 0;
  const steamHistory = () => {
    for (const w of [window.opener, window]) { try { const h = w?.SteamUIStore?.WindowStore?.SteamUIWindows?.find((i) => i.BrowserWindow === window)?.m_history; if (h) return h; } catch {} }
    return null;
  };
  function onGameRoute() {
    const id = Number(/^\/library\/app\/(\d+)/.exec(steamHistory()?.location?.pathname || '')?.[1]) || 0;
    if (id === gameNow) return;
    gameNow = id;
    if (!disposed) applyBackground();
  }
  function watchGameRoute(tries = 0) {
    const hist = steamHistory();
    if (typeof hist?.listen === 'function') { routeStop = hist.listen(onGameRoute); onGameRoute(); return; }
    if (tries < 80) gameRouteTimer = setTimeout(watchGameRoute, 500, tries + 1);
  }
  let disposed = false;

  const artMissing = new Set();
  // 'app:620' = Steam's picture of that game
  function wantedBackground() {
    if (!gameNow) return current.bg;
    return gameInfo(gameNow).bg || (current.bgGame && !artMissing.has(gameNow) ? `app:${gameNow}` : current.bg);
  }
  // { url, luma } or null when there is no picture
  async function gameArt(appid) {
    const shared = (() => { try { return window.opener?.appStore ? window.opener : window; } catch { return window; } })();
    const app = (() => { try { return shared.appStore?.GetAppOverviewByAppID?.(appid); } catch { return null; } })();
    const urls = [];
    for (let i = 0; i < 12 && app && gameNow === appid; i++) { // Steam reads the details of a game when its page opens
      const u = (() => { try { return shared.appDetailsStore?.GetHeroImage?.(app)?.strHeroURL; } catch { return ''; } })();
      if (u) { urls.push(u); break; }
      if (!shared.appDetailsStore) break;
      await new Promise((ok) => setTimeout(ok, 120));
    }
    if (appid < 2147483648) urls.push(`https://shared.steamstatic.com/store_item_assets/steam/apps/${appid}/library_hero.jpg`);
    for (const raw of urls) {
      let url;
      try { url = new URL(raw, location.origin); } catch { continue; }
      if (url.protocol !== 'https:' && url.origin !== location.origin) continue;
      const img = new Image();
      if (url.origin !== location.origin) img.crossOrigin = 'anonymous';
      img.src = url.href;
      try { await img.decode(); } catch { continue; }
      let luma = 0.4;
      try {
        const ctx = new OffscreenCanvas(16, 16).getContext('2d');
        ctx.drawImage(img, 0, 0, 16, 16);
        const px = ctx.getImageData(0, 0, 16, 16).data;
        luma = 0;
        for (let i = 0; i < px.length; i += 4) luma += (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 65280;
      } catch {}
      return { url: url.href, luma };
    }
    return null;
  }

  async function applyBackground() {
    if (!isMainWindow) return;
    const id = bgWanted = wantedBackground();
    const art = id.startsWith('app:');
    if (!id) { clearBackground(); webPic = null; sendWebLook(); return; }
    if (id !== bgShown) {
      let url = '';
      try {
        const pic = art ? await gameArt(Number(id.slice(4))) : await bgRecord(id);
        if (bgWanted !== id) return; // changed again while loading
        if (art && !pic) { artMissing.add(Number(id.slice(4))); applyBackground(); return; }
        if (!pic) { clearBackground(); return; } // browser data deleted: plain background
        url = pic.url || URL.createObjectURL(pic.still || pic.blob);
        const img = new Image();
        img.src = url;
        await img.decode();
        if (bgWanted !== id) { URL.revokeObjectURL(url); return; }
        const old = bgUrl;
        [bgUrl, bgShown, bgLuma] = [url, id, pic.luma || 0];
        root.style.setProperty('--lyra-bg', `url("${url}")`);
        if (old) URL.revokeObjectURL(old);
        if (pic.video) showVideo(pic.blob); else dropVideo();
      } catch (err) {
        if (url) URL.revokeObjectURL(url);
        console.warn('[Lyra] background', err);
        return;
      }
    }
    // A bright picture gets more canvas colour over it, so white text stays readable
    const [dim, panel] = BG_LOOK[current.bgView];
    const more = Math.max(0, bgLuma - 0.35) * 45 + (art ? 8 : 0);
    root.style.setProperty('--lyra-bg-dim', `${Math.round(dim + more)}%`);
    const [x, y, zoom] = cropOf(id);
    root.style.setProperty('--lyra-bg-x', `${x * 100}%`);
    root.style.setProperty('--lyra-bg-y', `${y * 100}%`);
    root.style.setProperty('--lyra-bg-zoom', String(zoom));
    root.style.setProperty('--lyra-bg-panel', `${panel}%`);
    root.style.setProperty('--lyra-bg-blur', current.bgBlur || art ? '14px' : '0px');
    root.setAttribute('data-lyra-bg', current.bgView);
    sendWebLook();
  }

  // Store and Community are another origin: js/lyra-web-bg.js asks there, the answer goes through Steam's own channel to its page view
  const WEB_BG_MAX = 2560;
  const WEB_BG_PART = 60000;
  let webView = null;
  let webTimer = 0;
  let webHeard = false; // a page with our script has spoken
  let webPic = null; // { id, data } last picture handed over

  const webManager = () => {
    for (const w of [window.opener, window]) {
      try { if (typeof w?.MainWindowBrowserManager?.m_browser?.PostMessage === 'function') return w.MainWindowBrowserManager; } catch {}
    }
    return null;
  };
  // The same view can also show other sites: they get nothing
  const webIsSteam = () => {
    try { return ['https://store.steampowered.com', 'https://steamcommunity.com'].includes(new URL(webManager().m_URL).origin); } catch { return false; }
  };
  function webPost(name, value) {
    if (!webView || !webIsSteam()) return;
    try { webView.PostMessage(name, JSON.stringify(value)); } catch {}
  }
  function sendWebLook() {
    if (current.bg && bgShown !== current.bg) return; // comes again once the picture is decoded
    const [dim] = BG_LOOK[current.bgView];
    const [x, y, zoom] = cropOf(current.bg);
    webPost('LyraBackground', { id: current.bg, view: current.bgView, dim: Math.round(dim + Math.max(0, bgLuma - 0.35) * 45), blur: current.bgBlur, x: x * 100, y: y * 100, zoom, quick: current.quick ? current.quickKey : '' });
  }
  async function sendWebPicture(id) {
    if (!id || id !== current.bg) return;
    if (webPic?.id !== id) {
      const rec = await bgRecord(id);
      if (!rec) return;
      const bmp = await createImageBitmap(rec.still || rec.blob);
      const k = Math.min(1, WEB_BG_MAX / Math.max(bmp.width, bmp.height));
      const canvas = new OffscreenCanvas(Math.max(1, Math.round(bmp.width * k)), Math.max(1, Math.round(bmp.height * k)));
      canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
      bmp.close();
      const blob = await canvas.convertToBlob({ type: 'image/webp', quality: 0.82 });
      const data = await new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.onerror = () => reject(r.error);
        r.readAsDataURL(blob);
      });
      webPic = { id, data };
    }
    const n = Math.ceil(webPic.data.length / WEB_BG_PART);
    for (let i = 0; i < n; i++) webPost('LyraBackgroundPart', { id, i, n, s: webPic.data.slice(i * WEB_BG_PART, (i + 1) * WEB_BG_PART) });
  }
  function onWebMessage(name, text) {
    if (name === 'LyraQuick' && webView !== null && webIsSteam()) { window.dispatchEvent(new Event('lyra-quick')); return; } // Ctrl+K on a page (js/lyra-quick.js)
    if (name !== 'LyraBackground' || webView === null) return;
    webHeard = true;
    let want = '';
    try { want = String(JSON.parse(text)?.want || ''); } catch { return; }
    if (want) sendWebPicture(want).catch((err) => console.warn('[Lyra] store background', err));
    else sendWebLook();
  }
  // ---------- Workshop editor (js/lyra-box.js) and its upload (js/lyra-publish.js), loaded when they are needed ----------
  const extra = {};
  const loadExtra = (file, key) => (extra[file] ??= new Promise((resolve, reject) => {
    if (window[key]) return resolve(window[key]);
    const el = document.createElement('script');
    el.src = new URL(file, SELF_SRC).href;
    el.addEventListener('load', () => resolve(window[key]), { once: true });
    el.addEventListener('error', () => { delete extra[file]; reject(new Error(file)); }, { once: true });
    (document.head || root).appendChild(el);
  }));
  const loadBoxCode = () => loadExtra('lyra-decor.js', '__LYRA_DECOR__').then(() => loadExtra('lyra-box.js', '__LYRA_BOX__'));
  const loadPublish = () => loadExtra('lyra-publish.js', '__LYRA_PUBLISH__');
  const loadCut = () => loadExtra('lyra-cut.js', '__LYRA_CUT__');

  // The first page after a start loads before Millennium is ready for it, and its content policy keeps our script out: load it once more
  function wakeFirstPage(tries = 0) {
    if (webHeard || !webView || !current.bg || performance.now() > 30000) return;
    if (webManager()?.m_bLoading || !webIsSteam()) { if (tries < 20) webTimer = setTimeout(wakeFirstPage, 500, tries + 1); return; }
    try { webView.Reload(); } catch {}
  }
  function linkWeb(tries = 0) {
    const m = webManager();
    if (!m) { if (tries < 240) webTimer = setTimeout(linkWeb, 1000, tries + 1); return; }
    webView = m.m_browser;
    webView.on('message', onWebMessage);
    sendWebLook();
    webTimer = setTimeout(wakeFirstPage, 1500);
  }

  // Main colour of a picture: the hue with the most colour in it, light enough for derivePalette
  function pictureColor(bmp) {
    const N = 64, BINS = 36;
    const ctx = new OffscreenCanvas(N, N).getContext('2d');
    ctx.drawImage(bmp, 0, 0, N, N);
    const px = ctx.getImageData(0, 0, N, N).data;
    const bins = Array.from({ length: BINS }, () => ({ w: 0, x: 0, y: 0, s: 0 }));
    let vivid = 0;
    for (let i = 0; i < px.length; i += 4) {
      const [r, g, b, a] = [px[i], px[i + 1], px[i + 2], px[i + 3]];
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);
      if (a < 128 || chroma < 28) continue;
      vivid++;
      const [h, s] = rgbToHsl(r, g, b);
      const w = (chroma / 255) ** 1.5; // strong colours count more than a large pale area
      const bin = bins[Math.floor(h / (360 / BINS)) % BINS];
      bin.w += w;
      bin.x += w * Math.cos((h * Math.PI) / 180);
      bin.y += w * Math.sin((h * Math.PI) / 180);
      bin.s += w * s;
    }
    if (vivid < N * N * 0.02) return '#dcdfe4'; // black and white
    // Together with its neighbours, so a colour on the edge of two bins is not split
    const group = (i) => [i + BINS - 1, i, i + 1].map((k) => bins[k % BINS]);
    const sum = (list, key) => list.reduce((n, bin) => n + bin[key], 0);
    let best = 0;
    for (let i = 1; i < BINS; i++) if (sum(group(i), 'w') > sum(group(best), 'w')) best = i;
    const top = group(best);
    const hue = (Math.atan2(sum(top, 'y'), sum(top, 'x')) * 180) / Math.PI;
    return hslToHex(hue, Math.max(45, Math.min(92, sum(top, 's') / sum(top, 'w'))), 68);
  }
  const wearColor = (hex) => ({ palette: 'custom', customHex: hex, bgColors: true, bgOwn: current.bgOwn || `${current.palette}|${current.customHex}` });
  function ownColors() {
    if (!current.bgOwn) return {};
    const [palette, customHex] = current.bgOwn.split('|');
    return { palette, customHex, bgOwn: '' };
  }
  async function setBgColors(on) {
    if (!on) { save({ ...current, ...ownColors(), bgColors: false }); return; }
    const id = current.bg;
    const hex = await colorOf(await bgRecord(id));
    if (!hex || current.bg !== id) return;
    save({ ...current, ...wearColor(hex) });
  }
  async function colorOf(rec) {
    if (!rec) return '';
    if (rec.color) return rec.color;
    const bmp = await createImageBitmap(rec.still || rec.blob);
    const hex = pictureColor(bmp);
    bmp.close();
    return hex;
  }
  // A colour chosen by hand wins over the one from the picture
  function patch(partial) {
    const next = { ...current, ...partial };
    const keys = next.quick !== current.quick || next.quickKey !== current.quickKey;
    if (next.palette !== current.palette || next.customHex !== current.customHex) Object.assign(next, { bgColors: next.bg ? false : next.bgColors, bgOwn: '' });
    save(next);
    if (keys) sendWebLook(); // Store and Community pages listen for the keys too
  }

  const VIDEO_MAX_BYTES = 200 * 1024 * 1024;
  const wait = (node, good, ms = 10000) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    node.addEventListener(good, () => { clearTimeout(timer); resolve(); }, { once: true });
    node.addEventListener('error', () => { clearTimeout(timer); reject(new Error('not playable')); }, { once: true });
  });
  // One picture out of the video: shown until it plays, in Store and Community, and used for the colours
  async function videoStill(file) {
    const url = URL.createObjectURL(file);
    const film = document.createElement('video');
    film.muted = true;
    film.preload = 'auto';
    try {
      const ready = wait(film, 'loadeddata');
      film.src = url;
      await ready;
      if (!film.videoWidth) throw new Error('no picture');
      const at = Math.min(1, (Number.isFinite(film.duration) ? film.duration : 0) / 4);
      if (at > 0) { const there = wait(film, 'seeked'); film.currentTime = at; await there; }
      return await createImageBitmap(film);
    } finally { film.removeAttribute('src'); film.load(); URL.revokeObjectURL(url); }
  }
  async function shrink(bmp, side, quality) {
    const k = Math.min(1, side / Math.max(bmp.width, bmp.height));
    const canvas = new OffscreenCanvas(Math.max(1, Math.round(bmp.width * k)), Math.max(1, Math.round(bmp.height * k)));
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return canvas.convertToBlob({ type: 'image/webp', quality });
  }
  // Throws when the file is not a picture or video Steam can show
  async function makeRecord(file, id) {
    const video = /^video\//.test(file.type) || /\.(?:mp4|webm|m4v)$/i.test(file.name || '');
    if (video && file.size > VIDEO_MAX_BYTES) throw new Error('too big');
    const bmp = video ? await videoStill(file) : await createImageBitmap(file);
    try {
      const probe = new OffscreenCanvas(32, 32).getContext('2d');
      probe.drawImage(bmp, 0, 0, 32, 32);
      const px = probe.getImageData(0, 0, 32, 32).data;
      let sum = 0;
      for (let i = 0; i < px.length; i += 4) sum += (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) * px[i + 3];
      const still = await shrink(bmp, BG_MAX, 0.9);
      const rec = { id, blob: still, luma: sum / (1024 * 255 * 255), color: pictureColor(bmp), thumb: await shrink(bmp, 240, 0.8) };
      if (video) Object.assign(rec, { video: true, still, blob: new Blob([await file.arrayBuffer()], { type: file.type || 'video/mp4' }) });
      return rec;
    } finally { bmp.close(); }
  }
  // Adds files and shows the first new one. Resolves to { added, failed }; throws when none could be used
  async function addBackgrounds(files) {
    const ids = [];
    let failed = 0;
    let color = '';
    let error = null;
    let next = Date.now();
    for (const file of [...files].slice(0, Math.max(0, BG_COUNT - current.bgList.length))) {
      const id = String(next++);
      try {
        const rec = await makeRecord(file, id);
        await bgStore('readwrite', (s) => s.put(rec, id));
        color ||= rec.color;
        ids.push(id);
      } catch (err) { failed++; error = err; }
    }
    if (!ids.length) throw error || new Error('full');
    save({ ...current, bgList: [...current.bgList, ...ids], bg: ids[0], ...(current.bgColors ? wearColor(color) : {}) });
    return { added: ids.length, failed };
  }
  async function pickBackground(id) {
    if (id === current.bg) return;
    if (!id) { save({ ...current, ...ownColors(), bg: '' }); return; }
    if (!current.bgList.includes(id)) return;
    const hex = current.bgColors ? await colorOf(await bgRecord(id)).catch(() => '') : '';
    if (!current.bgList.includes(id)) return;
    save({ ...current, bg: id, ...(hex && current.bgColors ? wearColor(hex) : {}) });
  }
  // [{ id, video, thumb }] for Lyra Studio; thumb is a small picture
  async function readBackgrounds() {
    const out = [];
    for (const id of current.bgList) {
      const rec = await bgRecord(id).catch(() => null);
      if (!rec) { out.push({ id, video: false, thumb: null }); continue; }
      if (!rec.thumb) {
        const bmp = await createImageBitmap(rec.still || rec.blob);
        rec.thumb = await shrink(bmp, 240, 0.8);
        bmp.close();
        await bgStore('readwrite', (s) => s.put(rec, id)); // from the old place to its own
        await bgStore('readwrite', (s) => s.delete('current'));
      }
      out.push({ id, video: Boolean(rec.video), thumb: rec.thumb });
    }
    return out;
  }

  const setCrop = (id, crop) => save({ ...current, bgCrop: { ...current.bgCrop, [id]: crop } });
  // For the crop tool: the file itself, and the shape of the main window (which writes it down, Lyra Studio is a window of its own)
  async function readBackground() {
    const rec = await bgRecord(current.bg);
    return rec && { id: rec.id, video: Boolean(rec.video), blob: rec.blob, crop: cropOf(rec.id) };
  }
  const SHAPE_KEY = 'lyra-window-shape';
  let shapeTimer = 0;
  function noteShape() {
    clearTimeout(shapeTimer);
    shapeTimer = setTimeout(() => {
      if (innerWidth > 300 && innerHeight > 200) try { localStorage.setItem(SHAPE_KEY, String(innerWidth / innerHeight)); } catch {}
    }, 300);
  }
  function windowShape() {
    let n = isMainWindow ? innerWidth / innerHeight : 0;
    try { n ||= Number(localStorage.getItem(SHAPE_KEY)); } catch {}
    return n > 0.2 && n < 8 ? n : 16 / 9;
  }

  function dropBackground() {
    bgStore('readwrite', (s) => s.clear()).catch(() => {});
  }

  // One of them, or all without an id
  async function removeBackground(id) {
    const left = id ? current.bgList.filter((x) => x !== id) : [];
    if (!left.length) { save({ ...current, ...ownColors(), bg: '', bgList: [], bgMix: 'off' }); dropBackground(); return; }
    if (id === current.bg) await pickBackground(left[0]);
    save({ ...current, bgList: current.bgList.filter((x) => x !== id) });
    bgStore('readwrite', (s) => s.delete(id)).catch(() => {});
  }

  // Changing backgrounds, main window only. By day: the first one from 6 in the morning, the others spread over the rest of the day
  let mixSlot = '';
  let mixTimer = 0;
  function mixBackground() {
    const n = current.bgList.length;
    if (!isMainWindow || current.bgMix !== 'day' || n < 2 || current.plan.length) { mixSlot = ''; return; }
    const now = new Date();
    const hour = (now.getHours() + now.getMinutes() / 60 + 18) % 24;
    const at = Math.floor((hour / 24) * n);
    const slot = `${at}|${current.bgList.join()}`;
    if (slot === mixSlot) return; // one picked by hand stays until the next change
    mixSlot = slot;
    pickBackground(current.bgList[at]).catch((err) => console.warn('[Lyra] background', err));
  }
  function startMix() {
    let fresh = true; // once per Steam start, not when only this window reloads
    try { const w = window.opener || window; fresh = !w.__LYRA_BG_TURN__; w.__LYRA_BG_TURN__ = true; } catch {}
    const list = current.bgList;
    if (fresh && current.bgMix === 'start' && list.length > 1 && !current.plan.length) pickBackground(list[(list.indexOf(current.bg) + 1) % list.length]).catch((err) => console.warn('[Lyra] background', err));
    mixBackground();
    checkPlan();
    if (isMainWindow) {
      setTimeout(() => { announceUpdate().catch(() => {}); }, 45000);
      setInterval(() => { announceUpdate().catch(() => {}); }, 36e5); // Steam often stays open for days
    }
    mixTimer = setInterval(() => { mixBackground(); checkPlan(); if (fxKind() !== fxShown) applyFx(); }, 30000);
  }

  // ---------- New versions: compares this copy with the one on GitHub. Only a public file is read, nothing about this PC is sent ----------
  const UPDATE_KEY = 'lyra-update-v1'; // { at: last look, latest: version found, said: version already announced }
  const UPDATE_URL = 'https://raw.githubusercontent.com/Lyrarll/Lyra/main/skin.json';
  const isVersion = (v) => typeof v === 'string' && /^\d{1,4}(\.\d{1,4}){1,3}$/.test(v);
  const isNewer = (a, b) => {
    const x = a.split('.').map(Number);
    const y = b.split('.').map(Number);
    for (let i = 0; i < 4; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
    return false;
  };
  const updateMemo = () => { try { return JSON.parse(localStorage.getItem(UPDATE_KEY) || '{}') || {}; } catch { return {}; } };
  const keepMemo = (m) => { try { localStorage.setItem(UPDATE_KEY, JSON.stringify(m)); } catch {} };
  const loadedVersion = () => { const v = getPluginList()?.core?.activeTheme?.data?.version; return isVersion(v) ? v : ''; };
  async function readJsonFile(url) {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 15000);
    try {
      const r = await fetch(url, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: stop.signal });
      if (!r.ok) throw new Error(`${r.status}`);
      return await r.json();
    } finally { clearTimeout(timer); }
  }
  const themeFile = (name) => readJsonFile(new URL(`../${name}`, SELF_SRC).href);
  const diskVersion = async () => { try { const v = (await themeFile('skin.json')).version; return isVersion(v) ? v : ''; } catch { return ''; } };
  // state: current | newer | restart (already on disk). how: millennium (from the catalogue) | updater (its folder is known) | none
  async function checkUpdate() {
    const [remote, disk] = await Promise.all([readJsonFile(UPDATE_URL), diskVersion()]);
    const loaded = loadedVersion();
    const have = disk || loaded;
    if (!isVersion(remote?.version) || !have) throw new Error('no version');
    const latest = remote.version;
    keepMemo({ ...updateMemo(), at: Date.now(), latest });
    if (!isNewer(latest, have)) return { state: loaded && isNewer(have, loaded) ? 'restart' : 'current', have, latest };
    const known = getPluginList()?.core?.updates?.themes;
    if (Array.isArray(known) && known.some((u) => u?.native === THEME_FOLDER)) return { state: 'newer', how: 'millennium', have, latest };
    let folder = '';
    try { folder = String((await themeFile('lyra-updater.json')).folder || ''); } catch {}
    if (!/^[a-z]:\\[^"<>|?*:\/]*lyra-updater$/i.test(folder)) folder = '';
    return { state: 'newer', how: folder ? 'updater' : 'none', folder, have, latest };
  }
  // Millennium replaces the files itself; done once the new version is on disk
  async function installUpdate(latest) {
    const M = getMillennium();
    if (!M) return false;
    await M.callServerMethod('core', 'Core_DownloadThemeUpdate', { native: THEME_FOLDER });
    for (let i = 0; i < 60; i++) {
      await new Promise((go) => setTimeout(go, 1500));
      const v = await diskVersion();
      if (v && !isNewer(latest, v)) return true;
    }
    return false;
  }
  const updateKnown = () => { const m = updateMemo(); const v = loadedVersion(); return isVersion(m.latest) && v && isNewer(m.latest, v) ? m.latest : ''; };
  // The card at the bottom right. It stays until it is closed; closed, it does not come back for this version
  function updateCard(u) {
    document.getElementById('lyra-update')?.remove();
    const make = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
    const steam = (() => { try { return window.opener?.SteamClient ?? window.SteamClient; } catch { return window.SteamClient; } })();
    const card = make('div');
    card.id = 'lyra-update';
    card.setAttribute('role', 'status');
    const text = make('p', '', t('updHave')(u.have));
    const row = make('div', 'lu-row');
    const go = make('button', 'is-go');
    const news = make('button', '', t('updNews'));
    const shut = make('button', 'lu-close');
    for (const b of [go, news, shut]) b.type = 'button';
    shut.setAttribute('aria-label', t('updClose'));
    shut.title = t('updClose');
    shut.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    const close = () => { card.remove(); keepMemo({ ...updateMemo(), said: u.latest }); };
    shut.addEventListener('click', close);
    news.addEventListener('click', () => { close(); openStudio(document, 'news'); });
    const folder = u.how === 'updater' && typeof steam?.System?.OpenLocalDirectoryInSystemExplorer === 'function';
    if (u.how === 'millennium') {
      go.textContent = t('updGo');
      const install = async () => {
        go.disabled = true;
        text.textContent = t('updBusy');
        let ok = false;
        try { ok = await installUpdate(u.latest); } catch (err) { console.warn('[Lyra Studio] update', err); }
        if (!ok) { text.textContent = t('updFail'); go.remove(); return; }
        text.textContent = t('updDone');
        go.textContent = t('updBoot');
        go.disabled = false;
        go.removeEventListener('click', install);
        go.addEventListener('click', () => { if (typeof steam?.User?.StartRestart === 'function') steam.User.StartRestart(false); else steam?.Browser?.RestartJSContext?.(); });
      };
      go.addEventListener('click', install);
    } else if (folder) {
      text.textContent += ` ${t('updHint')}`;
      go.textContent = t('updFolder');
      go.addEventListener('click', () => steam.System.OpenLocalDirectoryInSystemExplorer(u.folder));
    } else {
      go.textContent = t('updWeb');
      go.addEventListener('click', () => {
        const url = 'https://github.com/Lyrarll/Lyra';
        if (typeof steam?.System?.OpenInSystemBrowser === 'function') steam.System.OpenInSystemBrowser(url);
        else steam?.['URL']?.ExecuteSteamURL?.(`steam://openurl_external/${url}`);
      });
    }
    row.append(go, news);
    card.append(make('strong', '', t('updTitle')(u.latest)), shut, text, row);
    document.body.appendChild(card);
  }
  async function announceUpdate() { // looks once a day; a version found and not closed yet shows again after every start
    const memo = updateMemo();
    if (document.getElementById('lyra-update')) return;
    const open = updateKnown() && memo.said !== memo.latest;
    if (!open && Math.abs(Date.now() - (Number(memo.at) || 0)) < 72e6) return;
    const u = await checkUpdate();
    if (u.state !== 'newer' || memo.said === u.latest) return;
    updateCard(u);
    // The Store and Community pages lie above everything in this window: there Steam's own message says it as well
    if (![...document.querySelectorAll('.BrowserWrapper')].some((n) => n.getClientRects().length && n.offsetHeight > 50)) return;
    const api = (window.opener?.MILLENNIUM_API ?? window.MILLENNIUM_API)?.toaster;
    if (typeof api?.toast !== 'function') return;
    api.toast({ title: t('updTitle')(u.latest), body: t('updBody'), duration: 9000, onClick: () => openStudio(document, 'news') });
  }

  // ---------- Sharing the look: a short text, without pictures, sound and anything about this PC ----------
  const SHARE_KEYS = ['palette', 'customHex', 'surface', 'veil', 'ovDock', 'header', 'urlbar', 'nav', 'bar', 'dynamic', 'list', 'gameList', 'home', 'whatsnew', 'ripple', 'intro', 'bgView', 'bgBlur', 'bgGame', 'fx', 'fxLevel', 'island'];
  function shareCode() {
    const out = {};
    for (const k of SHARE_KEYS) if (current[k] !== DEFAULTS[k] && (k !== 'customHex' || current.palette === 'custom')) out[k] = current[k];
    return `LYRA-${btoa(JSON.stringify(out)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
  }
  // ---------- Saved looks: colours, layout, effect and which background shows. Kept apart from the settings, a reset leaves them ----------
  const LOOKS_KEY = 'lyra-looks-v1';
  const LOOKS_MAX = 12;
  const LOOK_KEYS = [...SHARE_KEYS, 'bg', 'bgColors', 'bgOwn'];
  function readLooks() {
    try {
      const list = JSON.parse(localStorage.getItem(LOOKS_KEY) || '[]');
      return (Array.isArray(list) ? list : []).filter((l) => l && typeof l.name === 'string' && l.name && l.set && typeof l.set === 'object').slice(0, LOOKS_MAX);
    } catch { return []; }
  }
  function writeLooks(list) {
    try { localStorage.setItem(LOOKS_KEY, JSON.stringify(list)); } catch { return false; }
    notify();
    return true;
  }
  // A look with the same name is replaced. false: no room
  function saveLook(name) {
    const clean = String(name || '').trim().slice(0, 32);
    if (!clean) return false;
    const list = readLooks();
    const look = { name: clean, set: Object.fromEntries(LOOK_KEYS.map((k) => [k, current[k]])) };
    const at = list.findIndex((l) => l.name.toLowerCase() === clean.toLowerCase());
    if (at >= 0) list[at] = look;
    else if (list.length >= LOOKS_MAX) return false;
    else list.push(look);
    return writeLooks(list);
  }
  function dropLook(name) {
    writeLooks(readLooks().filter((l) => l.name !== name));
    if (current.plan.some((p) => p.look === name)) save({ ...current, plan: current.plan.filter((p) => p.look !== name) });
  }
  // What the settings become with this look. A background deleted meanwhile: the one on screen stays, the colours are the saved ones
  function withLook(look) {
    const next = { ...current };
    for (const k of LOOK_KEYS) next[k] = look.set[k] ?? DEFAULTS[k];
    if (next.bg && !current.bgList.includes(next.bg)) Object.assign(next, { bg: current.bg, bgColors: false, bgOwn: '' });
    return sanitize(next);
  }
  function useLook(name) {
    const look = readLooks().find((l) => l.name === name);
    if (look) save(withLook(look));
  }
  // [{ name, on, bg, palette }] for Lyra Studio
  const listLooks = () => readLooks().map((l) => {
    const cfg = withLook(l);
    return {
      name: l.name,
      on: LOOK_KEYS.every((k) => cfg[k] === current[k]),
      bg: cfg.bg,
      palette: cfg.palette === 'custom' ? derivePalette(cfg.customHex, cfg.surface) : PRESETS[cfg.palette],
    };
  });

  // Looks by time of day, main window only: the last entry before now counts, before the first one it is the last of yesterday.
  // A look picked by hand stays until the next entry
  let planSlot = '';
  function checkPlan() {
    if (!isMainWindow) return;
    const looks = readLooks();
    const list = current.plan.filter((p) => looks.some((l) => l.name === p.look)).sort((a, b) => (a.at < b.at ? -1 : 1));
    if (!list.length) { planSlot = ''; return; }
    const d = new Date();
    const now = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    const p = list.filter((x) => x.at <= now).pop() || list[list.length - 1];
    const slot = `${p.at}|${p.look}`;
    if (slot === planSlot) return;
    planSlot = slot;
    useLook(p.look);
  }

  // ---------- Backup: settings, looks, notes, backgrounds and sound in one file ----------
  // 'LYRA-BACKUP-1\n', length of the JSON (10 digits), '\n', JSON, then the files one after the other
  const BACKUP_MARK = 'LYRA-BACKUP-1\n';
  const BACKUP_KEYS = [LOOKS_KEY, GAMES_KEY, 'lyra-island-pins', 'lyra-countdowns-v1', 'lyra-week-v1'];
  async function makeBackup() {
    const parts = [];
    let at = 0;
    const pack = (blob) => { if (!blob) return null; parts.push(blob); at += blob.size; return [at - blob.size, blob.size, blob.type]; };
    const head = { made: new Date().toISOString(), settings: current, keys: {}, bgs: [], sound: null };
    for (const k of BACKUP_KEYS) { const v = localStorage.getItem(k); if (v) head.keys[k] = v; }
    await readBackgrounds(); // gives old records their small picture and place
    for (const id of current.bgList) {
      const rec = await bgRecord(id);
      if (rec) head.bgs.push({ id, luma: rec.luma, color: rec.color, video: Boolean(rec.video), blob: pack(rec.blob), thumb: pack(rec.thumb), still: rec.video ? pack(rec.still) : null });
    }
    if (current.sound) {
      const rec = await bgStore('readonly', (s) => s.get('current'), 'lyra-sound');
      if (rec?.id === current.sound) head.sound = { id: rec.id, blob: pack(rec.blob) };
    }
    const json = new Blob([JSON.stringify(head)]);
    return new Blob([BACKUP_MARK, String(json.size).padStart(10, '0'), '\n', json, ...parts], { type: 'application/octet-stream' });
  }
  // Checks the file first; resolves to { made, backgrounds, use() }. Throws when it is not a complete backup
  async function readBackup(file) {
    const lead = BACKUP_MARK.length + 11;
    const top = await file.slice(0, lead).text();
    const size = Number(top.slice(BACKUP_MARK.length, lead - 1));
    if (!top.startsWith(BACKUP_MARK) || !(size > 0 && size < 2e7)) throw new Error('no backup');
    const head = JSON.parse(await file.slice(lead, lead + size).text());
    const base = lead + size;
    const part = (p) => {
      if (!Array.isArray(p) || !(p[0] >= 0) || !(p[1] > 0) || base + p[0] + p[1] > file.size) throw new Error('incomplete');
      return { from: base + p[0], to: base + p[0] + p[1], type: /^(?:image|video|audio)\/[\w.+-]+$/.test(p[2]) ? p[2] : '' };
    };
    const bgs = (Array.isArray(head.bgs) ? head.bgs : []).filter((b) => /^\d{1,16}$/.test(b?.id)).slice(0, BG_COUNT)
      .map((b) => ({ id: b.id, luma: Number(b.luma) || 0, color: /^#[0-9a-f]{6}$/i.test(b.color) ? b.color : '#8fd0ff', video: b.video === true, blob: part(b.blob), thumb: b.thumb && part(b.thumb), still: b.video === true ? part(b.still) : null }));
    const sound = head.sound && /^\d{1,16}$/.test(head.sound.id) ? { id: head.sound.id, blob: part(head.sound.blob) } : null;
    const keys = {};
    for (const k of BACKUP_KEYS) if (typeof head.keys?.[k] === 'string') { JSON.parse(head.keys[k]); keys[k] = head.keys[k]; }
    if (!head.settings || typeof head.settings !== 'object') throw new Error('no settings');
    const load = async (p) => (p ? new Blob([await file.slice(p.from, p.to).arrayBuffer()], { type: p.type }) : null);
    async function use() {
      for (const b of bgs) {
        const rec = { id: b.id, luma: b.luma, color: b.color, blob: await load(b.blob), thumb: await load(b.thumb) };
        if (b.video) Object.assign(rec, { video: true, still: await load(b.still) });
        await bgStore('readwrite', (s) => s.put(rec, b.id));
      }
      if (sound) { const blob = await load(sound.blob); await bgStore('readwrite', (s) => s.put({ id: sound.id, blob }, 'current'), 'lyra-sound'); }
      const old = current.bgList;
      for (const k of BACKUP_KEYS) { if (keys[k]) localStorage.setItem(k, keys[k]); else localStorage.removeItem(k); }
      const has = (id) => bgs.some((b) => b.id === id);
      const raw = head.settings;
      stopSound();
      save({ ...raw, bg: has(raw.bg) ? raw.bg : '', bgList: (Array.isArray(raw.bgList) ? raw.bgList : []).filter(has), ...(sound ? {} : { sound: '', soundName: '' }) });
      for (const id of old) if (!has(id)) bgStore('readwrite', (s) => s.delete(id)).catch(() => {});
    }
    return { made: String(head.made || ''), backgrounds: bgs.length, use };
  }

  // ---------- Effect over the background: its script is only loaded once one is wanted ----------
  let fxLoad = null;
  let fxShown = 'off';
  function fxKind() {
    if (current.calm) return 'off';
    if (current.fx !== 'season') return current.fx;
    const m = new Date().getMonth();
    return m < 2 || m === 11 ? 'snow' : m < 5 ? 'petals' : m < 8 ? 'fireflies' : 'leaves';
  }
  function applyFx() {
    if (!isMainWindow) return;
    fxShown = fxKind();
    if (window.__LYRA_FX__) { window.__LYRA_FX__.set(fxShown, current.fxLevel, gameRuns); return; }
    if (fxShown === 'off' || fxLoad || !SELF_SRC) return;
    const el = fxLoad = document.createElement('script');
    el.src = new URL('lyra-fx.js', SELF_SRC).href;
    el.addEventListener('load', () => { fxLoad = null; if (document.body) applyFx(); else document.addEventListener('DOMContentLoaded', applyFx, { once: true }); });
    el.addEventListener('error', () => { fxLoad = null; console.warn('[Lyra] effect script'); });
    (document.head || root).appendChild(el);
  }

  // false when the text holds no look
  function useCode(text) {
    const m = /LYRA-([A-Za-z0-9_-]{2,2000})/.exec(String(text || ''));
    if (!m) return false;
    let raw;
    try { raw = JSON.parse(atob(m[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch { return false; }
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    const safe = sanitize(raw); // unknown values fall back to the defaults
    patch(Object.fromEntries(SHARE_KEYS.map((k) => [k, safe[k]])));
    return true;
  }

  // ---------- Own welcome sound (played by js/lyra-intro.js when Steam opens) ----------
  const SOUND_MAX_BYTES = 40 * 1024 * 1024;
  const SOUND_VOL = { low: 0.25, normal: 0.55, high: 1 };
  let soundNow = null;
  let soundInfo = { id: '', length: 0, peaks: null };
  let soundTurn = 0; // a newer play or stop overtakes one that is still loading
  // The main window and the Studio window each have this file: only one of them plays, both know it
  let soundElsewhere = false;
  const soundTalk = new BroadcastChannel('lyra-sound');
  const soundSay = (word) => { try { soundTalk.postMessage(word); } catch {} };
  const soundChanged = () => window.dispatchEvent(new Event('lyra-sound'));
  soundTalk.onmessage = (e) => {
    if (e.data === 'stop' || e.data === 'on') endSound();
    soundElsewhere = e.data === 'on';
    soundChanged();
  };

  function endSound() {
    if (!soundNow) return false;
    const { audio, url, timer } = soundNow;
    soundNow = null;
    clearInterval(timer);
    audio.pause();
    URL.revokeObjectURL(url);
    return true;
  }
  function stopSound() {
    soundTurn++;
    if (endSound()) soundSay('off');
    else if (soundElsewhere) soundSay('stop');
    soundElsewhere = false;
    soundChanged();
  }
  const soundOn = () => Boolean(soundNow) || soundElsewhere;

  const metadata = (audio) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), 8000);
    audio.onloadedmetadata = () => { clearTimeout(timer); if (audio.duration > 0) resolve(audio.duration); else reject(new Error('empty')); };
    audio.onerror = () => { clearTimeout(timer); reject(new Error('not playable')); };
  });

  // Loudness along the song in n steps (0 to 1), for the drawing; null when the file cannot be read that way
  async function readPeaks(blob, length, n = 240) {
    if (!(length > 0) || length > 1200) return null; // long files: too much memory for a drawing
    try {
      const buf = await new OfflineAudioContext(1, 1, 8000).decodeAudioData(await blob.arrayBuffer());
      const data = buf.getChannelData(0);
      const step = data.length / n;
      const peaks = Array.from({ length: n }, (_, i) => {
        let sum = 0, k = 0;
        for (let j = Math.floor(i * step); j < Math.floor((i + 1) * step); j++, k++) sum += data[j] * data[j];
        return Math.sqrt(sum / Math.max(1, k));
      });
      const top = Math.max(...peaks) || 1;
      return peaks.map((p) => p / top);
    } catch { return null; }
  }

  // { length, peaks } of the stored song
  async function readSound() {
    const id = current.sound;
    if (!id) return { length: 0, peaks: null };
    if (soundInfo.id === id) return soundInfo;
    const rec = await bgStore('readonly', (s) => s.get('current'), 'lyra-sound');
    if (rec?.id !== id) return { length: 0, peaks: null };
    const url = URL.createObjectURL(rec.blob);
    try {
      const got = await metadata(new Audio(url));
      const length = Number.isFinite(got) ? got : 0;
      soundInfo = { id, length, peaks: await readPeaks(rec.blob, length) };
      return soundInfo;
    } finally { URL.revokeObjectURL(url); }
  }
  // Second of the song that is heard now; -1 when this window plays nothing
  const soundAt = () => (soundNow ? soundNow.audio.currentTime : -1);

  // part: { from, long } to hear another part than the saved one
  async function playSound(part) {
    const id = current.sound;
    if (!id) return false;
    const turn = ++soundTurn;
    const rec = await bgStore('readonly', (s) => s.get('current'), 'lyra-sound');
    if (rec?.id !== id || current.sound !== id || turn !== soundTurn) return false;
    endSound();
    const from = part?.from ?? current.soundStart;
    const long = part?.long ?? current.soundLen;
    const url = URL.createObjectURL(rec.blob);
    const audio = new Audio(url);
    const loud = SOUND_VOL[current.soundVol];
    audio.volume = from ? 0 : loud; // in the middle of a song: a short fade in instead of a crack
    const me = soundNow = { audio, url, timer: 0 };
    const done = () => { if (soundNow === me) stopSound(); };
    audio.addEventListener('ended', done);
    try {
      if (from) { await metadata(audio); if (from < audio.duration) audio.currentTime = from; }
      if (soundNow !== me) return false;
      await audio.play();
    } catch (err) {
      if (soundNow !== me) return false; // stopped or replaced meanwhile
      stopSound();
      throw err;
    }
    if (soundNow !== me) return false;
    const begin = audio.currentTime;
    const out = Math.min(2, long / 3);
    me.timer = setInterval(() => {
      const at = audio.currentTime - begin;
      if (at >= long) { done(); return; }
      audio.volume = loud * Math.max(0, Math.min(1, from ? at / 0.4 : 1, (long - at) / out));
    }, 50);
    soundElsewhere = false;
    soundSay('on');
    soundChanged();
    return true;
  }

  // Throws when Steam cannot play the file or it cannot be stored
  async function setSound(file) {
    if (file.size > SOUND_MAX_BYTES) throw new Error('too big');
    const url = URL.createObjectURL(file);
    try {
      await metadata(new Audio(url));
    } finally { URL.revokeObjectURL(url); }
    const id = String(Date.now());
    const blob = new Blob([await file.arrayBuffer()], { type: file.type });
    await bgStore('readwrite', (s) => s.put({ id, blob }, 'current'), 'lyra-sound');
    save({ ...current, sound: id, soundName: file.name, soundStart: 0, soundLen: DEFAULTS.soundLen });
  }

  function dropSound() {
    stopSound();
    bgStore('readwrite', (s) => s.delete('current'), 'lyra-sound').catch(() => {});
  }

  function removeSound() {
    save({ ...current, sound: '', soundName: '', soundStart: 0, soundLen: DEFAULTS.soundLen });
    dropSound();
  }

  // Context menus and toasts: apply the palette/surface and follow later changes, nothing else. Steam creates the menu
  // windows (notifications panel included) once at startup and only hides them, so they kept the startup colours.
  if (!isMainWindow && isTransientPopup) {
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', () => applyToDocument(document, readSettings()), { once: true });
    }
    let timer = 0;
    const flush = () => {
      if (!timer) return;
      clearTimeout(timer);
      timer = 0;
      applyToDocument(document, readSettings());
    };
    const onChange = (e) => {
      if (e.key !== STORAGE_KEY && e.key !== null) return;
      clearTimeout(timer); // one restyle per window after a colour drag, not one per step
      timer = setTimeout(flush, 150);
    };
    window.addEventListener('storage', onChange);
    document.addEventListener('visibilitychange', flush); // hidden windows run timers up to 1 s late
    window.__AURA_STUDIO_CLEANUP__ = () => {
      clearTimeout(timer);
      window.removeEventListener('storage', onChange);
      document.removeEventListener('visibilitychange', flush);
    };
    return;
  }

  const listeners = new Set();
  function notify() {
    for (const fn of listeners) {
      try { fn(current); } catch {}
    }
  }

  function save(next) {
    current = sanitize(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(current)); } catch {}
    applyToDocument(document, current);
    applyBackground();
    applyFx();
    notify();
    mixBackground();
    checkPlan();
    scheduleRootColorSync();
    scheduleStoreSync();
  }

  // The store is another origin: tell it which title-bar layout is active through the skin.json condition (applies on the next Steam start).
  const STORE_COND = 'URL in Header (Store)';
  let storeSyncTimer = 0;
  function scheduleStoreSync() {
    if (!isMainWindow) return;
    clearTimeout(storeSyncTimer);
    storeSyncTimer = setTimeout(async () => {
      try {
        const want = current.urlbar === 'off' || current.bar === 'left' ? 'Hidden' : current.nav === 'center' ? 'On · Nav centered' : current.header === 'icons' ? 'On · Icons only' : 'On';
        const st = await readWebState();
        if (st.available && st.isAuraActive && st.values[STORE_COND] !== want) await setWebCondition(STORE_COND, want);
      } catch {}
    }, 800);
  }

  // Store/Community pages are another origin (no access to this localStorage): push the palette into
  // Millennium RootColors, which Millennium injects into every webkit page as <style id="RootColors">.
  // Per theme folder: Millennium stores RootColors per theme, so one shared marker would skip the sync after a theme switch
  const ROOT_SYNC_KEY = `lyra-rootcolors-synced-v3:${THEME_FOLDER}`;
  const ROOT_BASE_KEY = 'lyra-rootcolors-obsidian-v2';
  const SURFACE_VARS = ['--aura-canvas', '--aura-surface', '--aura-surface-low', '--aura-surface-card', '--aura-surface-high', '--aura-surface-highest', '--aura-text-muted'];
  // Mirrors css/aura-prefs.css; missing keys fall back to the Obsidian baseline
  const SURFACE_ROOT = {
    oled: { '--aura-canvas': '#000000', '--aura-surface': '#000000', '--aura-surface-low': '#000000', '--aura-surface-card': '#060606', '--aura-surface-high': '#101010', '--aura-surface-highest': '#1a1a1a' },
    twilight: { '--aura-canvas': '#0b0d26', '--aura-surface': '#0e1131', '--aura-surface-low': '#151946', '--aura-surface-card': '#1b2054', '--aura-surface-high': '#242a66', '--aura-surface-highest': '#2e357a', '--aura-text-muted': '#a3abc6' },
  };
  // css/root-colors.css defaults
  const OBSIDIAN_DEFAULTS = { '--aura-canvas': '#151b2e', '--aura-surface': '#151b2e', '--aura-surface-low': '#1a2138', '--aura-surface-card': '#212a45', '--aura-surface-high': '#2a3556', '--aura-surface-highest': '#36436a', '--aura-text-muted': '#a9b6d3' };
  // Obsidian = whatever Millennium RootColors held before Lyra Studio first wrote surfaces (user may have tuned them)
  function obsidianBaseline() {
    try { const b = JSON.parse(localStorage.getItem(ROOT_BASE_KEY) || 'null'); if (b && typeof b === 'object') return b; } catch {}
    const css = getPluginList()?.core?.RootColors;
    if (typeof css !== 'string') return null; // not loaded yet: skip, retry later (never clobber tuned colors)
    const b = {};
    for (const v of SURFACE_VARS) {
      const m = new RegExp('(?:^|[;{\\s])' + v + '\\s*:\\s*(#[0-9a-fA-F]{6})\\b').exec(css);
      if (!m) return null;
      b[v] = m[1].toLowerCase();
    }
    // Legacy dark Obsidian ramp (pre lighter-ramp): not a user tuning, use the current defaults
    if (b['--aura-canvas'] === '#0a0b0e' && b['--aura-surface-card'] === '#13161b') return OBSIDIAN_DEFAULTS;
    // Already holds a synced OLED/Twilight surface (marker lost): don't adopt it as Obsidian
    if (Object.values(SURFACE_ROOT).some((sr) => sr['--aura-canvas'] === b['--aura-canvas'] && sr['--aura-surface-card'] === b['--aura-surface-card'])) return OBSIDIAN_DEFAULTS;
    try { localStorage.setItem(ROOT_BASE_KEY, JSON.stringify(b)); } catch {}
    return b;
  }
  const ROOT_SYNC_MAP = [
    ['--aura-accent', 'accent'], ['--aura-on-accent', 'onAccent'],
    ['--aura-accent-container', 'container'], ['--aura-on-accent-container', 'onContainer'],
    ['--aura-play-bg', 'play'], ['--aura-play-text', 'playText'],
  ];
  let rootSyncTimer = 0;
  let rootSyncBusy = false;
  function scheduleRootColorSync(delay = 450) {
    if (!isMainWindow) return;
    clearTimeout(rootSyncTimer);
    rootSyncTimer = setTimeout(syncRootColors, delay);
  }
  async function syncRootColors() {
    if (!isMainWindow) return; // single writer; other windows reach it via the storage event
    if (rootSyncBusy) return scheduleRootColorSync();
    const pal = current.palette === 'custom' ? derivePalette(current.customHex, current.surface) : (PRESETS[current.palette] || PRESETS.vega);
    const base = obsidianBaseline();
    const surf = SURFACE_ROOT[current.surface] || {};
    const pairs = ROOT_SYNC_MAP.map(([name, key]) => [name, String(pal[key] || '').toLowerCase()])
      .concat(SURFACE_VARS.map((v) => [v, String(surf[v] || base?.[v] || '').toLowerCase()]))
      .filter(([, hex]) => /^#[0-9a-f]{6}$/.test(hex));
    const sig = pairs.map((p) => p.join('=')).join(',');
    let prev = '';
    try { prev = localStorage.getItem(ROOT_SYNC_KEY) || ''; } catch {}
    if (prev === sig) return;
    const M = getMillennium();
    if (!M) return;
    rootSyncBusy = true;
    try {
      const resolved = await resolveActiveThemeNative(M, getPluginList());
      if (!resolved.ok || resolved.native !== THEME_FOLDER) return;
      const prevMap = Object.fromEntries(prev.split(',').map((p) => p.split('=')));
      for (let i = 0; i < pairs.length; i++) {
        const [color_name, new_color] = pairs[i];
        if (prevMap[color_name] === new_color) continue;
        const raw = await M.callServerMethod('core', 'Core_ChangeColor', { theme: THEME_FOLDER, color_name, new_color, color_type: 5 });
        if (raw == null) return;
        let res = raw;
        try { if (typeof raw === 'string') res = JSON.parse(raw); } catch {}
        if (res && res.success === false) return;
      }
      try { localStorage.setItem(ROOT_SYNC_KEY, sig); } catch {}
    } catch (err) {
      console.warn('[Lyra Studio] RootColors sync', err);
    } finally {
      rootSyncBusy = false;
    }
  }

  function onStorage(e) {
    if (e.key === GAMES_KEY) { applyBackground(); return; }
    if (e.key !== STORAGE_KEY && e.key !== null) return;
    current = readSettings();
    applyToDocument(document, current);
    applyBackground();
    applyFx();
    notify();
    mixBackground();
    checkPlan();
    scheduleRootColorSync();
    if (isMainWindow) scheduleStoreSync();
  }
  window.addEventListener('storage', onStorage);
  applyBackground();
  if (isMainWindow) { applyFx(); noteShape(); window.addEventListener('resize', noteShape); startMix(); watchGameRoute(); linkWeb(); scheduleRootColorSync(2500); scheduleStoreSync(); }

  // ---------- Lazy Studio UI Loader (zero boot cost until first click) ----------
  let uiLoadPromise = null;
  function assetUrl(rel) {
    return SELF_SRC ? new URL(rel, SELF_SRC).href : '';
  }

  function ensureStudioUi() {
    if (typeof window.__AURA_STUDIO_UI__?.open === 'function') {
      return Promise.resolve(window.__AURA_STUDIO_UI__);
    }
    uiLoadPromise ??= new Promise((resolve, reject) => {
      const jsHref = assetUrl('aura-studio-ui.js');
      if (!jsHref) return reject(new Error('Lyra Studio script URL unavailable'));
      const s = document.createElement('script');
      s.src = jsHref;
      s.async = false;
      s.addEventListener('load', () => resolve(window.__AURA_STUDIO_UI__), { once: true });
      s.addEventListener('error', () => {
        uiLoadPromise = null;
        reject(new Error('Failed to load aura-studio-ui.js'));
      }, { once: true });
      (document.head || root).appendChild(s);
    });
    return uiLoadPromise;
  }

  async function openStudio(doc, tab) {
    try {
      const ui = await ensureStudioUi();
      ui?.open?.(doc || document, tab);
    } catch (err) {
      console.warn('[Lyra Studio]', err);
    }
  }

  // ---------- Public Millennium Web Conditions API (window.Millennium.callServerMethod) ----------
  function getMillennium() {
    try {
      if (typeof window.opener?.Millennium?.callServerMethod === 'function') return window.opener.Millennium;
    } catch {}
    try {
      if (typeof window.Millennium?.callServerMethod === 'function') return window.Millennium;
    } catch {}
    return null;
  }

  function getPluginList() {
    try { if (window.opener?.PLUGIN_LIST?.core) return window.opener.PLUGIN_LIST; } catch {}
    try { if (window.PLUGIN_LIST?.core) return window.PLUGIN_LIST; } catch {}
    return null;
  }

  async function resolveActiveThemeNative(M, plist) {
    const cached = plist?.core?.activeTheme?.native;
    if (typeof cached === 'string' && cached) return { ok: true, native: cached };
    const raw = await M.callServerMethod('core', 'Core_GetActiveTheme');
    if (raw == null) return { ok: false, native: '' };
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return { ok: true, native: parsed?.native || '' };
  }

  async function readWebState() {
    const M = getMillennium();
    const values = { ...WEB_DEFAULTS };
    if (!M) return { available: false, activeTheme: '', isAuraActive: false, values };
    try {
      const plist = getPluginList();
      const resolved = await resolveActiveThemeNative(M, plist);
      if (!resolved.ok) return { available: false, activeTheme: '', isAuraActive: false, values };
      const native = resolved.native;
      const isAuraActive = native === THEME_FOLDER;
      const saved = plist?.core?.conditionals?.[native];
      if (saved && typeof saved === 'object') {
        for (const key of Object.keys(WEB_DEFAULTS)) {
          if (typeof saved[key] === 'string' && saved[key]) values[key] = saved[key];
        }
      }
      return { available: true, activeTheme: native, isAuraActive, values };
    } catch {
      return { available: false, activeTheme: '', isAuraActive: false, values };
    }
  }

  async function setWebCondition(condition, newData) {
    if (typeof condition !== 'string' || typeof newData !== 'string' || !Object.prototype.hasOwnProperty.call(WEB_ALLOWED, condition) || !WEB_ALLOWED[condition].has(newData)) {
      return { ok: false, reason: t('disallowed') };
    }
    const M = getMillennium();
    if (!M) return { ok: false, reason: t('apiMissing') };
    try {
      const plist = getPluginList();
      const resolved = await resolveActiveThemeNative(M, plist);
      if (!resolved.ok) return { ok: false, reason: t('apiMissing') };
      const native = resolved.native;
      if (native !== THEME_FOLDER) return { ok: false, reason: t('notActive') };

      const rawRes = await M.callServerMethod('core', 'Core_ChangeCondition', {
        theme: native,
        condition,
        newData,
      });
      if (rawRes == null) return { ok: false, reason: t('apiMissing') };
      const res = typeof rawRes === 'string' ? JSON.parse(rawRes) : rawRes;
      if (res && res.success === false) return { ok: false, reason: res.message || t('saveError') };

      if (plist?.core) {
        if (plist.core.conditionals) {
          plist.core.conditionals[native] ||= {};
          plist.core.conditionals[native][condition] = newData;
        }
        plist.core.ConditionConfigHasChanged = true;
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, reason: String(err?.message || err || t('error')) };
    }
  }

  // Store & Community options live in Millennium, not in this localStorage. STORE_COND is left out: scheduleStoreSync() derives it from the header settings.
  // Resolves to { ok, changed, reason }: changed = something was written, so Steam must restart.
  async function resetWebConditions() {
    const st = await readWebState();
    if (!st.available || !st.isAuraActive) return { ok: true, changed: false };
    let changed = false;
    for (const [condition, value] of Object.entries(WEB_DEFAULTS)) {
      if (condition === STORE_COND || st.values[condition] === value) continue;
      const res = await setWebCondition(condition, value);
      if (!res.ok) return { ok: false, changed, reason: res.reason };
      changed = true;
    }
    return { ok: true, changed };
  }

  window.__AURA_STUDIO__ = {
    LANG,
    PRESETS,
    DEFAULTS,
    WEB_DEFAULTS,
    THEME_FOLDER,
    assetUrl,
    derivePalette,
    comboOf,
    comboOk,
    applyToDocument,
    readWebState,
    setWebCondition,
    get: () => ({ ...current }),
    set: (key, val) => patch({ [key]: val }),
    patch,
    setBgColors,
    addBackgrounds,
    pickBackground,
    readBackgrounds,
    readBackground,
    setCrop,
    windowShape,
    removeBackground,
    listLooks,
    saveLook,
    useLook,
    dropLook,
    gameInfo,
    setGameInfo,
    makeBackup,
    readBackup,
    loadBoxCode,
    loadPublish,
    loadCut,
    checkUpdate,
    installUpdate,
    updateKnown,
    announceUpdate,
    shareCode,
    useCode,
    setSound,
    removeSound,
    playSound,
    stopSound,
    soundOn,
    readSound,
    soundAt,
    reset: () => { save({ ...DEFAULTS }); dropBackground(); dropSound(); return resetWebConditions(); },
    subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    open: openStudio,
  };

  // ---------- Main Window Shortcut (Ctrl+Shift+A) & Millennium Triggers ----------
  const isSettingsHost = isMainWindow || root.classList.contains('MillenniumWindow_Settings');
  const isStudioPopup = /^Lyra Studio$/i.test(document.title || '');

  function onKeyDown(e) {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      openStudio(document);
    }
  }

  let mo = null;
  let injectRaf = 0;

  const SLIDERS_ICON =
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">` +
    `<line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2.2" fill="currentColor"/>` +
    `<line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2.2" fill="currentColor"/>` +
    `<line x1="4" y1="18" x2="20" y2="18"/><circle cx="10" cy="18" r="2.2" fill="currentColor"/>` +
    `</svg>`;

  function makeTriggerButton(doc, label) {
    const btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'aura-studio-trigger';
    btn.dataset.auraStudio = '1';
    btn.innerHTML = `${SLIDERS_ICON}<span>${label}</span>`;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openStudio(btn.ownerDocument);
    });
    return btn;
  }

  const fiberOf = (el) => {
    const k = Object.keys(el).find((x) => x.startsWith('__reactFiber$'));
    return k ? el[k] : null;
  };

  function isActiveTheme(el) {
    for (let f = fiberOf(el), d = 0; f && d < 8; f = f.return, d++) {
      const p = f.memoizedProps;
      if (p && typeof p === 'object' && p.theme && typeof p.theme === 'object' && 'activeTheme' in p)
        return Boolean(p.activeTheme && (p.theme.data?.name === p.activeTheme || p.theme.native === p.activeTheme));
    }
    return Boolean(el.querySelector('.MillenniumThemes_ThemeLabel svg'));
  }

  function injectTriggers() {
    injectRaf = 0;
    for (const item of document.querySelectorAll('.MillenniumThemes_ThemeItem')) {
      const on = isActiveTheme(item);
      if (on !== item.hasAttribute('data-aura-active')) item.toggleAttribute('data-aura-active', on);
    }
    const row = document.querySelector(`.MillenniumThemes_ThemeItem[data-theme-folder-name-on-disk="${CSS.escape(THEME_FOLDER)}"]`);
    if (row && !row.querySelector('[data-aura-studio]')) {
      const btn = makeTriggerButton(row.ownerDocument, t('customizeBtn'));
      const actions =
        row.querySelector('.DialogDropDown, .MillenniumButton, button.SettingsDialogButton')?.parentElement ||
        row.lastElementChild ||
        row;
      if (actions && actions !== row) actions.insertBefore(btn, actions.firstChild);
      else row.appendChild(btn);
    }

    const drawer = document.querySelector('.MillenniumDesktopSidebar_Content');
    if (drawer && !drawer.querySelector('[data-aura-studio]')) {
      const text = drawer.textContent || '';
      if (/Lyra|Aura Expressive|Community Hub Masonry|Masonry Community/i.test(text)) {
        const banner = drawer.ownerDocument.createElement('div');
        banner.className = 'aura-studio-sidebar-banner';
        banner.dataset.auraStudio = 'banner';
        const btn = makeTriggerButton(drawer.ownerDocument, t('openStudioBtn'));
        const hint = drawer.ownerDocument.createElement('div');
        hint.className = 'aura-studio-sidebar-hint';
        hint.textContent = t('sidebarHint');
        banner.append(btn, hint);
        drawer.insertBefore(banner, drawer.firstChild);
      }
    }
  }

  function scheduleInject() {
    if (injectRaf) return;
    injectRaf = requestAnimationFrame(injectTriggers);
  }

  function startHost() {
    if (isStudioPopup || !isSettingsHost || !document.body) return;
    if (isMainWindow) document.addEventListener('keydown', onKeyDown);
    injectTriggers();
    mo = new MutationObserver((records) => {
      for (const r of records) {
        if (r.target instanceof Element && r.target.closest('.MillenniumDesktopSidebar_Content')) {
          scheduleInject();
          return;
        }
        if (!r.addedNodes.length) continue;
        for (const n of r.addedNodes) {
          if (!(n instanceof Element)) continue;
          if (
            n.classList.contains('MillenniumSettings') ||
            n.classList.contains('MillenniumThemes_ThemeItem') ||
            n.classList.contains('MillenniumDesktopSidebar') ||
            n.classList.contains('MillenniumDesktopSidebar_Content') ||
            n.querySelector?.('.MillenniumThemes_ThemeItem, .MillenniumDesktopSidebar_Content')
          ) {
            scheduleInject();
            return;
          }
        }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  if (document.body) startHost();
  else document.addEventListener('DOMContentLoaded', () => {
    applyToDocument(document, current);
    startHost();
  }, { once: true });

  window.__AURA_STUDIO_CLEANUP__ = () => {
    clearTimeout(rootSyncTimer);
    clearTimeout(storeSyncTimer);
    clearTimeout(webTimer);
    clearInterval(mixTimer);
    clearTimeout(shapeTimer);
    disposed = true;
    clearTimeout(gameRouteTimer);
    try { routeStop?.(); } catch {}
    window.__LYRA_FX__?.stop();
    delete window.__LYRA_FX__;
    window.removeEventListener('resize', noteShape);
    webView = null;
    bgWanted = '';
    stopSound();
    soundTalk.close();
    clearBackground();
    if (injectRaf) cancelAnimationFrame(injectRaf);
    mo?.disconnect();
    document.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('storage', onStorage);
    try { window.__AURA_STUDIO_UI__?.close?.(); } catch {}
    delete window.__AURA_STUDIO_UI__;
    document.querySelectorAll('[data-aura-studio]').forEach((el) => el.remove());
  };
})();
