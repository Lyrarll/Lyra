/* ==========================================================================
   [Aura Expressive] Lyra Studio Standalone Popup Window UI (aura-studio-ui.js)
   Opens as a real standalone Steam popup window (works over Library, Store &
   Community — never hidden behind BrowserView!) with graceful overlay fallback.
   ========================================================================== */
(() => {
  'use strict';

  const API = window.__AURA_STUDIO__;
  if (!API) return;

  const LANG = API.LANG === 'de' ? 'de' : 'en';
  const I18N = Object.freeze({
    en: Object.freeze({
      tabAppearance: 'Appearance',
      tabAppearanceSub: 'Color palette, surface depth, header and visual feedback.',
      tabLibrary: 'Library',
      tabLibrarySub: 'Game list position and density, Home Bento dashboard and What’s New shelf.',
      tabWeb: 'Store & Community',
      tabWebTitle: 'Store & Community',
      tabWebSub: 'Frame 0 controls handled natively by Millennium with zero page overhead.',
      tabShortcuts: 'Shortcuts & Info',
      tabShortcutsTitle: 'Shortcuts & Quick Access',
      tabShortcutsSub: 'Quick access to Millennium, Steam Settings and keyboard shortcuts.',
      moodObsidian: 'Midnight · Signature',
      moodCool: 'Neon · Cool',
      moodWarm: 'Warm',
      bgTitle: 'Backgrounds',
      bgDesc: 'Your own pictures or short videos (mp4, webm) behind the whole window, up to 12. They stay on this PC. Store and Community show a video as a picture.',
      bgKw: 'background video moving several picture image wallpaper photo own custom',
      bgChoose: 'Choose files',
      bgAdd: 'Add',
      bgClear: 'Remove all',
      bgFull12: 'All 12 places are taken',
      bgSome: (n) => n === 1 ? '1 file does not work' : `${n} files do not work`,
      bgListTitle: 'Your backgrounds',
      bgListDesc: 'Click one to show it. A video rests while you play a game.',
      bgUse: (n) => `Show background ${n}`,
      bgDrop: (n) => `Remove background ${n}`,
      bgVideo: 'Video',
      bgNone: 'None',
      bgGameTitle: 'Background per game',
      bgGameDesc: 'On a game page the picture of that game becomes the background. In “Your rating” on the page you can give a game one of your own backgrounds instead.',
      bgGameKw: 'background game page library hero picture per game',
      fxSeason: 'Season',
      fxPetals: 'Petals',
      fxLeaves: 'Leaves',
      planTitle: 'Looks by time',
      planDesc: 'Lyra switches to a look by itself at the time you set. While this is in use, backgrounds do not change automatically on top of it.',
      planKw: 'time schedule clock day night look automatic evening',
      planAdd: 'Add a time',
      planTime: 'Time',
      planDrop: 'Remove this time',
      calmTitle: 'Quiet mode',
      calmDesc: 'Hides offers, news, friends in the island and effects. The moon in the island does the same.',
      calmKw: 'quiet calm focus offers news friends effects hide',
      launchTitle: 'Game start animation',
      launchDesc: 'When you start a game, its cover flies to the middle and turns into sparks. It never holds the game up.',
      launchKw: 'launch start game play animation cover sparks particles',
      launchShow: 'Preview',
      restTitle: 'Rest screen',
      restDesc: 'After a few minutes without mouse or keyboard only your background, the effect and a large clock stay. Any movement brings Steam back. Not in Store and Community, and not while you play.',
      restKw: 'rest screensaver idle clock time background screen',
      restMin: (n) => `${n} min`,
      restShow: 'Show now',
      quickTitle: 'Quick search',
      quickDesc: 'A search in the middle for games, friends, looks and commands.',
      keyTitle: 'Keys for the quick search',
      keyDesc: 'Click the button and press the keys you want: Ctrl or Alt with a letter or number, or F1 to F12.',
      keyWait: 'Press keys…',
      keyBad: 'Not possible, try others',
      keyBack: 'Default',
      keyName: (c) => c,
      motionTitle: 'Small animations',
      motionDesc: 'Movement when the island and the search open, when the dice roll and when you point at things.',
      motionKw: 'animation motion movement hover transition dice island',
      restMinTitle: 'Time until the rest screen',
      restMinDesc: 'How long Steam has to be untouched.',
      quickKw: 'search find ctrl k shortcut keyboard command palette',
      updRow: 'Version',
      updLook: 'Looking for a new version …',
      updOk: (v) => `You have the latest version, ${v}.`,
      updNew: (v, h) => `Lyra ${v} is out. You have ${h}. Your settings stay.`,
      updHowUpdater: 'Click, then double-click “Lyra-Updater” in the folder.',
      updHowNone: 'To install it, double-click the “Lyra-Updater” file you were given.',
      updRestart: (v) => `Lyra ${v} is installed. Restart Steam to see it.`,
      updOff: 'GitHub cannot be reached. Check your internet connection.',
      updFail: 'That did not work. Try it on Millennium’s update page.',
      updBusy: 'Installing …',
      updBtn: 'Update',
      updBtnFolder: 'Open updater',
      updBtnWeb: 'Open GitHub',
      updBtnPage: 'Open update page',
      updAgain: 'Check again',
      updBadge: 'Update available',
      backTitle: 'Backup',
      backDesc: 'All of Lyra in one file: settings, looks, notes, pinned games, pictures, videos and sound. Loading a backup replaces what is there now.',
      backKw: 'backup save restore export import file new pc',
      backMake: 'Save backup',
      backLoad: 'Load backup',
      backBusy: 'Working …',
      backDone: 'Saved',
      backFail: 'Did not work',
      backBad: 'Not a Lyra backup',
      backSure: 'Replace everything?',
      backUsed: 'Loaded',
      fxTitle: 'Effect',
      fxDesc: 'Moves over your background. Shows best with a background of your own at “Full” strength. It rests while you play. Store and Community do not show it.',
      fxKw: 'effect snow rain stars fireflies particles animation background',
      fxSnow: 'Snow',
      fxRain: 'Rain',
      fxStars: 'Stars',
      fxFire: 'Fireflies',
      fxLevelTitle: 'Effect strength',
      fxLevelDesc: 'More to the right means more of it.',
      looksTitle: 'Your looks',
      looksDesc: 'Saves colors, layout, effect and the background on screen under a name. Click a look to switch to it. The same name replaces it.',
      looksKw: 'look looks save preset profile switch theme',
      looksName: 'Name of the look',
      looksSave: 'Save current look',
      looksFull: '12 is the limit',
      looksUse: (n) => `Switch to ${n}`,
      looksDrop: (n) => `Delete ${n}`,
      looksSure: 'Delete?',
      looksNew: (n) => `Look ${n}`,
      cropTitle: 'Visible part',
      cropDesc: 'The frame is your Steam window. Drag it to where you want it, pull a corner to zoom in. Every background keeps its own part.',
      cropKw: 'crop cut part position move zoom frame video picture background',
      cropFrame: 'Visible part, move it with the arrow keys',
      cropZoom: 'Zoom',
      cropReset: 'Center',
      bgMixTitle: 'Change automatically',
      bgMixDesc: 'At every Steam start the next one, or spread over the day: the first from 6 in the morning, the others after it.',
      bgMixKw: 'background change automatic rotate day night start slideshow',
      bgMixStart: 'Every start',
      bgMixDay: 'Time of day',
      mindTitle: 'Playtime reminder',
      mindDesc: 'While a game runs, the island shows how long. Lyra can also remind you with a Steam message, again after the same time.',
      mindKw: 'playtime time reminder break hours island',
      mindH: (n) => `${n} h`,
      shareTitle: 'Share your look',
      shareDesc: 'Copies your colors and layout as a short code for friends with Lyra. Pictures, videos and sound are not included.',
      shareKw: 'share look settings export import code friends copy',
      shareCopy: 'Copy code',
      shareCopied: 'Copied',
      shareFail: 'Could not copy',
      useTitle: 'Use a code',
      useDesc: 'Paste a code from a friend. Your own colors and layout are replaced, your backgrounds and your sound stay.',
      usePlace: 'LYRA-…',
      useBtn: 'Apply',
      useBad: 'This code does not work',
      bgChange: 'Change',
      bgRemove: 'Remove',
      bgBusy: 'Loading…',
      bgFail: 'This file does not work',
      bgColorsTitle: 'Colors from the picture',
      bgColorsDesc: 'Lyra uses the main color of your picture for buttons and accents. Turn it off to get your old colors back.',
      bgColorsKw: 'colors automatic picture background accent',
      surfMid: 'Midnight',
      surfOled: 'OLED Pure',
      surfTwi: 'Twilight',
      on: 'On',
      off: 'Off',
      soundPlay: 'Preview',
      bgShowTitle: 'Picture strength',
      bgShowDesc: 'How clearly the picture shows behind the panels.',
      bgSoft: 'Subtle',
      bgStrong: 'Strong',
      bgFull: 'Full',
      soundTitle: 'Welcome sound',
      soundDesc: 'Your own sound when Steam opens. It stays on this PC. Below you set which part of a song plays.',
      soundStop: 'Stop',
      soundCutTitle: 'Part of the song',
      soundCutDesc: 'Drag the bright part to move it, drag its edges to make it longer or shorter. You hear it when you let go.',
      soundCutKw: 'length duration start seconds trim cut part song',
      soundFrom: 'Start',
      soundLong: 'Length',
      soundEnd: 'End',
      soundLess: 'less',
      soundMore: 'more',
      soundKw: 'welcome sound music audio startup song mp3 own custom',
      soundChoose: 'Choose sound',
      soundVolTitle: 'Sound volume',
      soundVolDesc: 'How loud your welcome sound plays.',
      soundLow: 'Quiet',
      soundNormal: 'Normal',
      soundHigh: 'Loud',
      isleTitle: 'Island',
      isleDesc: 'Clock in the title bar, with progress while downloading and your playtime in a game. Click it for downloads, your games, a random game and the current offers. Games from your wishlist come first if your wishlist is public.',
      isleKw: 'random game dice wishlist island clock time games offers sale specials downloads',
      bgBlurTitle: 'Blur the picture',
      bgBlurDesc: 'Softens the picture, which keeps text calmer to read.',
      surfTitle: 'Surface',
      surfDesc: 'Choose the background depth for the client, Library and menus.',
      surfKw: 'surface oled black midnight twilight theme background',
      veilTitle: 'Overlay Backdrop (Shift+Tab)',
      veilDesc: 'Adjust the backdrop opacity over the game. Applies immediately, including OLED and Twilight.',
      veilKw: 'overlay shift tab veil backdrop transparency opacity game',
      veilLight: 'Light',
      veilBalanced: 'Balanced',
      veilDark: 'Dark',
      dockTitle: 'Overlay Deck (Shift+Tab)',
      dockDesc: 'Dock the Shift+Tab command deck (clock, session, playtime, achievements, network, exit) on the left or right side, or keep the classic top bar.',
      dockKw: 'overlay shift tab deck plancia dock side left right top hud telemetry',
      dockTop: 'Top',
      barTitle: 'Bar position',
      barDesc: 'Top is the classic header. Left is a side bar of icons that leaves more height to every page: names show when you point at them.',
      barKw: 'bar position header side left top vertical rail sidebar icons navigation',
      topOnly: 'Only applies to the bar at the top.',
      headerTitle: 'Header',
      headerDesc: 'Labels next to icons in the center capsule. Normal switches to icons only when space runs short.',
      headerKw: 'header capsule labels icons text top bar',
      headerNormal: 'Normal',
      headerIcons: 'Icons only',
      urlTitle: 'URL in Header',
      urlDesc: 'Show or hide the URL bar (with reload and extensions) in the header. Off frees space; Store search moves right. Store changes apply after restarting Steam.',
      urlDescLeft: 'Show or hide the URL bar (with reload and extensions) above web pages.',
      urlKw: 'url address bar header search store hide',
      navTitle: 'Navigation position',
      navDesc: 'Where Store, Library, Community and Profile sit. Left: right after Steam and settings buttons, with URL centered. Center: navigation centered and URL on the left.',
      navKw: 'navigation pills capsule left center position header store library',
      left: 'Left',
      right: 'Right',
      center: 'Center',
      dynTitle: 'Living Game Aura',
      dynDesc: 'Dynamically adapts header accents and glow to the open Library game artwork.',
      dynKw: 'living game aura dynamic colors artwork cover',
      dynAria: 'Dynamic color from game',
      ripTitle: 'Material 3 Ripple Effect',
      ripDesc: 'Soft tactile wave on click for header tabs and dialog buttons.',
      ripKw: 'ripple wave animation click material',
      ripAria: 'Click ripple effect',
      listTitle: 'Game list position',
      listDesc: 'Instantly move the games sidebar to the left or right.',
      listKw: 'game list sidebar left right column',
      densTitle: 'Game list density',
      densDesc: 'Compact uses shorter rows and smaller icons to show about 30% more games. Handy for large libraries.',
      densKw: 'game list compact dense density rows height sidebar small',
      densNormal: 'Normal',
      densCompact: 'Compact',
      homeTitle: 'Library Home Dashboard',
      homeDesc: 'Use the Bento dashboard with stats and Continue, or Steam’s native Home.',
      homeKw: 'home library dashboard bento steam stats',
      newsTitle: '“What’s New” shelf',
      newsDesc: 'Show or hide the updates strip at the top of Library Home.',
      newsKw: 'whats new updates shelf news',
      hidden: 'Hidden',
      visible: 'Visible',
      webAutoTitle: 'Trailer Autoplay (/app/)',
      webAutoDesc: 'Plays the background trailer on game pages, or shows the cover image only.',
      webAutoOn: 'On',
      webAutoCover: 'Cover only',
      webAutoKw: 'trailer autoplay video cover store',
      webBlurTitle: 'Hero Background Blur (/app/)',
      webBlurDesc: 'Keep the Store game background sharp, or soften the trailer and hero artwork with blur.',
      webBlurSharp: 'Sharp',
      webBlurSoft: 'Blurred',
      webBlurKw: 'blur soft sharp background hero video store app',
      webMasonryTitle: 'Community Hub Masonry',
      webMasonryDesc: '4-column Bento grid on Community Hubs, or Steam’s default grid.',
      webMasonryBento: 'Bento 4 col',
      webMasonryGrid: 'Grid',
      webMasonryKw: 'masonry community hub grid bento',
      webPerfTitle: 'Community Chip Performance',
      webPerfDesc: 'Ultra Fast removes the last blurs on Hub and Workshop pages (header and back-to-top button) for lighter scrolling.',
      webPerfBal: 'Balanced',
      webPerfFast: 'Ultra Fast',
      webPerfKw: 'performance blur chip ultra fast workshop hub',
      introTitle: 'Startup animation',
      introDesc: 'A lyre of light in your colors while Steam gets ready. Click or press a key to skip it.',
      introKw: 'startup animation intro lyre strings splash boot',
      introPlay: 'Preview',
      introAria: 'Startup animation',
      curtainTitle: 'Clean start',
      curtainDesc: 'No flash of the plain Steam window. Add -silent to your Steam shortcut: Steam loads hidden and Lyra opens the window when it is ready. With this on, Steam also opens its window when it starts with Windows.',
      curtainKw: 'clean start silent flash startup tray hidden shortcut',
      tabBox: 'Workshop & Artwork',
      tabBoxTitle: 'Workshop and artwork editor',
      tabBoxSub: 'Make the parts for the showcases on your profile from a picture, GIF or video, with frames and effects.',
      tabNews: 'What’s new',
      tabNewsSub: 'What changed in Lyra, release by release.',
      newsLoading: 'Loading…',
      newsError: 'Release notes could not be loaded.',
      kind_new: 'New',
      kind_better: 'Improved',
      kind_fix: 'Fixed',
      brandSub: 'Version 1.4.0 · Studio',
      searchPlaceholder: 'Search settings…',
      resetAll: 'Reset all',
      confirmReset: 'Confirm reset',
      close: 'Close',
      closeTip: 'Close (Esc)',
      colorsPalette: 'Colors & Palette',
      custom: 'Custom',
      customColorTip: 'Choose a custom color',
      customColorTitle: 'Custom color',
      customColorDesc: 'Automatically derives CTA, containers, glow and readable contrast.',
      pickArea: 'Saturation and brightness',
      pickHue: 'Hue',
      pickHex: 'Hex code',
      pickRed: 'Red',
      pickGreen: 'Green',
      pickBlue: 'Blue',
      saving: 'Saving…',
      savedRestart: 'Saved · Restart Steam to apply Web changes',
      saveError: 'Save error',
      saved: 'Saved',
      loadingMillennium: 'Loading Millennium status…',
      apiMissing: 'Millennium API not detected',
      activateTheme: 'Enable Lyra in Millennium to edit Web options',
      directWebOpts: 'Direct Web options (Store & Community)',
      webDescActive: 'Changes are saved directly in Millennium. Restart Steam to apply Web options (Store and Community).',
      webDescInactive: 'You can still manage them in Millennium › Themes › ▾ Edit theme.',
      restartSteam: 'Restart Steam',
      restartSteamDesc: 'Closes Steam and opens it again. Theme changes load this way too.',
      restartConfirm: 'Click again',
      openMillennium: 'Open Millennium',
      webControlsLabel: 'Store & Community Controls',
      quickAccess: 'Quick Access',
      open: 'Open',
      millenniumRowTitle: 'Millennium › Themes & Plugins',
      millenniumRowDesc: 'Manage themes, plugins, Quick CSS and Web options.',
      steamSettingsTitle: 'Steam Settings',
      steamSettingsDesc: 'Account, downloads, interface and display.',
      shortcutsLabel: 'Keyboard shortcuts',
      openStudioTitle: 'Open Lyra Studio',
      openStudioDesc: 'Bring up this window from any Steam page.',
      quickSearchTitle: 'Quick search',
      quickSearchDesc: 'Finds games, friends, looks and commands.',
      searchResults: 'Search results',
      filterFor: (q) => `Active filter for "${q}"`,
      clientSettingsLive: 'Client settings (live)',
      noSettingsFound: 'No settings found.',
      fineTuning: 'Fine tuning',
      layoutDashboard: 'Layout & Dashboard',
    }),
    de: Object.freeze({
      tabAppearance: 'Aussehen',
      tabAppearanceSub: 'Farben, Hintergrund, Leiste und Sound.',
      tabLibrary: 'Bibliothek',
      tabLibrarySub: 'Spieleliste, Startseite der Bibliothek und Neuigkeiten.',
      tabWeb: 'Shop & Community',
      tabWebTitle: 'Shop & Community',
      tabWebSub: 'Einstellungen für die Seiten von Shop und Community. Millennium speichert sie.',
      tabShortcuts: 'Kürzel & Infos',
      tabShortcutsTitle: 'Tastenkürzel & Schnellzugriff',
      tabShortcutsSub: 'Schnell zu Millennium und den Steam-Einstellungen, dazu alle Tastenkürzel.',
      moodObsidian: 'Mitternacht',
      moodCool: 'Kühl',
      moodWarm: 'Warm',
      bgTitle: 'Hintergründe',
      bgDesc: 'Deine eigenen Bilder oder kurzen Videos (mp4, webm) hinter dem ganzen Fenster, bis zu 12. Sie bleiben auf diesem PC. Shop und Community zeigen ein Video als Bild.',
      bgKw: 'hintergrund hintergründe video bewegt mehrere bild foto wallpaper eigenes',
      bgChoose: 'Dateien auswählen',
      bgAdd: 'Hinzufügen',
      bgClear: 'Alle entfernen',
      bgFull12: 'Alle 12 Plätze sind belegt',
      bgSome: (n) => n === 1 ? '1 Datei geht nicht' : `${n} Dateien gehen nicht`,
      bgListTitle: 'Deine Hintergründe',
      bgListDesc: 'Klick einen an, um ihn zu zeigen. Ein Video pausiert, während du spielst.',
      bgUse: (n) => `Hintergrund ${n} zeigen`,
      bgDrop: (n) => `Hintergrund ${n} entfernen`,
      bgVideo: 'Video',
      bgNone: 'Ohne',
      bgGameTitle: 'Hintergrund pro Spiel',
      bgGameDesc: 'Auf der Seite eines Spiels wird dessen Bild zum Hintergrund. Unter „Deine Wertung“ kannst du einem Spiel dort auch einen eigenen Hintergrund geben.',
      bgGameKw: 'hintergrund spiel spieleseite bibliothek bild pro spiel',
      fxSeason: 'Jahreszeit',
      fxPetals: 'Blüten',
      fxLeaves: 'Blätter',
      planTitle: 'Looks nach Uhrzeit',
      planDesc: 'Lyra wechselt zur eingestellten Uhrzeit von selbst zu einem Look. Solange du das nutzt, wechseln die Hintergründe nicht zusätzlich automatisch.',
      planKw: 'uhrzeit zeitplan tag nacht abend look automatisch wechseln',
      planAdd: 'Uhrzeit hinzufügen',
      planTime: 'Uhrzeit',
      planDrop: 'Diese Uhrzeit entfernen',
      calmTitle: 'Ruhemodus',
      calmDesc: 'Blendet Angebote, Neuigkeiten, die Freunde in der Insel und Effekte aus. Der Mond in der Insel macht dasselbe.',
      calmKw: 'ruhe ruhemodus fokus angebote neuigkeiten freunde effekte ausblenden',
      launchTitle: 'Animation beim Spielstart',
      launchDesc: 'Wenn du ein Spiel startest, fliegt sein Bild in die Mitte und löst sich in Funken auf. Das Spiel wartet nicht darauf.',
      launchKw: 'spielstart start spiel starten animation cover funken',
      launchShow: 'Ansehen',
      restTitle: 'Ruhebildschirm',
      restDesc: 'Nach ein paar Minuten ohne Maus und Tastatur bleiben nur dein Hintergrund, der Effekt und eine große Uhr. Jede Bewegung holt Steam zurück. Nicht im Shop, nicht in der Community und nicht, während du spielst.',
      restKw: 'ruhebildschirm bildschirmschoner uhr zeit hintergrund pause',
      restMin: (n) => `${n} Min.`,
      restShow: 'Jetzt zeigen',
      quickTitle: 'Schnellsuche',
      quickDesc: 'Eine Suche in der Mitte für Spiele, Freunde, Looks und Befehle.',
      keyTitle: 'Tasten für die Schnellsuche',
      keyDesc: 'Klick auf den Knopf und drück die Tasten, die du willst: Strg oder Alt mit einem Buchstaben oder einer Zahl, oder F1 bis F12.',
      keyWait: 'Tasten drücken…',
      keyBad: 'Geht nicht, nimm andere',
      keyBack: 'Standard',
      keyName: (c) => c.replace('Ctrl', 'Strg').replace('Shift', 'Umschalt').replace('Space', 'Leertaste'),
      motionTitle: 'Kleine Animationen',
      motionDesc: 'Bewegung, wenn sich Insel und Suche öffnen, wenn der Würfel rollt und wenn du auf etwas zeigst.',
      motionKw: 'animation bewegung animationen würfel insel maus',
      restMinTitle: 'Zeit bis zum Ruhebildschirm',
      restMinDesc: 'So lange muss Steam unberührt sein.',
      quickKw: 'suche suchen finden strg k tastenkürzel tastatur befehl',
      updRow: 'Version',
      updLook: 'Suche nach einer neuen Version …',
      updOk: (v) => `Du hast die neueste Version, ${v}.`,
      updNew: (v, h) => `Lyra ${v} ist da. Du hast ${h}. Deine Einstellungen bleiben.`,
      updHowUpdater: 'Klick auf den Knopf und dann im Ordner doppelt auf „Lyra-Updater“.',
      updHowNone: 'Öffne zum Installieren die Datei „Lyra-Updater“, die du bekommen hast.',
      updRestart: (v) => `Lyra ${v} ist installiert. Starte Steam neu, dann ist alles da.`,
      updOff: 'GitHub ist nicht erreichbar. Prüfe deine Internetverbindung.',
      updFail: 'Das hat nicht geklappt. Versuch es auf der Update-Seite von Millennium.',
      updBusy: 'Wird installiert …',
      updBtn: 'Aktualisieren',
      updBtnFolder: 'Updater öffnen',
      updBtnWeb: 'GitHub öffnen',
      updBtnPage: 'Update-Seite öffnen',
      updAgain: 'Noch einmal prüfen',
      updBadge: 'Update verfügbar',
      backTitle: 'Sicherung',
      backDesc: 'Alles von Lyra in einer Datei: Einstellungen, Looks, Notizen, angeheftete Spiele, Bilder, Videos und Sound. Eine geladene Sicherung ersetzt, was jetzt da ist.',
      backKw: 'sicherung backup speichern wiederherstellen export import datei neuer pc',
      backMake: 'Sicherung speichern',
      backLoad: 'Sicherung laden',
      backBusy: 'Moment …',
      backDone: 'Gespeichert',
      backFail: 'Hat nicht geklappt',
      backBad: 'Keine Lyra-Sicherung',
      backSure: 'Alles ersetzen?',
      backUsed: 'Geladen',
      fxTitle: 'Effekt',
      fxDesc: 'Bewegt sich über deinem Hintergrund. Am besten zu sehen mit eigenem Hintergrund und Stärke „Voll“. Er pausiert, während du spielst. Im Shop und in der Community ist er nicht zu sehen.',
      fxKw: 'effekt effekte schnee regen sterne glühwürmchen animation hintergrund',
      fxSnow: 'Schnee',
      fxRain: 'Regen',
      fxStars: 'Sterne',
      fxFire: 'Glühwürmchen',
      fxLevelTitle: 'Stärke des Effekts',
      fxLevelDesc: 'Weiter rechts heißt mehr davon.',
      looksTitle: 'Deine Looks',
      looksDesc: 'Speichert Farben, Aufbau, Effekt und den gezeigten Hintergrund unter einem Namen. Klick einen Look an, um zu wechseln. Derselbe Name ersetzt ihn.',
      looksKw: 'look looks speichern vorlage profil wechseln design',
      looksName: 'Name des Looks',
      looksSave: 'Look speichern',
      looksFull: 'Mehr als 12 geht nicht',
      looksUse: (n) => `Zu ${n} wechseln`,
      looksDrop: (n) => `${n} löschen`,
      looksSure: 'Löschen?',
      looksNew: (n) => `Look ${n}`,
      cropTitle: 'Ausschnitt',
      cropDesc: 'Der Rahmen ist dein Steam-Fenster. Zieh ihn dahin, wo du ihn haben willst, und zieh an einer Ecke, um näher heranzugehen. Jeder Hintergrund merkt sich seinen eigenen Ausschnitt.',
      cropKw: 'ausschnitt zuschneiden crop position verschieben zoom rahmen video bild hintergrund',
      cropFrame: 'Ausschnitt, mit den Pfeiltasten verschieben',
      cropZoom: 'Zoom',
      cropReset: 'Zurücksetzen',
      bgMixTitle: 'Automatisch wechseln',
      bgMixDesc: 'Bei jedem Steam-Start der nächste oder über den Tag verteilt: der erste ab 6 Uhr morgens, danach die anderen.',
      bgMixKw: 'hintergrund wechseln automatisch tageszeit tag nacht start',
      bgMixStart: 'Bei jedem Start',
      bgMixDay: 'Nach Tageszeit',
      mindTitle: 'Spielzeit-Erinnerung',
      mindDesc: 'Während ein Spiel läuft, zeigt die Insel, wie lange schon. Auf Wunsch erinnert dich Lyra mit einer Steam-Meldung, nach derselben Zeit wieder.',
      mindKw: 'spielzeit zeit erinnerung pause stunden insel',
      mindH: (n) => `${n} Std.`,
      shareTitle: 'Deinen Look teilen',
      shareDesc: 'Kopiert deine Farben und deinen Aufbau als kurzen Code für Freunde, die Lyra haben. Bilder, Videos und Sound sind nicht dabei.',
      shareKw: 'teilen look einstellungen export import code freunde kopieren',
      shareCopy: 'Code kopieren',
      shareCopied: 'Kopiert',
      shareFail: 'Kopieren ging nicht',
      useTitle: 'Code einfügen',
      useDesc: 'Füg den Code von Freunden ein. Er ersetzt deine Farben und deinen Aufbau. Deine Hintergründe und dein Sound bleiben.',
      usePlace: 'LYRA-…',
      useBtn: 'Übernehmen',
      useBad: 'Dieser Code geht nicht',
      bgChange: 'Ändern',
      bgRemove: 'Entfernen',
      bgBusy: 'Lädt…',
      bgFail: 'Diese Datei geht nicht',
      bgColorsTitle: 'Farben aus dem Bild',
      bgColorsDesc: 'Lyra nimmt die Hauptfarbe deines Bilds für Knöpfe und Akzente. Schaltest du es aus, kommen deine alten Farben zurück.',
      bgColorsKw: 'farben automatisch bild hintergrund akzent',
      bgShowTitle: 'Stärke des Bilds',
      bgShowDesc: 'Wie deutlich das Bild hinter den Flächen zu sehen ist.',
      bgSoft: 'Dezent',
      bgStrong: 'Stark',
      bgFull: 'Voll',
      soundTitle: 'Willkommens-Sound',
      soundDesc: 'Dein eigener Sound, wenn Steam aufgeht. Er bleibt auf diesem PC. Darunter stellst du ein, welcher Teil spielt.',
      soundStop: 'Stopp',
      soundCutTitle: 'Teil des Lieds',
      soundCutDesc: 'Zieh den hellen Teil, um ihn zu verschieben. Zieh an den Rändern, um ihn länger oder kürzer zu machen. Beim Loslassen hörst du ihn.',
      soundCutKw: 'länge dauer start sekunden schneiden kürzen lied teil',
      soundFrom: 'Start',
      soundLong: 'Länge',
      soundEnd: 'Ende',
      soundLess: 'weniger',
      soundMore: 'mehr',
      soundKw: 'willkommen sound musik ton start lied song mp3 eigener',
      soundChoose: 'Sound auswählen',
      soundVolTitle: 'Lautstärke',
      soundVolDesc: 'Wie laut dein Willkommens-Sound spielt.',
      soundLow: 'Leise',
      soundNormal: 'Normal',
      soundHigh: 'Laut',
      isleTitle: 'Insel',
      isleDesc: 'Uhr in der Titelleiste, beim Laden mit Fortschritt, im Spiel mit Spielzeit. Ein Klick zeigt Downloads, deine Spiele, ein Zufallsspiel und die Angebote. Spiele von deiner Wunschliste stehen vorn, wenn die Liste öffentlich ist.',
      isleKw: 'zufallsspiel zufall würfel wunschliste insel uhr zeit spiele angebote downloads herunterladen',
      bgBlurTitle: 'Bild weichzeichnen',
      bgBlurDesc: 'Macht das Bild unscharf, damit sich Text ruhiger liest.',
      surfTitle: 'Grundton',
      surfDesc: 'Wie dunkel Fenster, Bibliothek und Menüs sind.',
      surfKw: 'grundton oled schwarz mitternacht dämmerung hintergrund dunkel',
      surfMid: 'Mitternacht',
      surfOled: 'Tiefschwarz',
      surfTwi: 'Dämmerung',
      veilTitle: 'Overlay-Hintergrund (Umschalt+Tab)',
      veilDesc: 'Wie stark das Spiel hinter dem Overlay abgedunkelt wird. Gilt sofort.',
      veilKw: 'overlay umschalt shift tab hintergrund durchsichtig dunkel spiel',
      veilLight: 'Hell',
      veilBalanced: 'Mittel',
      veilDark: 'Dunkel',
      dockTitle: 'Overlay-Leiste (Umschalt+Tab)',
      dockDesc: 'Wo im Overlay die Leiste mit Uhr, Spielzeit, Erfolgen, Netzwerk und Beenden sitzt: links, rechts oder wie früher oben.',
      dockKw: 'overlay umschalt shift tab leiste seite links rechts oben',
      dockTop: 'Oben',
      barTitle: 'Position der Leiste',
      barDesc: 'Oben ist die normale Leiste. Links ist eine schmale Leiste mit Symbolen, die jeder Seite mehr Höhe lässt. Die Namen siehst du, wenn du darauf zeigst.',
      barKw: 'leiste position seite links oben senkrecht symbole navigation',
      topOnly: 'Gilt nur für die Leiste oben.',
      headerTitle: 'Beschriftung',
      headerDesc: 'Namen neben den Symbolen in der Leiste. Bei „Normal“ verschwinden sie nur, wenn der Platz knapp wird.',
      headerKw: 'leiste beschriftung symbole text oben header',
      headerNormal: 'Normal',
      headerIcons: 'Nur Symbole',
      urlTitle: 'Adresse in der Leiste',
      urlDesc: 'Zeigt oder versteckt die Adresse mit Neu laden und Erweiterungen. Aus schafft Platz, die Shop-Suche rückt dann nach rechts. Im Shop gilt es nach einem Steam-Neustart.',
      urlDescLeft: 'Zeigt oder versteckt die Adresse mit Neu laden und Erweiterungen über den Webseiten.',
      urlKw: 'url adresse leiste header suche shop verstecken',
      navTitle: 'Position der Navigation',
      navDesc: 'Wo Shop, Bibliothek, Community und Profil sitzen. Links: gleich neben Steam und den Einstellungen. Mitte: in der Mitte, die Adresse rückt nach links.',
      navKw: 'navigation links mitte position leiste shop bibliothek',
      left: 'Links',
      right: 'Rechts',
      center: 'Mitte',
      on: 'An',
      off: 'Aus',
      dynTitle: 'Farben des Spiels',
      dynDesc: 'Die Leiste leuchtet in den Farben des Spiels, das in der Bibliothek offen ist.',
      dynKw: 'farben spiel dynamisch leuchten cover living game aura',
      dynAria: 'Farben des Spiels',
      ripTitle: 'Welle beim Klicken',
      ripDesc: 'Eine sanfte Welle, wenn du auf Reiter und Knöpfe klickst.',
      ripKw: 'welle klick animation ripple material',
      ripAria: 'Welle beim Klicken',
      listTitle: 'Position der Spieleliste',
      listDesc: 'Schiebt die Liste deiner Spiele nach links oder rechts.',
      listKw: 'spieleliste seite links rechts spalte',
      densTitle: 'Höhe der Spieleliste',
      densDesc: 'Kompakt hat niedrigere Zeilen und kleinere Symbole und zeigt etwa 30 % mehr Spiele. Gut bei vielen Spielen.',
      densKw: 'spieleliste kompakt dicht zeilen höhe klein',
      densNormal: 'Normal',
      densCompact: 'Kompakt',
      homeTitle: 'Startseite der Bibliothek',
      homeDesc: 'Die Startseite von Lyra mit Statistik und „Weiterspielen“ oder die normale von Steam.',
      homeKw: 'startseite bibliothek bento steam statistik',
      newsTitle: 'Reihe „Neuigkeiten“',
      newsDesc: 'Zeigt oder versteckt die Neuigkeiten oben auf der Startseite der Bibliothek.',
      newsKw: 'neuigkeiten updates reihe news',
      hidden: 'Versteckt',
      visible: 'Sichtbar',
      webAutoTitle: 'Trailer automatisch abspielen',
      webAutoDesc: 'Spielt auf Spielseiten im Shop den Trailer im Hintergrund ab oder zeigt nur das Bild.',
      webAutoOn: 'An',
      webAutoCover: 'Nur Bild',
      webAutoKw: 'trailer video automatisch bild shop',
      webBlurTitle: 'Hintergrund der Spielseiten',
      webBlurDesc: 'Lässt Trailer und Bild hinter den Spielseiten im Shop scharf oder zeichnet sie weich.',
      webBlurSharp: 'Scharf',
      webBlurSoft: 'Weich',
      webBlurKw: 'unscharf weich scharf hintergrund video shop',
      webMasonryTitle: 'Raster in der Community',
      webMasonryDesc: 'Vier Spalten auf den Community-Seiten der Spiele oder das normale Raster von Steam.',
      webMasonryBento: '4 Spalten',
      webMasonryGrid: 'Normal',
      webMasonryKw: 'raster spalten community hub',
      webPerfTitle: 'Tempo in der Community',
      webPerfDesc: '„Schnell“ nimmt auf Community- und Workshop-Seiten die letzten Unschärfen weg. Das Scrollen wird leichter.',
      webPerfBal: 'Normal',
      webPerfFast: 'Schnell',
      webPerfKw: 'tempo leistung schnell unschärfe workshop community',
      introTitle: 'Startanimation',
      introDesc: 'Eine Lyra aus Licht in deinen Farben, während Steam lädt. Ein Klick oder eine Taste überspringt sie.',
      introKw: 'start animation intro lyra saiten',
      introPlay: 'Ansehen',
      introAria: 'Startanimation',
      soundPlay: 'Anhören',
      curtainTitle: 'Sauberer Start',
      curtainDesc: 'Kein kurzes Aufblitzen des normalen Steam-Fensters. Häng dafür -silent an deine Steam-Verknüpfung: Steam lädt versteckt, und Lyra öffnet das Fenster, wenn alles fertig ist. Ist das an, öffnet sich Steam auch beim Start mit Windows.',
      curtainKw: 'start sauber silent aufblitzen versteckt verknüpfung',
      tabBox: 'Workshop & Artwork',
      tabBoxTitle: 'Workshop- und Artwork-Editor',
      tabBoxSub: 'Mach aus einem Bild, GIF oder Video die Teile für die Kästen auf deinem Profil, mit Rahmen und Effekten.',
      tabNews: 'Neuigkeiten',
      tabNewsSub: 'Was sich in Lyra geändert hat, Version für Version.',
      newsLoading: 'Lädt…',
      newsError: 'Die Neuigkeiten konnten nicht geladen werden.',
      kind_new: 'Neu',
      kind_better: 'Besser',
      kind_fix: 'Behoben',
      brandSub: 'Version 1.4.0 · Studio',
      searchPlaceholder: 'Einstellungen suchen…',
      resetAll: 'Alles zurücksetzen',
      confirmReset: 'Wirklich zurücksetzen?',
      close: 'Schließen',
      closeTip: 'Schließen (Esc)',
      colorsPalette: 'Farben',
      custom: 'Eigene',
      customColorTip: 'Eigene Farbe auswählen',
      customColorTitle: 'Eigene Farbe',
      customColorDesc: 'Lyra macht daraus passende Farben für Knöpfe, Flächen und Leuchten und achtet darauf, dass Text lesbar bleibt.',
      pickArea: 'Sättigung und Helligkeit',
      pickHue: 'Farbton',
      pickHex: 'Farbcode',
      pickRed: 'Rot',
      pickGreen: 'Grün',
      pickBlue: 'Blau',
      saving: 'Speichert…',
      savedRestart: 'Gespeichert · Gilt nach einem Steam-Neustart',
      saveError: 'Speichern hat nicht geklappt',
      saved: 'Gespeichert',
      loadingMillennium: 'Frage Millennium ab…',
      apiMissing: 'Millennium wurde nicht gefunden',
      activateTheme: 'Schalte Lyra in Millennium ein, um diese Einstellungen zu ändern',
      directWebOpts: 'Shop und Community',
      webDescActive: 'Änderungen werden in Millennium gespeichert. Sie gelten nach einem Steam-Neustart.',
      webDescInactive: 'Du findest sie auch in Millennium › Themes › ▾ Theme bearbeiten.',
      restartSteam: 'Steam neu starten',
      restartSteamDesc: 'Schließt Steam und öffnet es wieder. So werden auch Änderungen am Theme geladen.',
      restartConfirm: 'Nochmal klicken',
      openMillennium: 'Millennium öffnen',
      webControlsLabel: 'Seiten von Shop & Community',
      quickAccess: 'Schnellzugriff',
      open: 'Öffnen',
      millenniumRowTitle: 'Millennium › Themes & Plugins',
      millenniumRowDesc: 'Themes, Plugins, Quick CSS und Web-Einstellungen verwalten.',
      steamSettingsTitle: 'Steam-Einstellungen',
      steamSettingsDesc: 'Account, Downloads, Oberfläche und Anzeige.',
      shortcutsLabel: 'Tastenkürzel',
      openStudioTitle: 'Lyra Studio öffnen',
      openStudioDesc: 'Öffnet dieses Fenster von jeder Steam-Seite aus.',
      quickSearchTitle: 'Schnellsuche',
      quickSearchDesc: 'Findet Spiele, Freunde, Looks und Befehle.',
      searchResults: 'Suchergebnisse',
      filterFor: (q) => `Gesucht: „${q}“`,
      clientSettingsLive: 'Einstellungen (gelten sofort)',
      noSettingsFound: 'Keine Einstellung gefunden.',
      fineTuning: 'Feineinstellungen',
      layoutDashboard: 'Aufbau & Startseite',
    }),
  });
  const t = (k) => I18N[LANG][k] ?? I18N.en[k] ?? k;

  const ICONS = {
    palette: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`,
    library: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="18" rx="2"/><rect x="14" y="3" width="7" height="8" rx="2"/><rect x="14" y="15" width="7" height="6" rx="2"/></svg>`,
    globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
    pencil: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
    layers: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    veil: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M12 7.5 18.5 14"/><path d="M12 12.5 16.5 17"/></svg>`,
    spark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>`,
    ripple: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7" opacity=".6"/><circle cx="12" cy="12" r="10" opacity=".3"/></svg>`,
    sidebar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><line x1="9" y1="3" x2="9" y2="21"/></svg>`,
    home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
    news: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M10 6h8"/><path d="M10 10h8"/><path d="M10 14h5"/></svg>`,
    sliders: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2.2" fill="currentColor"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2.2" fill="currentColor"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="10" cy="18" r="2.2" fill="currentColor"/></svg>`,
    video: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
    grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>`,
    sound: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    key: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/></svg>`,
    lyra: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><defs><linearGradient id="ly-mark-studio" x1="5" y1="1" x2="19" y2="23" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset=".45" style="stop-color:var(--aura-accent,#8fd0ff)"/><stop offset="1" style="stop-color:var(--aura-play-bg,#1f6ae0)"/></linearGradient></defs><g stroke="url(#ly-mark-studio)" stroke-linecap="round"><path d="M12 22C5.6 22 2.9 17.8 3.6 13.6 4.1 10.6 6.5 9 5.5 5.9 5.1 4.7 3.9 4.4 3 5.2M12 22C18.4 22 21.1 17.8 20.4 13.6 19.9 10.6 17.5 9 18.5 5.9 18.9 4.7 20.1 4.4 21 5.2" stroke-width="2"/><path d="M5.6 8.4H18.4" stroke-width="1.6"/><path d="M9 8.8V18.6M12 8.8V19.4M15 8.8V18.6" stroke-width="1.1"/></g><path d="M12 .6C12.3 2.7 12.9 3.3 15 3.6 12.9 3.9 12.3 4.5 12 6.6 11.7 4.5 11.1 3.9 9 3.6 11.1 3.3 11.7 2.7 12 .6Z" fill="#fff"/></svg>`,
  };

  const TABS = [
    { id: 'appearance', label: t('tabAppearance'), title: t('tabAppearance'), sub: t('tabAppearanceSub'), icon: ICONS.palette },
    { id: 'library', label: t('tabLibrary'), title: t('tabLibrary'), sub: t('tabLibrarySub'), icon: ICONS.library },
    { id: 'web', label: t('tabWeb'), title: t('tabWebTitle'), sub: t('tabWebSub'), icon: ICONS.globe },
    { id: 'shortcuts', label: t('tabShortcuts'), title: t('tabShortcutsTitle'), sub: t('tabShortcutsSub'), icon: ICONS.bolt },
    { id: 'box', label: t('tabBox'), title: t('tabBoxTitle'), sub: t('tabBoxSub'), icon: ICONS.grid },
    { id: 'news', label: t('tabNews'), title: t('tabNews'), sub: t('tabNewsSub'), icon: ICONS.spark },
  ];

  const MOODS = [
    { key: 'obsidian', label: t('moodObsidian'), presets: ['vega', 'violet', 'titanium'] },
    { key: 'cool', label: t('moodCool'), presets: ['cyan', 'emerald', 'lime'] },
    { key: 'warm', label: t('moodWarm'), presets: ['rose', 'amber', 'ember'] },
  ];

  // Searchable client setting rows
  const SETTINGS_SPEC = [
    {
      tab: 'looks',
      id: 'looks',
      icon: ICONS.spark,
      title: t('looksTitle'),
      desc: t('looksDesc'),
      keywords: t('looksKw'),
      render: (doc) => makeLooks(doc),
    },
    {
      tab: 'looks',
      id: 'plan',
      when: (cfg) => cfg.plan.length || API.listLooks().length,
      icon: ICONS.spark,
      title: t('planTitle'),
      desc: t('planDesc'),
      keywords: t('planKw'),
      render: (doc, cfg) => makePlan(doc, cfg),
    },
    {
      tab: 'appearance',
      id: 'bg',
      icon: ICONS.layers,
      title: t('bgTitle'),
      desc: t('bgDesc'),
      keywords: t('bgKw'),
      render: (doc, cfg) => makeBackgroundControl(doc, cfg.bgList.length),
    },
    {
      tab: 'appearance',
      id: 'bglist',
      when: (cfg) => cfg.bgList.length,
      icon: ICONS.grid,
      title: t('bgListTitle'),
      desc: t('bgListDesc'),
      keywords: t('bgKw'),
      render: (doc, cfg) => makeBackgroundList(doc, cfg),
    },
    {
      tab: 'appearance',
      id: 'bgcrop',
      when: (cfg) => cfg.bg,
      icon: ICONS.grid,
      title: t('cropTitle'),
      desc: t('cropDesc'),
      keywords: t('cropKw'),
      render: (doc) => makeCropControl(doc),
    },
    {
      tab: 'appearance',
      id: 'bgmix',
      when: (cfg) => cfg.bgList.length > 1,
      icon: ICONS.spark,
      title: t('bgMixTitle'),
      desc: t('bgMixDesc'),
      keywords: t('bgMixKw'),
      render: (doc, cfg) => makeSegmented(doc, [['off', t('off')], ['start', t('bgMixStart')], ['day', t('bgMixDay')]], cfg.bgMix, (v) => API.set('bgMix', v)),
    },
    {
      tab: 'appearance',
      id: 'bgcolors',
      when: (cfg) => cfg.bg,
      icon: ICONS.palette,
      title: t('bgColorsTitle'),
      desc: t('bgColorsDesc'),
      keywords: t('bgColorsKw'),
      render: (doc, cfg) => makeSwitch(doc, cfg.bgColors, (v) => API.setBgColors(v).catch((err) => console.warn('[Lyra Studio] colors', err)), t('bgColorsTitle')),
    },
    {
      tab: 'appearance',
      id: 'bgshow',
      when: (cfg) => cfg.bg,
      icon: ICONS.veil,
      title: t('bgShowTitle'),
      desc: t('bgShowDesc'),
      keywords: t('bgKw'),
      render: (doc, cfg) => makeSegmented(doc, [['soft', t('bgSoft')], ['balanced', t('veilBalanced')], ['strong', t('bgStrong')], ['full', t('bgFull')]], cfg.bgView, (v) => API.set('bgView', v)),
    },
    {
      tab: 'appearance',
      id: 'bgblur',
      when: (cfg) => cfg.bg,
      icon: ICONS.ripple,
      title: t('bgBlurTitle'),
      desc: t('bgBlurDesc'),
      keywords: t('bgKw'),
      render: (doc, cfg) => makeSwitch(doc, cfg.bgBlur, (v) => API.set('bgBlur', v), t('bgBlurTitle')),
    },
    {
      tab: 'appearance',
      id: 'bggame',
      icon: ICONS.layers,
      title: t('bgGameTitle'),
      desc: t('bgGameDesc'),
      keywords: t('bgGameKw'),
      render: (doc, cfg) => makeSwitch(doc, cfg.bgGame, (v) => API.set('bgGame', v), t('bgGameTitle')),
    },
    {
      tab: 'appearance',
      id: 'fx',
      icon: ICONS.spark,
      title: t('fxTitle'),
      desc: t('fxDesc'),
      keywords: t('fxKw'),
      render: (doc, cfg) => {
        const seg = makeSegmented(doc, [['off', t('off')], ['season', t('fxSeason')], ['snow', t('fxSnow')], ['rain', t('fxRain')], ['stars', t('fxStars')], ['fireflies', t('fxFire')], ['petals', t('fxPetals')], ['leaves', t('fxLeaves')]], cfg.fx, (v) => API.set('fx', v));
        seg.classList.add('is-wide');
        return seg;
      },
    },
    {
      tab: 'appearance',
      id: 'fxlevel',
      when: (cfg) => cfg.fx !== 'off',
      icon: ICONS.sliders,
      title: t('fxLevelTitle'),
      desc: t('fxLevelDesc'),
      keywords: t('fxKw'),
      render: (doc, cfg) => makeLevel(doc, cfg.fxLevel, 5, 100, t('fxLevelTitle'), (v) => API.set('fxLevel', v)),
    },
    {
      tab: 'appearance',
      id: 'surface',
      icon: ICONS.layers,
      title: t('surfTitle'),
      desc: t('surfDesc'),
      keywords: t('surfKw'),
      render: (doc, cfg) => makeSegmented(doc, [['obsidian', t('surfMid')], ['oled', t('surfOled')], ['twilight', t('surfTwi')]], cfg.surface, (v) => API.set('surface', v)),
    },
    {
      tab: 'appearance',
      id: 'veil',
      icon: ICONS.veil,
      title: t('veilTitle'),
      desc: t('veilDesc'),
      keywords: t('veilKw'),
      render: (doc, cfg) => makeSegmented(doc, [['light', t('veilLight')], ['balanced', t('veilBalanced')], ['dark', t('veilDark')]], cfg.veil, (v) => API.set('veil', v)),
    },
    {
      tab: 'appearance',
      id: 'ovdock',
      icon: ICONS.layers,
      title: t('dockTitle'),
      desc: t('dockDesc'),
      keywords: t('dockKw'),
      render: (doc, cfg) => makeSegmented(doc, [['left', t('left')], ['right', t('right')], ['top', t('dockTop')]], cfg.ovDock || 'left', (v) => API.set('ovDock', v)),
    },
    {
      tab: 'appearance',
      id: 'bar',
      icon: ICONS.sidebar,
      title: t('barTitle'),
      desc: t('barDesc'),
      keywords: t('barKw'),
      render: (doc, cfg) => makeBarPicker(doc, cfg.bar),
    },
    {
      tab: 'appearance',
      id: 'header',
      topOnly: true,
      icon: ICONS.layers,
      title: t('headerTitle'),
      desc: t('headerDesc'),
      keywords: t('headerKw'),
      render: (doc, cfg) => makeSegmented(doc, [['normal', t('headerNormal')], ['icons', t('headerIcons')]], cfg.header, (v) => API.set('header', v)),
    },
    {
      tab: 'appearance',
      id: 'urlbar',
      icon: ICONS.layers,
      title: t('urlTitle'),
      desc: t('urlDesc'),
      descLeft: t('urlDescLeft'),
      keywords: t('urlKw'),
      render: (doc, cfg) => makeSegmented(doc, [['on', t('on')], ['off', t('off')]], cfg.urlbar, (v) => API.set('urlbar', v)),
    },
    {
      tab: 'appearance',
      id: 'navpos',
      topOnly: true,
      icon: ICONS.layers,
      title: t('navTitle'),
      desc: t('navDesc'),
      keywords: t('navKw'),
      render: (doc, cfg) => makeSegmented(doc, [['left', t('left')], ['center', t('center')]], cfg.nav, (v) => API.set('nav', v)),
    },
    {
      tab: 'appearance',
      id: 'dynamic',
      icon: ICONS.spark,
      title: t('dynTitle'),
      desc: t('dynDesc'),
      keywords: t('dynKw'),
      render: (doc, cfg) => makeSwitch(doc, cfg.dynamic, (v) => API.set('dynamic', v), t('dynAria')),
    },
    {
      tab: 'appearance',
      id: 'ripple',
      icon: ICONS.ripple,
      title: t('ripTitle'),
      desc: t('ripDesc'),
      keywords: t('ripKw'),
      render: (doc, cfg) => makeSwitch(doc, cfg.ripple, (v) => API.set('ripple', v), t('ripAria')),
    },
    {
      tab: 'appearance',
      id: 'intro',
      icon: ICONS.spark,
      title: t('introTitle'),
      desc: t('introDesc'),
      keywords: t('introKw'),
      render: (doc, cfg) => {
        const box = el(doc, 'div', 'aura-control-group');
        box.setAttribute('role', 'group');
        if (window.__PB_INTRO__) {
          const btn = el(doc, 'button', 'aura-action-btn', t('introPlay'));
          btn.type = 'button';
          btn.addEventListener('click', () => window.__PB_INTRO__.play(doc));
          box.appendChild(btn);
        }
        box.appendChild(makeSwitch(doc, cfg.intro !== 'off', (v) => API.set('intro', v ? 'strings' : 'off'), t('introAria')));
        return box;
      },
    },
    {
      tab: 'appearance',
      id: 'sound',
      icon: ICONS.sound,
      title: t('soundTitle'),
      desc: t('soundDesc'),
      keywords: t('soundKw'),
      render: (doc, cfg) => makeSoundControl(doc, cfg),
    },
    {
      tab: 'appearance',
      id: 'soundcut',
      when: (cfg) => cfg.sound,
      icon: ICONS.sound,
      title: t('soundCutTitle'),
      desc: t('soundCutDesc'),
      keywords: t('soundCutKw'),
      render: (doc, cfg) => makeSoundCut(doc, cfg),
    },
    {
      tab: 'appearance',
      id: 'soundvol',
      when: (cfg) => cfg.sound,
      icon: ICONS.sound,
      title: t('soundVolTitle'),
      desc: t('soundVolDesc'),
      keywords: t('soundKw'),
      render: (doc, cfg) => makeSegmented(doc, [['low', t('soundLow')], ['normal', t('soundNormal')], ['high', t('soundHigh')]], cfg.soundVol, (v) => { API.set('soundVol', v); API.playSound().catch(() => {}); }),
    },
    {
      tab: 'appearance',
      id: 'island',
      icon: ICONS.spark,
      title: t('isleTitle'),
      desc: t('isleDesc'),
      keywords: t('isleKw'),
      render: (doc, cfg) => makeSwitch(doc, cfg.island, (v) => API.set('island', v), t('isleTitle')),
    },
    {
      tab: 'appearance',
      id: 'calm',
      icon: ICONS.veil,
      title: t('calmTitle'),
      desc: t('calmDesc'),
      keywords: t('calmKw'),
      render: (doc, cfg) => makeSwitch(doc, cfg.calm, (v) => API.set('calm', v), t('calmTitle')),
    },
    {
      tab: 'appearance',
      id: 'mind',
      when: (cfg) => cfg.island,
      icon: ICONS.spark,
      title: t('mindTitle'),
      desc: t('mindDesc'),
      keywords: t('mindKw'),
      render: (doc, cfg) => makeSegmented(doc, [[0, t('off')], ...[60, 120, 180].map((n) => [n, t('mindH')(n / 60)])], cfg.playMind, (v) => API.set('playMind', v)),
    },
    {
      tab: 'appearance',
      id: 'quick',
      icon: ICONS.spark,
      title: t('quickTitle'),
      desc: t('quickDesc'),
      keywords: t('quickKw'),
      render: (doc, cfg) => makeSwitch(doc, cfg.quick, (v) => API.set('quick', v), t('quickTitle')),
    },
    {
      tab: 'appearance',
      id: 'quickkey',
      when: (cfg) => cfg.quick && Boolean(window.__LYRA_QUICK__),
      icon: ICONS.spark,
      title: t('keyTitle'),
      desc: t('keyDesc'),
      keywords: t('quickKw'),
      render: (doc, cfg) => makeKeyControl(doc, cfg),
    },
    {
      tab: 'appearance',
      id: 'motion',
      icon: ICONS.spark,
      title: t('motionTitle'),
      desc: t('motionDesc'),
      keywords: t('motionKw'),
      render: (doc, cfg) => makeSwitch(doc, cfg.motion, (v) => API.set('motion', v), t('motionTitle')),
    },
    {
      tab: 'appearance',
      id: 'launch',
      icon: ICONS.spark,
      title: t('launchTitle'),
      desc: t('launchDesc'),
      keywords: t('launchKw'),
      render: (doc, cfg) => {
        const box = el(doc, 'div', 'aura-control-group');
        box.setAttribute('role', 'group');
        if (window.__LYRA_MOMENTS__) {
          const btn = el(doc, 'button', 'aura-action-btn', t('launchShow'));
          btn.type = 'button';
          btn.addEventListener('click', () => window.__LYRA_MOMENTS__?.previewLaunch(doc));
          box.appendChild(btn);
        }
        box.appendChild(makeSwitch(doc, cfg.launch, (v) => API.set('launch', v), t('launchTitle')));
        return box;
      },
    },
    {
      tab: 'appearance',
      id: 'rest',
      icon: ICONS.veil,
      title: t('restTitle'),
      desc: t('restDesc'),
      keywords: t('restKw'),
      render: (doc, cfg) => {
        const box = el(doc, 'div', 'aura-control-group');
        box.setAttribute('role', 'group');
        if (window.__LYRA_MOMENTS__) {
          const btn = el(doc, 'button', 'aura-action-btn', t('restShow'));
          btn.type = 'button';
          btn.addEventListener('click', () => window.__LYRA_MOMENTS__?.showRest());
          box.appendChild(btn);
        }
        box.appendChild(makeSwitch(doc, cfg.rest > 0, (v) => API.set('rest', v ? cfg.restMin : 0), t('restTitle')));
        return box;
      },
    },
    {
      tab: 'appearance',
      id: 'restmin',
      when: (cfg) => cfg.rest > 0,
      icon: ICONS.veil,
      title: t('restMinTitle'),
      desc: t('restMinDesc'),
      keywords: t('restKw'),
      render: (doc, cfg) => makeSegmented(doc, [3, 5, 10].map((n) => [n, t('restMin')(n)]), cfg.rest, (v) => API.set('rest', v)),
    },
    {
      tab: 'appearance',
      id: 'share',
      icon: ICONS.palette,
      title: t('shareTitle'),
      desc: t('shareDesc'),
      keywords: t('shareKw'),
      render: (doc) => makeShareControl(doc),
    },
    {
      tab: 'appearance',
      id: 'usecode',
      icon: ICONS.palette,
      title: t('useTitle'),
      desc: t('useDesc'),
      keywords: t('shareKw'),
      render: (doc) => makeCodeControl(doc),
    },
    {
      tab: 'appearance',
      id: 'backup',
      icon: ICONS.layers,
      title: t('backTitle'),
      desc: t('backDesc'),
      keywords: t('backKw'),
      render: (doc) => makeBackupControl(doc),
    },
    {
      tab: 'appearance',
      id: 'curtain',
      icon: ICONS.spark,
      title: t('curtainTitle'),
      desc: t('curtainDesc'),
      keywords: t('curtainKw'),
      render: (doc, cfg) => makeSwitch(doc, cfg.curtain, (v) => API.set('curtain', v), t('curtainTitle')),
    },
    {
      tab: 'library',
      id: 'list',
      icon: ICONS.sidebar,
      title: t('listTitle'),
      desc: t('listDesc'),
      keywords: t('listKw'),
      render: (doc, cfg) => makeSegmented(doc, [['left', t('left')], ['right', t('right')]], cfg.list, (v) => API.set('list', v)),
    },
    {
      tab: 'library',
      id: 'gamelist',
      icon: ICONS.sidebar,
      title: t('densTitle'),
      desc: t('densDesc'),
      keywords: t('densKw'),
      render: (doc, cfg) => makeSegmented(doc, [['normal', t('densNormal')], ['compact', t('densCompact')]], cfg.gameList, (v) => API.set('gameList', v)),
    },
    {
      tab: 'library',
      id: 'home',
      icon: ICONS.home,
      title: t('homeTitle'),
      desc: t('homeDesc'),
      keywords: t('homeKw'),
      render: (doc, cfg) => makeSegmented(doc, [['bento', 'Aura Bento'], ['steam', 'Steam']], cfg.home, (v) => API.set('home', v)),
    },
    {
      tab: 'library',
      id: 'whatsnew',
      icon: ICONS.news,
      title: t('newsTitle'),
      desc: t('newsDesc'),
      keywords: t('newsKw'),
      render: (doc, cfg) => makeSegmented(doc, [['hide', t('hidden')], ['show', t('visible')]], cfg.whatsnew, (v) => API.set('whatsnew', v)),
    },
  ];

  const WEB_ITEMS = [
    {
      condition: 'Trailer Autoplay (/app/)',
      icon: ICONS.video,
      title: t('webAutoTitle'),
      desc: t('webAutoDesc'),
      options: [['On', t('webAutoOn')], ['Cover only', t('webAutoCover')]],
      keywords: t('webAutoKw'),
    },
    {
      condition: 'Hero Background Blur (/app/)',
      icon: ICONS.veil,
      title: t('webBlurTitle'),
      desc: t('webBlurDesc'),
      options: [['Sharp', t('webBlurSharp')], ['Blurred', t('webBlurSoft')]],
      keywords: t('webBlurKw'),
    },
    {
      condition: 'Community Hub Masonry',
      icon: ICONS.grid,
      title: t('webMasonryTitle'),
      desc: t('webMasonryDesc'),
      options: [['Bento 4 columns', t('webMasonryBento')], ['Steam grid', t('webMasonryGrid')]],
      keywords: t('webMasonryKw'),
    },
    {
      condition: 'Community Chip Performance',
      icon: ICONS.bolt,
      title: t('webPerfTitle'),
      desc: t('webPerfDesc'),
      options: [['Balanced', t('webPerfBal')], ['Ultra Fast (no blur)', t('webPerfFast')]],
      keywords: t('webPerfKw'),
    },
  ];

  let popupHandle = null;
  let activeSession = null; // { mode: 'popup'|'overlay', doc, win, destroy }
  let opening = false;

  function el(doc, tag, cls, text) {
    const node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function makeRow(doc, iconHtml, title, desc, control) {
    const row = el(doc, 'div', 'aura-setting-row');
    const left = el(doc, 'div', 'aura-setting-left');
    const tile = el(doc, 'div', 'aura-icon-tile');
    tile.innerHTML = iconHtml;
    const info = el(doc, 'div', 'aura-setting-info');
    info.append(el(doc, 'div', 'aura-setting-title', title));
    if (desc) info.append(el(doc, 'div', 'aura-setting-desc', desc));
    left.append(tile, info);
    row.append(left, control);
    return row;
  }

  // Names the group for screen readers and gives each button a key that stays the same when the page is rebuilt
  function identify(control, id, title) {
    if (control.getAttribute('role') === 'group') control.setAttribute('aria-label', title);
    const buttons = control.matches('button') ? [control] : control.querySelectorAll('button');
    buttons.forEach((btn, i) => { btn.dataset.key = `${id}:${i}`; });
    return control;
  }

  function makeSegmented(doc, options, currentVal, onChange) {
    const box = el(doc, 'div', 'aura-seg');
    box.setAttribute('role', 'group');
    for (const [val, label] of options) {
      const btn = el(doc, 'button', '', label);
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(currentVal === val));
      btn.addEventListener('click', () => onChange(val));
      box.appendChild(btn);
    }
    return box;
  }

  // The button shows the keys; after a click the next key press becomes the new ones (js/lyra-quick.js listens)
  function makeKeyControl(doc, cfg) {
    const box = el(doc, 'div', 'aura-control-group');
    box.setAttribute('role', 'group');
    if (cfg.quickKey !== API.DEFAULTS.quickKey) {
      const back = el(doc, 'button', 'aura-action-btn', t('keyBack'));
      back.type = 'button';
      back.addEventListener('click', () => API.set('quickKey', API.DEFAULTS.quickKey));
      box.appendChild(back);
    }
    const name = t('keyName')(cfg.quickKey);
    const btn = el(doc, 'button', 'aura-action-btn', name);
    btn.type = 'button';
    btn.setAttribute('aria-live', 'polite');
    let on = false;
    btn.addEventListener('click', () => {
      const quick = window.__LYRA_QUICK__;
      if (!quick) return;
      if (on) { quick.stopRecord(); return; }
      on = true;
      btn.textContent = t('keyWait');
      quick.record((keys, done) => {
        if (!done) { btn.textContent = t('keyBad'); return; }
        on = false;
        btn.textContent = name;
        if (keys) API.set('quickKey', keys);
      });
    });
    btn.addEventListener('blur', () => { if (on) window.__LYRA_QUICK__?.stopRecord(); });
    box.appendChild(btn);
    return box;
  }

  // Thumbnails: click to show, x to remove
  function makeBackgroundList(doc, cfg) {
    const box = el(doc, 'div', 'aura-bgs');
    box.setAttribute('role', 'group');
    const urls = (doc.defaultView || window).URL;
    const none = el(doc, 'div', 'aura-bg');
    const plain = el(doc, 'button', 'aura-bg-pick is-none', t('bgNone'));
    plain.type = 'button';
    plain.setAttribute('aria-pressed', String(!cfg.bg));
    plain.addEventListener('click', () => API.pickBackground(''));
    none.appendChild(plain);
    const cells = cfg.bgList.map((id, i) => {
      const cell = el(doc, 'div', 'aura-bg');
      const pick = el(doc, 'button', 'aura-bg-pick');
      pick.type = 'button';
      pick.setAttribute('aria-label', t('bgUse')(i + 1));
      pick.setAttribute('aria-pressed', String(id === cfg.bg));
      pick.addEventListener('click', () => API.pickBackground(id).catch((err) => console.warn('[Lyra Studio] background', err)));
      const drop = el(doc, 'button', 'aura-bg-drop');
      drop.type = 'button';
      drop.innerHTML = ICONS.close;
      drop.title = t('bgRemove');
      drop.setAttribute('aria-label', t('bgDrop')(i + 1));
      drop.addEventListener('click', () => API.removeBackground(id).catch((err) => console.warn('[Lyra Studio] background', err)));
      cell.append(pick, drop);
      box.appendChild(cell);
      return pick;
    });
    box.appendChild(none);
    API.readBackgrounds().then((list) => {
      if (!box.isConnected) return;
      list.forEach((bg, i) => {
        if (!bg.thumb || !cells[i]) return;
        const img = el(doc, 'img');
        img.alt = '';
        img.src = urls.createObjectURL(bg.thumb);
        img.addEventListener('load', () => urls.revokeObjectURL(img.src), { once: true });
        cells[i].appendChild(img);
        if (bg.video) cells[i].appendChild(el(doc, 'span', 'aura-bg-tag', t('bgVideo')));
      });
    }).catch((err) => console.warn('[Lyra Studio] backgrounds', err));
    return box;
  }

  // A slider; the page is not rebuilt while it moves
  function makeLevel(doc, now, min, max, name, onChange) {
    const box = el(doc, 'label', 'aura-crop-zoom aura-level');
    const range = el(doc, 'input');
    Object.assign(range, { type: 'range', min: String(min), max: String(max), step: '1' });
    range.value = String(now);
    range.setAttribute('aria-label', name);
    const value = el(doc, 'b', '', `${now} %`);
    let timer = 0;
    range.addEventListener('input', () => {
      value.textContent = `${range.value} %`;
      timer ||= setTimeout(() => {
        timer = 0;
        savingCut = true;
        try { onChange(Number(range.value)); } finally { savingCut = false; }
      }, 80);
    });
    box.append(range, value);
    return box;
  }

  function makeLooks(doc) {
    const box = el(doc, 'div', 'aura-looks');
    box.setAttribute('role', 'group');
    const looks = API.listLooks();
    const urls = (doc.defaultView || window).URL;
    const grid = el(doc, 'div', 'aura-bgs');
    const cells = looks.map((look) => {
      const cell = el(doc, 'div', 'aura-bg aura-look');
      const pick = el(doc, 'button', 'aura-bg-pick');
      pick.type = 'button';
      pick.setAttribute('aria-label', t('looksUse')(look.name));
      pick.setAttribute('aria-pressed', String(look.on));
      const dots = el(doc, 'span', 'aura-look-dots');
      for (const c of [look.palette.play, look.palette.accent]) dots.appendChild(el(doc, 'i')).style.background = c;
      pick.style.setProperty('--look', look.palette.play);
      pick.append(dots, el(doc, 'span', 'aura-bg-tag', look.name));
      pick.addEventListener('click', () => API.useLook(look.name));
      const drop = el(doc, 'button', 'aura-bg-drop');
      drop.type = 'button';
      drop.innerHTML = ICONS.close;
      drop.title = t('looksDrop')(look.name);
      drop.setAttribute('aria-label', t('looksDrop')(look.name));
      let armed = 0;
      drop.addEventListener('click', () => {
        if (armed) { clearTimeout(armed); API.dropLook(look.name); return; }
        drop.classList.add('is-armed');
        drop.textContent = t('looksSure');
        armed = setTimeout(() => { armed = 0; drop.classList.remove('is-armed'); drop.innerHTML = ICONS.close; }, 3000);
      });
      cell.append(pick, drop);
      grid.appendChild(cell);
      return pick;
    });
    if (looks.some((l) => l.bg)) {
      API.readBackgrounds().then((list) => {
        if (!box.isConnected) return;
        looks.forEach((look, i) => {
          const thumb = list.find((b) => b.id === look.bg)?.thumb;
          if (!thumb) return;
          const img = el(doc, 'img');
          img.alt = '';
          img.src = urls.createObjectURL(thumb);
          img.addEventListener('load', () => urls.revokeObjectURL(img.src), { once: true });
          cells[i].prepend(img);
        });
      }).catch((err) => console.warn('[Lyra Studio] looks', err));
    }
    const row = el(doc, 'div', 'aura-looks-new');
    const input = el(doc, 'input', 'aura-code-input');
    let n = 1;
    while (looks.some((l) => l.name === t('looksNew')(n))) n++;
    Object.assign(input, { type: 'text', maxLength: 32, spellcheck: false, placeholder: t('looksNew')(n) });
    input.setAttribute('aria-label', t('looksName'));
    const btn = el(doc, 'button', 'aura-action-btn is-primary', t('looksSave'));
    btn.type = 'button';
    const store = () => {
      if (API.saveLook(input.value.trim() || t('looksNew')(n))) return; // the page is rebuilt
      btn.textContent = t('looksFull');
      setTimeout(() => { btn.textContent = t('looksSave'); }, 3000);
    };
    btn.addEventListener('click', store);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') store(); });
    row.append(input, btn);
    if (looks.length) box.append(grid);
    box.append(row);
    return box;
  }

  // Up to four times of day, each with one of the saved looks
  function makePlan(doc, cfg) {
    const box = el(doc, 'div', 'aura-plan');
    box.setAttribute('role', 'group');
    const looks = API.listLooks();
    cfg.plan.forEach((entry, i) => {
      const row = el(doc, 'div', 'aura-plan-row');
      const time = el(doc, 'input', 'aura-code-input');
      time.type = 'time';
      time.value = entry.at;
      time.setAttribute('aria-label', t('planTime'));
      const change = (part) => API.set('plan', API.get().plan.map((p, k) => (k === i ? { ...p, ...part } : p)));
      time.addEventListener('change', () => {
        if (!time.value) return;
        savingCut = true; // the field is still being typed in
        try { change({ at: time.value }); } finally { savingCut = false; }
      });
      const seg = makeSegmented(doc, looks.map((l) => [l.name, l.name]), entry.look, (name) => change({ look: name }));
      const drop = el(doc, 'button', 'aura-action-btn', '×');
      drop.type = 'button';
      drop.title = t('planDrop');
      drop.setAttribute('aria-label', t('planDrop'));
      drop.addEventListener('click', () => API.set('plan', API.get().plan.filter((_, k) => k !== i)));
      row.append(time, seg, drop);
      box.appendChild(row);
    });
    if (cfg.plan.length < 4 && looks.length) {
      const add = el(doc, 'button', 'aura-action-btn', t('planAdd'));
      add.type = 'button';
      add.addEventListener('click', () => {
        const plan = API.get().plan;
        const used = plan.map((p) => p.look);
        const at = ['08:00', '20:00', '14:00', '23:00'].find((h) => !plan.some((p) => p.at === h)) || '12:00';
        API.set('plan', [...plan, { at, look: (looks.find((l) => !used.includes(l.name)) || looks[0]).name }]);
      });
      box.appendChild(add);
    }
    return box;
  }

  // Is there a newer Lyra? The button does what is possible here: install through Millennium, open the updater's folder, or restart
  function makeUpdateRow(doc) {
    const btn = el(doc, 'button', 'aura-action-btn', t('updAgain'));
    btn.type = 'button';
    btn.dataset.key = 'update';
    const row = makeRow(doc, ICONS.bolt, t('updRow'), t('updLook'), btn);
    row.classList.add('aura-update-row');
    const text = row.querySelector('.aura-setting-desc');
    text.setAttribute('role', 'status');
    let act = null;
    const show = (msg, label, fn, strong) => {
      text.textContent = msg;
      btn.textContent = label;
      btn.disabled = !fn;
      btn.classList.toggle('is-primary', Boolean(strong));
      act = fn;
    };
    const page = () => {
      const nav = (window.opener?.MILLENNIUM_API ?? window.MILLENNIUM_API)?.Navigation;
      if (typeof nav?.Navigate === 'function') nav.Navigate('/millennium/settings/updates'); else openMillenniumSettings();
    };
    const web = () => {
      const url = 'https://github.com/Lyrarll/Lyra';
      const sys = getSteamClient()?.System;
      if (typeof sys?.OpenInSystemBrowser === 'function') sys.OpenInSystemBrowser(url);
      else getSteamClient()?.['URL']?.ExecuteSteamURL?.(`steam://openurl_external/${url}`);
    };
    const look = async () => {
      show(t('updLook'), t('updAgain'), null);
      try {
        const u = await API.checkUpdate();
        if (u.state === 'restart') return show(t('updRestart')(u.have), t('restartSteam'), restartSteam, true);
        if (u.state === 'current') return show(t('updOk')(u.have), t('updAgain'), look);
        const news = t('updNew')(u.latest, u.have);
        if (u.how === 'millennium') return show(news, t('updBtn'), async () => {
          show(news, t('updBusy'), null, true);
          let ok = false;
          try { ok = await API.installUpdate(u.latest); } catch (err) { console.warn('[Lyra Studio] update', err); }
          if (ok) show(t('updRestart')(u.latest), t('restartSteam'), restartSteam, true);
          else show(t('updFail'), t('updBtnPage'), page);
        }, true);
        if (u.how === 'updater' && typeof getSteamClient()?.System?.OpenLocalDirectoryInSystemExplorer === 'function') {
          return show(`${news} ${t('updHowUpdater')}`, t('updBtnFolder'), () => getSteamClient().System.OpenLocalDirectoryInSystemExplorer(u.folder), true);
        }
        show(`${news} ${t('updHowNone')}`, t('updBtnWeb'), web);
      } catch { show(t('updOff'), t('updAgain'), look); }
    };
    btn.addEventListener('click', () => act?.());
    look();
    return row;
  }

  // Asks where to save; where Steam does not offer that, the file goes to the downloads folder. false: cancelled
  async function saveFile(...args) {
    saving++;
    try { return await askAndSave(...args); } finally { setTimeout(() => { saving--; }, 600); }
  }
  async function askAndSave(win, name, file) {
    let place = null;
    if (typeof win.showSaveFilePicker === 'function') {
      try { place = await win.showSaveFilePicker({ suggestedName: name }); } catch (err) { if (err?.name === 'AbortError') return false; }
    }
    const data = typeof file === 'function' ? await file() : file;
    if (place) {
      const out = await place.createWritable();
      await out.write(data);
      await out.close();
      return true;
    }
    const link = el(win.document, 'a');
    const url = link.href = win.URL.createObjectURL(data);
    link.download = name;
    win.document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => win.URL.revokeObjectURL(url), 120000);
    return true;
  }

  function makeBackupControl(doc) {
    const win = doc.defaultView || window;
    const box = el(doc, 'div', 'aura-control-group');
    box.setAttribute('role', 'group');
    const make = el(doc, 'button', 'aura-action-btn', t('backMake'));
    const load = el(doc, 'button', 'aura-action-btn', t('backLoad'));
    make.type = load.type = 'button';
    const input = el(doc, 'input');
    input.type = 'file';
    input.accept = '.lyra';
    input.style.display = 'none';
    const tell = (btn, text, back) => { btn.disabled = false; btn.textContent = text; setTimeout(() => { btn.textContent = back; }, 3500); };
    make.addEventListener('click', async () => {
      const d = new Date();
      const name = `Lyra-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.lyra`;
      make.disabled = true;
      make.textContent = t('backBusy');
      try {
        if (!await saveFile(win, name, API.makeBackup)) { make.disabled = false; make.textContent = t('backMake'); return; }
        tell(make, t('backDone'), t('backMake'));
      } catch (err) {
        console.warn('[Lyra Studio] backup', err);
        tell(make, t('backFail'), t('backMake'));
      }
    });
    let ready = null;
    let armed = 0;
    const calmDown = () => { clearTimeout(armed); ready = null; load.classList.remove('is-primary'); load.textContent = t('backLoad'); };
    load.addEventListener('click', async () => {
      if (!ready) { input.value = ''; choosing = true; input.click(); return; }
      const { use } = ready;
      calmDown();
      load.disabled = true;
      load.textContent = t('backBusy');
      try { await use(); tell(load, t('backUsed'), t('backLoad')); } catch (err) {
        console.warn('[Lyra Studio] backup', err);
        tell(load, t('backFail'), t('backLoad'));
      }
    });
    input.addEventListener('change', async () => {
      if (!input.files?.[0]) return;
      try {
        ready = await API.readBackup(input.files[0]);
        load.textContent = t('backSure');
        load.classList.add('is-primary');
        armed = setTimeout(calmDown, 10000);
      } catch (err) {
        console.warn('[Lyra Studio] backup', err);
        tell(load, t('backBad'), t('backLoad'));
      }
    });
    box.append(input, make, load);
    return box;
  }

  // The whole picture or video with a frame in the shape of the Steam window: what is inside the frame is the background
  function makeCropControl(doc) {
    const win = doc.defaultView || window;
    const box = el(doc, 'div', 'aura-crop');
    box.setAttribute('role', 'group');
    const stage = el(doc, 'div', 'aura-crop-stage');
    const frame = el(doc, 'div', 'aura-crop-frame');
    frame.tabIndex = 0;
    frame.setAttribute('role', 'group');
    frame.setAttribute('aria-label', t('cropFrame'));
    for (const c of ['nw', 'ne', 'sw', 'se']) frame.appendChild(el(doc, 'i', `is-${c}`)).dataset.corner = c;
    stage.appendChild(frame);
    const foot = el(doc, 'div', 'aura-crop-foot');
    const zoom = el(doc, 'label', 'aura-crop-zoom');
    const range = el(doc, 'input');
    Object.assign(range, { type: 'range', min: '1', max: '4', step: '0.01' });
    const value = el(doc, 'b');
    zoom.append(el(doc, 'span', '', t('cropZoom')), range, value);
    const reset = el(doc, 'button', 'aura-action-btn', t('cropReset'));
    reset.type = 'button';
    foot.append(zoom, reset);
    box.append(stage, foot);

    let id = '';
    let [x, y, z] = [0.5, 0.5, 1];
    let [baseW, baseH] = [1, 1]; // share of the picture the window shows at zoom 1
    const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
    const draw = () => {
      const [w, h] = [baseW / z, baseH / z];
      Object.assign(frame.style, { width: `${w * 100}%`, height: `${h * 100}%`, left: `${x * (1 - w) * 100}%`, top: `${y * (1 - h) * 100}%` });
      range.value = String(z);
      value.textContent = `${Math.round(z * 100)} %`;
    };
    // The window behind follows while dragging, but not at every single step
    let timer = 0;
    const store = () => {
      timer = 0;
      if (!id) return;
      savingCut = true;
      try { API.setCrop(id, [x, y, z]); } finally { savingCut = false; }
    };
    const change = () => { draw(); timer ||= setTimeout(store, 80); };
    const middle = () => { const [w, h] = [baseW / z, baseH / z]; return [x * (1 - w) + w / 2, y * (1 - h) + h / 2]; };
    // Puts the middle of the frame there; an axis without room stays centred
    const aim = (cx, cy) => {
      const [w, h] = [baseW / z, baseH / z];
      x = w > 0.999 ? 0.5 : clamp((cx - w / 2) / (1 - w), 0, 1);
      y = h > 0.999 ? 0.5 : clamp((cy - h / 2) / (1 - h), 0, 1);
    };
    const scale = (next, at = middle()) => { z = clamp(next, 1, 4); aim(...at); change(); };

    stage.addEventListener('pointerdown', (e) => {
      if (!id || e.button !== 0) return;
      e.preventDefault();
      frame.focus({ preventScroll: true });
      const r = stage.getBoundingClientRect();
      const at = (ev) => [(ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height];
      const corner = e.target.dataset?.corner;
      const start = at(e);
      let from = middle();
      if (!corner && !frame.contains(e.target)) { aim(...start); from = middle(); change(); } // beside the frame: it jumps there
      // A corner resizes: the opposite one stays where it is
      const [w0, h0] = [baseW / z, baseH / z];
      const dir = corner && [corner[1] === 'e' ? 1 : -1, corner[0] === 's' ? 1 : -1];
      const fix = dir && [from[0] - (dir[0] * w0) / 2, from[1] - (dir[1] * h0) / 2];
      const room = dir && Math.min((dir[0] > 0 ? 1 - fix[0] : fix[0]) / baseW, (dir[1] > 0 ? 1 - fix[1] : fix[1]) / baseH);
      const move = (ev) => {
        const p = at(ev);
        if (dir) {
          const k = Math.min(room, Math.max(((p[0] - fix[0]) * dir[0]) / baseW, ((p[1] - fix[1]) * dir[1]) / baseH));
          z = clamp(1 / Math.max(k, 0.25), 1, 4);
          aim(fix[0] + (dir[0] * baseW) / z / 2, fix[1] + (dir[1] * baseH) / z / 2);
        } else aim(from[0] + p[0] - start[0], from[1] + p[1] - start[1]);
        change();
      };
      const end = () => {
        stage.removeEventListener('pointermove', move);
        stage.removeEventListener('pointerup', end);
        stage.removeEventListener('pointercancel', end);
        stage.classList.remove('is-moving');
      };
      try { stage.setPointerCapture(e.pointerId); } catch {}
      stage.classList.add('is-moving');
      stage.addEventListener('pointermove', move);
      stage.addEventListener('pointerup', end);
      stage.addEventListener('pointercancel', end);
    });
    frame.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -0.02], ArrowDown: [0, 0.02] }[e.key];
      if (step) { const m = middle(); aim(m[0] + step[0], m[1] + step[1]); change(); }
      else if (e.key === '+' || e.key === '-') scale(z * (e.key === '+' ? 1.08 : 1 / 1.08));
      else return;
      e.preventDefault();
    });
    range.addEventListener('input', () => scale(Number(range.value)));
    reset.addEventListener('click', () => { [x, y, z] = [0.5, 0.5, 1]; change(); });

    API.readBackground().then(async (bg) => {
      if (!bg || !box.isConnected) return;
      const url = win.URL.createObjectURL(bg.blob);
      const pic = el(doc, bg.video ? 'video' : 'img');
      const sized = new Promise((resolve, reject) => {
        pic.addEventListener(bg.video ? 'loadedmetadata' : 'load', resolve, { once: true });
        pic.addEventListener('error', () => reject(new Error('not playable')), { once: true });
      });
      if (bg.video) Object.assign(pic, { muted: true, loop: true, autoplay: true, playsInline: true });
      else pic.alt = '';
      pic.draggable = false;
      pic.src = url;
      // The row is rebuilt on changes: free the file once this copy has left the page
      const tidy = setInterval(() => {
        if (box.isConnected) return;
        clearInterval(tidy);
        if (bg.video) { pic.pause(); pic.removeAttribute('src'); pic.load(); }
        URL.revokeObjectURL(url);
      }, 3000);
      await sized;
      const shape = bg.video ? pic.videoWidth / pic.videoHeight : pic.naturalWidth / pic.naturalHeight;
      const windowIs = API.windowShape();
      [baseW, baseH] = [Math.min(1, windowIs / shape), Math.min(1, shape / windowIs)];
      [x, y, z] = bg.crop;
      id = bg.id;
      stage.style.aspectRatio = String(shape);
      stage.style.maxWidth = `${Math.round(300 * shape)}px`; // upright films stay low enough to see at once
      stage.prepend(pic);
      box.classList.add('is-ready');
      draw();
    }).catch((err) => console.warn('[Lyra Studio] crop', err));
    return box;
  }

  function makeShareControl(doc) {
    const btn = el(doc, 'button', 'aura-action-btn', t('shareCopy'));
    btn.type = 'button';
    btn.addEventListener('click', async () => {
      let ok = true;
      try { await (doc.defaultView || window).navigator.clipboard.writeText(API.shareCode()); } catch (err) { ok = false; console.warn('[Lyra Studio] copy', err); }
      btn.textContent = t(ok ? 'shareCopied' : 'shareFail');
      setTimeout(() => { btn.textContent = t('shareCopy'); }, 2500);
    });
    return btn;
  }

  function makeCodeControl(doc) {
    const box = el(doc, 'div', 'aura-control-group');
    box.setAttribute('role', 'group');
    const input = el(doc, 'input', 'aura-code-input');
    Object.assign(input, { type: 'text', placeholder: t('usePlace'), spellcheck: false });
    input.setAttribute('aria-label', t('useTitle'));
    const btn = el(doc, 'button', 'aura-action-btn', t('useBtn'));
    btn.type = 'button';
    const use = () => {
      if (!input.value.trim() || API.useCode(input.value)) return; // applied: the page is rebuilt
      btn.textContent = t('useBad');
      setTimeout(() => { btn.textContent = t('useBtn'); }, 3000);
    };
    btn.addEventListener('click', use);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') use(); });
    box.append(input, btn);
    return box;
  }

  let bgNote = ''; // shown on the button after it was rebuilt
  function makeBackgroundControl(doc, active) {
    const box = el(doc, 'div', 'aura-control-group');
    box.setAttribute('role', 'group');
    const input = el(doc, 'input');
    input.type = 'file';
    input.accept = '.jpg,.jpeg,.png,.webp,.gif,.bmp,.avif,.mp4,.m4v,.webm';
    input.multiple = true;
    input.style.display = 'none';
    const label = t(active >= 12 ? 'bgFull12' : active ? 'bgAdd' : 'bgChoose');
    const pick = el(doc, 'button', active ? 'aura-action-btn' : 'aura-action-btn is-primary', bgNote || label);
    if (bgNote) { bgNote = ''; setTimeout(() => { pick.textContent = label; }, 3500); }
    pick.type = 'button';
    pick.disabled = active >= 12;
    pick.addEventListener('click', () => { input.value = ''; choosing = true; input.click(); });
    input.addEventListener('change', async () => {
      const files = [...(input.files || [])];
      if (!files.length) return;
      pick.disabled = true;
      pick.textContent = t('bgBusy');
      try {
        const { failed } = await API.addBackgrounds(files); // rebuilds this row
        if (failed) { bgNote = t('bgSome')(failed); API.patch({}); }
      } catch (err) {
        console.warn('[Lyra Studio] background', err);
        pick.disabled = false;
        pick.textContent = t('bgFail');
        setTimeout(() => { pick.textContent = label; }, 3500);
      }
    });
    box.append(input, pick);
    if (active) {
      const drop = el(doc, 'button', 'aura-action-btn', t(active > 1 ? 'bgClear' : 'bgRemove'));
      drop.type = 'button';
      drop.addEventListener('click', () => API.removeBackground());
      box.appendChild(drop);
    }
    return box;
  }

  function makeSoundControl(doc, cfg) {
    const box = el(doc, 'div', 'aura-control-group');
    box.setAttribute('role', 'group');
    const input = el(doc, 'input');
    input.type = 'file';
    input.accept = '.mp3,.wav,.ogg,.oga,.opus,.m4a,.aac,.flac,.webm';
    input.style.display = 'none';
    const label = t(cfg.sound ? 'bgChange' : 'soundChoose');
    const pick = el(doc, 'button', cfg.sound ? 'aura-action-btn' : 'aura-action-btn is-primary', label);
    pick.type = 'button';
    pick.addEventListener('click', () => { input.value = ''; choosing = true; input.click(); });
    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file) return;
      pick.disabled = true;
      pick.textContent = t('bgBusy');
      try {
        await API.setSound(file); // rebuilds this row
        previewed = true;
        await API.playSound();
      } catch (err) {
        console.warn('[Lyra Studio] sound', err);
        pick.disabled = false;
        pick.textContent = t('bgFail');
        setTimeout(() => { pick.textContent = label; }, 3500);
      }
    });
    box.append(input);
    if (cfg.sound) {
      const play = el(doc, 'button', 'aura-action-btn', t('soundPlay'));
      play.type = 'button';
      play.title = cfg.soundName;
      const show = () => { play.textContent = t(API.soundOn() ? 'soundStop' : 'soundPlay'); };
      show();
      // The row is rebuilt on changes: a button that has left the page stops listening
      const onSound = () => { if (play.isConnected) show(); else window.removeEventListener('lyra-sound', onSound); };
      setTimeout(() => { show(); window.addEventListener('lyra-sound', onSound); }, 0);
      play.addEventListener('click', () => {
        previewed = true;
        if (API.soundOn()) API.stopSound();
        else API.playSound().catch((err) => console.warn('[Lyra Studio] sound', err));
      });
      box.append(play);
    }
    box.append(pick);
    if (cfg.sound) {
      const drop = el(doc, 'button', 'aura-action-btn', t('bgRemove'));
      drop.type = 'button';
      drop.addEventListener('click', () => API.removeSound());
      box.appendChild(drop);
    }
    return box;
  }

  const clockText = (s) => {
    const n = Math.round(s * 10);
    return `${Math.floor(n / 600)}:${String(Math.floor((n % 600) / 10)).padStart(2, '0')}${n % 10 ? `.${n % 10}` : ''}`;
  };
  // "1:05", "65", "1:05.5" or "1:05,5" to seconds; NaN for anything else
  const readClock = (text) => {
    const m = /^\s*(?:(\d+):)?(\d+(?:[.,]\d+)?)\s*s?\s*$/.exec(text);
    return m ? Number(m[1] || 0) * 60 + Number(m[2].replace(',', '.')) : NaN;
  };
  let savingCut = false; // our own change: the page stays as it is
  let previewed = false; // a sound started here stops with the Studio

  // The whole song as a strip with the part that plays marked in it: drag the part, drag its edges, or type the times
  function makeSoundCut(doc, cfg) {
    const win = doc.defaultView || window;
    const box = el(doc, 'div', 'aura-cut is-loading');
    const wave = el(doc, 'div', 'aura-wave');
    const canvas = el(doc, 'canvas');
    const part = el(doc, 'div', 'aura-wave-part');
    const needle = el(doc, 'i', 'aura-wave-needle');
    const edge = (side, name) => {
      const n = el(doc, 'div', `aura-wave-edge is-${side}`);
      n.tabIndex = 0;
      n.setAttribute('role', 'slider');
      n.setAttribute('aria-label', name);
      part.appendChild(n);
      return n;
    };
    const left = edge('left', t('soundFrom'));
    const right = edge('right', t('soundEnd'));
    wave.append(canvas, part, needle);
    const foot = el(doc, 'div', 'aura-cut-foot');
    const range = el(doc, 'output', 'aura-cut-range');
    box.append(wave, foot);

    const MIN = 1;
    const STEP = 0.5;
    let total = 0;
    let peaks = null;
    let from = cfg.soundStart;
    let long = cfg.soundLen;
    const round = (s) => Math.round(s * 10) / 10;
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

    function paint() {
      const w = wave.clientWidth, h = wave.clientHeight;
      if (!w || !total) return;
      const k = win.devicePixelRatio || 1;
      if (canvas.width !== Math.round(w * k)) { canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); }
      const ctx = canvas.getContext('2d');
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const n = Math.max(1, Math.floor(w / 4));
      const accent = win.getComputedStyle(wave).color;
      for (let i = 0; i < n; i++) {
        const at = ((i + 0.5) / n) * total;
        const p = peaks ? peaks[Math.min(peaks.length - 1, Math.floor(((i + 0.5) / n) * peaks.length))] : 0.35;
        const bar = Math.max(3, p * (h - 14));
        ctx.fillStyle = at >= from && at <= from + long ? accent : 'rgba(255, 255, 255, 0.24)';
        ctx.fillRect(i * (w / n) + 0.5, (h - bar) / 2, 2.5, bar);
      }
    }
    function draw() {
      part.style.left = `${(from / total) * 100}%`;
      part.style.width = `${(long / total) * 100}%`;
      for (const [n, v, lo, hi] of [[left, from, 0, from + long - MIN], [right, from + long, from + MIN, total]]) {
        n.setAttribute('aria-valuemin', String(round(lo)));
        n.setAttribute('aria-valuemax', String(round(hi)));
        n.setAttribute('aria-valuenow', String(round(v)));
        n.setAttribute('aria-valuetext', clockText(v));
      }
      range.textContent = `${clockText(from)} – ${clockText(from + long)} / ${clockText(total)}`;
      for (const f of [startField, longField]) if (doc.activeElement !== f.input) f.show();
      paint();
    }
    // Moves the part; it always stays inside the song
    function set(nextFrom, nextLong) {
      long = round(clamp(nextLong, Math.min(MIN, total), total));
      from = round(clamp(nextFrom, 0, Math.max(0, total - long)));
      draw();
    }
    let playTimer = 0;
    function save(end) {
      savingCut = true;
      try { API.patch({ soundStart: from, soundLen: long }); } finally { savingCut = false; }
      win.clearTimeout(playTimer);
      // After a change at the end, hear the end
      const tail = end && long > 5 ? { from: from + long - 4, long: 4 } : undefined;
      playTimer = win.setTimeout(() => {
        if (!box.isConnected) return;
        previewed = true;
        API.playSound(tail).catch((err) => console.warn('[Lyra Studio] sound', err));
      }, 300);
    }
    const quiet = () => { win.clearTimeout(playTimer); if (API.soundOn()) API.stopSound(); };

    function field(name, get, put, atEnd) {
      const cell = el(doc, 'div', 'aura-cut-field');
      const input = el(doc, 'input');
      Object.assign(input, { type: 'text', spellcheck: false, autocomplete: 'off' });
      input.setAttribute('aria-label', name);
      const show = () => { input.value = clockText(get()); };
      const step = (sign) => {
        const btn = el(doc, 'button', '', sign < 0 ? '−' : '+');
        btn.type = 'button';
        btn.setAttribute('aria-label', `${name}: ${t(sign < 0 ? 'soundLess' : 'soundMore')}`);
        const go = () => put(round(get() + sign * STEP));
        let hold = 0;
        const stop = () => { if (!hold) return; win.clearTimeout(hold); hold = 0; save(atEnd); };
        btn.addEventListener('pointerdown', (e) => {
          if (e.button || !total) return;
          btn.setPointerCapture(e.pointerId);
          quiet();
          go();
          const again = () => { go(); hold = win.setTimeout(again, 70); };
          hold = win.setTimeout(again, 400);
        });
        btn.addEventListener('pointerup', stop);
        btn.addEventListener('lostpointercapture', stop);
        btn.addEventListener('click', (e) => { if (!e.detail && total) { go(); save(atEnd); } }); // keyboard
        return btn;
      };
      const take = () => {
        const v = readClock(input.value);
        if (total && Number.isFinite(v) && round(v) !== round(get())) { put(v); save(atEnd); }
        show();
      };
      input.addEventListener('focus', () => input.select());
      input.addEventListener('blur', take);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { take(); input.select(); return; }
        if (!total || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
        e.preventDefault();
        put(round(get() + (e.key === 'ArrowUp' ? STEP : -STEP)));
        show();
        save(atEnd);
      });
      cell.append(el(doc, 'span', '', name), step(-1), input, step(1));
      return { cell, input, show };
    }
    const startField = field(t('soundFrom'), () => from, (v) => set(v, long), false);
    const longField = field(t('soundLong'), () => long, (v) => set(from, Math.min(v, total - from)), true);
    foot.append(startField.cell, longField.cell, range);

    const moveLeft = (to) => { const end = from + long; const at = clamp(to, 0, end - MIN); set(at, end - at); };
    const moveRight = (to) => set(from, clamp(to, from + MIN, total) - from);
    for (const [n, go] of [[left, (d) => moveLeft(from + d)], [right, (d) => moveRight(from + long + d)]]) {
      n.addEventListener('keydown', (e) => {
        const d = { ArrowLeft: -STEP, ArrowDown: -STEP, ArrowRight: STEP, ArrowUp: STEP, PageDown: -5, PageUp: 5 }[e.key];
        if (!d || !total) return;
        e.preventDefault();
        go(d);
        save(n === right);
      });
    }
    wave.addEventListener('pointerdown', (e) => {
      if (e.button || !total) return;
      e.preventDefault();
      doc.activeElement?.blur?.();
      quiet();
      const r = wave.getBoundingClientRect();
      const timeAt = (x) => ((x - r.left) / r.width) * total;
      const what = e.target === left ? 'left' : e.target === right ? 'right' : 'part';
      // A press beside the part brings its start there
      if (what === 'part' && e.target !== part) set(timeAt(e.clientX), long);
      const grab = timeAt(e.clientX) - (what === 'right' ? from + long : from);
      wave.setPointerCapture(e.pointerId);
      box.dataset.drag = what;
      const move = (ev) => {
        const at = timeAt(ev.clientX) - grab;
        if (what === 'left') moveLeft(at); else if (what === 'right') moveRight(at); else set(at, long);
      };
      const done = () => {
        wave.removeEventListener('pointermove', move);
        wave.removeEventListener('lostpointercapture', done);
        delete box.dataset.drag;
        save(what === 'right');
      };
      wave.addEventListener('pointermove', move);
      wave.addEventListener('lostpointercapture', done); // also after pointerup
    });

    // The needle runs along while the song plays
    let seen = false;
    const run = win.setInterval(() => {
      if (!box.isConnected) { if (seen) { win.clearInterval(run); size.disconnect(); } return; }
      seen = true;
      const at = API.soundAt();
      needle.hidden = at < 0 || !total;
      if (!needle.hidden) needle.style.left = `${Math.min(100, (at / total) * 100)}%`;
    }, 50);
    needle.hidden = true;
    const size = new win.ResizeObserver(paint);
    size.observe(wave);

    API.readSound().then((info) => {
      total = Math.floor(info.length * 10) / 10;
      peaks = info.peaks;
      box.classList.remove('is-loading');
      if (total < 2) { total = 0; box.classList.add('is-off'); return; }
      set(from, long);
    }).catch((err) => console.warn('[Lyra Studio] sound', err));
    return box;
  }

  // Two small drawings of the window: bar at the top, bar on the left
  function makeBarPicker(doc, current) {
    const box = el(doc, 'div', 'aura-bar-pick');
    box.setAttribute('role', 'group');
    for (const [val, label] of [['top', t('dockTop')], ['left', t('left')]]) {
      const btn = el(doc, 'button', `is-${val}`);
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(current === val));
      const view = el(doc, 'span', 'aura-bar-view');
      const bar = el(doc, 'span', 'aura-bar-line');
      bar.append(el(doc, 'i'), el(doc, 'i'), el(doc, 'i'));
      view.append(bar, el(doc, 'span', 'aura-bar-list'), el(doc, 'span', 'aura-bar-page'));
      btn.append(view, el(doc, 'span', 'aura-bar-name', label));
      btn.addEventListener('click', () => API.set('bar', val));
      box.appendChild(btn);
    }
    return box;
  }

  function normSearch(str) {
    return String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  // Greys have no hue and black has no saturation: keep the previous ones so the handles do not jump
  function hexToHsv(hex, prev) {
    const n = parseInt(hex.slice(1), 16);
    const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const max = Math.max(r, g, b);
    const d = max - Math.min(r, g, b);
    const h = !d ? prev.h : 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
    return { h, s: max ? d / max : prev.s, v: max / 255, hex };
  }

  function rgbToHex(rgb) {
    return `#${rgb.map((x) => x.toString(16).padStart(2, '0')).join('')}`;
  }

  function hsvToHex(h, s, v) {
    return rgbToHex([5, 3, 1].map((n) => {
      const k = (n + h / 60) % 6;
      return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))));
    }));
  }

  function makeSwitch(doc, checked, onChange, label) {
    const btn = el(doc, 'button', 'aura-switch');
    btn.type = 'button';
    btn.setAttribute('role', 'switch');
    btn.setAttribute('aria-checked', String(!!checked));
    if (label) btn.setAttribute('aria-label', label);
    btn.addEventListener('click', () => onChange(!checked));
    return btn;
  }

  function getSteamClient() {
    try { if (window.opener?.SteamClient) return window.opener.SteamClient; } catch {}
    try { if (window.SteamClient) return window.SteamClient; } catch {}
    return null;
  }

  function openMillenniumSettings() {
    try {
      const mApi = window.opener?.MILLENNIUM_API ?? window.MILLENNIUM_API;
      if (typeof mApi?.Navigation?.Navigate === 'function') {
        mApi.Navigation.Navigate('/millennium/settings/themes');
        return;
      }
    } catch {}
    try {
      getSteamClient()?.['URL']?.ExecuteSteamURL?.('steam://open/settings');
    } catch {}
  }

  function restartSteam() {
    try {
      const sc = getSteamClient();
      if (typeof sc?.User?.StartRestart === 'function') sc.User.StartRestart(false);
      else sc?.Browser?.RestartJSContext?.();
    } catch {}
  }

  function openSteamSettings() {
    try {
      getSteamClient()?.['URL']?.ExecuteSteamURL?.('steam://open/settings');
    } catch {}
  }

  function injectStylesheets(targetDoc) {
    const sheets = [
      ['aura-studio-rc', '../css/root-colors.css'],
      ['aura-studio-tok', '../css/tokens.css'],
      ['aura-studio-prefs-css', '../css/aura-prefs.css'],
      ['aura-studio-css', '../css/aura-studio.css'],
      ['aura-studio-intro-css', '../css/lyra-intro.css'],
      ['aura-studio-box-css', '../css/lyra-box.css'],
    ];
    for (const [id, rel] of sheets) {
      if (targetDoc.getElementById(id)) continue;
      const href = API.assetUrl(rel);
      if (!href) continue;
      const link = targetDoc.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = href;
      (targetDoc.head || targetDoc.documentElement).appendChild(link);
    }
  }

  function makeMiniatureCard(doc, key, pal, active) {
    const btn = el(doc, 'button', 'aura-mini-card');
    btn.type = 'button';
    btn.dataset.presetKey = key;
    btn.dataset.key = `palette:${key}`;
    btn.setAttribute('aria-pressed', String(active));
    btn.style.setProperty('--sw-accent', pal.accent);
    btn.style.setProperty('--sw-play', pal.play);

    const screen = el(doc, 'div', 'aura-mini-screen');
    const top = el(doc, 'div', 'aura-mini-top');
    top.appendChild(el(doc, 'span', 'aura-mini-pill'));

    const side = el(doc, 'div', 'aura-mini-side');
    side.append(el(doc, 'i'), el(doc, 'i'), el(doc, 'i'), el(doc, 'i'));

    const main = el(doc, 'div', 'aura-mini-main');
    const lines = el(doc, 'div', 'aura-mini-lines');
    lines.append(el(doc, 'b'), el(doc, 'span'));
    main.append(lines, el(doc, 'div', 'aura-mini-cta'));

    screen.append(top, side, main);

    const lbl = el(doc, 'div', 'aura-mini-label');
    lbl.append(el(doc, 'span', '', pal.name), el(doc, 'span', 'aura-mini-dot'));

    btn.append(screen, lbl);
    btn.addEventListener('click', () => API.set('palette', key));
    return btn;
  }

  // Release notes (js/lyra-changelog.js) load on first use
  let notesPromise = null;
  function loadNotes() {
    notesPromise ??= new Promise((resolve, reject) => {
      if (window.__LYRA_CHANGELOG__) return resolve(window.__LYRA_CHANGELOG__);
      const s = document.createElement('script');
      s.src = API.assetUrl('lyra-changelog.js');
      s.addEventListener('load', () => resolve(window.__LYRA_CHANGELOG__ || []), { once: true });
      s.addEventListener('error', () => { notesPromise = null; reject(new Error('lyra-changelog.js')); }, { once: true });
      (document.head || document.documentElement).appendChild(s);
    });
    return notesPromise;
  }

  let lastTab = 'appearance'; // opens again where it was closed
  function mountStudio(container, doc, mode, onClose, startTab) {
    let tabId = TABS.some((x) => x.id === startTab) ? startTab : lastTab;
    let query = '';
    let resetArmed = false;
    let resetTimer = 0;
    let webState = { loaded: false, available: false, isAuraActive: false, values: { ...API.WEB_DEFAULTS } };
    let webStatusText = '';
    let webNeedsRestart = false;
    const webSaving = new Set();
    let mounted = true;
    const win = doc.defaultView || window;
    let pickerOpen = false;
    let pick = { h: 0, s: 0, v: 0, hex: '' };
    let pickNext = ''; // colour still to be saved
    let pickRaf = 0;
    let picking = false; // the change being notified comes from the picker itself

    API.readWebState?.().then((st) => {
      if (!mounted) return;
      webState = { loaded: true, ...st };
      if (tabId === 'web' || query) renderBody();
    });

    const dialog = el(doc, 'div', 'aura-studio-dialog aura-studio-shell');

    // Left Rail
    const rail = el(doc, 'aside', 'aura-studio-rail');
    const brand = el(doc, 'div', 'aura-studio-brand');
    const mark = el(doc, 'div', 'aura-studio-mark');
    mark.innerHTML = ICONS.lyra;
    const bText = el(doc, 'div', 'aura-studio-brand-text');
    const themeVer = (() => {
      try { return window.opener?.PLUGIN_LIST?.core?.activeTheme?.data?.version || window.PLUGIN_LIST?.core?.activeTheme?.data?.version || ''; } catch { return ''; }
    })();
    const brandSubText = API.updateKnown() ? t('updBadge') : themeVer ? `Version ${themeVer} · Studio` : t('brandSub');
    bText.append(
      el(doc, 'div', 'aura-studio-brand-title', 'Lyra'),
      el(doc, 'div', 'aura-studio-brand-sub', brandSubText)
    );
    brand.append(mark, bText);
    rail.appendChild(brand);

    // Search input
    const searchWrap = el(doc, 'div', 'aura-studio-search-wrap');
    searchWrap.innerHTML = ICONS.search;
    const searchInput = doc.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'aura-studio-search';
    searchInput.placeholder = t('searchPlaceholder');
    searchInput.addEventListener('input', () => {
      query = normSearch(searchInput.value.trim());
      renderBody();
    });
    searchWrap.appendChild(searchInput);
    rail.appendChild(searchWrap);

    // Nav tabs
    const tabsNav = el(doc, 'div', 'aura-studio-tabs');
    tabsNav.setAttribute('role', 'tablist');
    const tabButtons = new Map();
    for (const tab of TABS) {
      const btn = el(doc, 'button', 'aura-studio-tab');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.innerHTML = `${tab.icon}<span>${tab.label}</span>`;
      btn.addEventListener('click', () => {
        tabId = lastTab = tab.id;
        if (query) {
          query = '';
          searchInput.value = '';
        }
        render();
      });
      tabsNav.appendChild(btn);
      tabButtons.set(tab.id, btn);
    }
    rail.appendChild(tabsNav);

    // Rail Footer
    const foot = el(doc, 'div', 'aura-studio-rail-foot');
    const resetBtn = el(doc, 'button', 'aura-studio-reset', t('resetAll'));
    resetBtn.type = 'button';
    resetBtn.addEventListener('click', () => {
      if (!resetArmed) {
        resetArmed = true;
        resetBtn.classList.add('is-armed');
        resetBtn.textContent = t('confirmReset');
        resetTimer = setTimeout(() => {
          resetArmed = false;
          resetBtn.classList.remove('is-armed');
          resetBtn.textContent = t('resetAll');
        }, 3000);
        return;
      }
      clearTimeout(resetTimer);
      resetArmed = false;
      resetBtn.classList.remove('is-armed');
      resetBtn.textContent = t('resetAll');
      resetWeb();
    });
    foot.appendChild(resetBtn);
    rail.appendChild(foot);

    // Everything back to the defaults, Store & Community options (stored by Millennium) included
    async function resetWeb() {
      const conditions = WEB_ITEMS.map((item) => item.condition);
      for (const condition of conditions) webSaving.add(condition);
      let res = null;
      try {
        res = await API.reset();
        const st = await API.readWebState();
        if (!mounted) return;
        webState = { loaded: true, ...st };
        if (res.changed) {
          webNeedsRestart = true;
          webStatusText = t('savedRestart');
        }
        if (!res.ok) webStatusText = res.reason || t('saveError');
      } finally {
        for (const condition of conditions) webSaving.delete(condition);
      }
      if (tabId === 'web' || query) renderBody();
    }

    // Right Main
    const main = el(doc, 'section', 'aura-studio-main');
    const head = el(doc, 'header', 'aura-studio-head');
    const headText = el(doc, 'div');
    const headTitle = el(doc, 'h2');
    const headSub = el(doc, 'p');
    headText.append(headTitle, headSub);

    const headActions = el(doc, 'div', 'aura-studio-head-actions');
    if (mode !== 'popup') {
      const closeBtn = el(doc, 'button', 'aura-studio-close');
      closeBtn.type = 'button';
      closeBtn.title = t('closeTip');
      closeBtn.setAttribute('aria-label', t('close'));
      closeBtn.innerHTML = ICONS.close;
      closeBtn.addEventListener('click', onClose);
      headActions.appendChild(closeBtn);
    }
    head.append(headText, headActions);

    const body = el(doc, 'div', 'aura-studio-body');
    main.append(head, body);
    dialog.append(rail, main);
    container.appendChild(dialog);

    function renderPaletteSection(cfg) {
      const activePal = cfg.palette === 'custom' ? API.derivePalette(cfg.customHex, cfg.surface) : (API.PRESETS[cfg.palette] || API.PRESETS.vega);
      const wrap = el(doc, 'div');
      const sh = el(doc, 'div', 'aura-studio-section-head');
      sh.append(
        el(doc, 'div', 'aura-studio-section-label', t('colorsPalette')),
        el(doc, 'span', 'aura-studio-active-pill', activePal.name)
      );
      wrap.appendChild(sh);

      const moodBox = el(doc, 'div', 'aura-mood-box');
      for (const mood of MOODS) {
        const row = el(doc, 'div', 'aura-mood-row');
        row.appendChild(el(doc, 'div', 'aura-mood-name', mood.label));
        const grid = el(doc, 'div', 'aura-mini-grid');
        grid.setAttribute('role', 'group');
        grid.setAttribute('aria-label', `${t('colorsPalette')}: ${mood.label}`);
        for (const pKey of mood.presets) {
          const pal = API.PRESETS[pKey];
          if (pal) grid.appendChild(makeMiniatureCard(doc, pKey, pal, cfg.palette === pKey));
        }
        // Put the dashed "Personalizzato" tile at the end of the Warm row
        if (mood.key === 'warm') {
          const customTile = el(doc, 'button', 'aura-mini-card');
          customTile.type = 'button';
          customTile.dataset.presetKey = 'custom';
          customTile.dataset.key = 'palette:custom';
          customTile.setAttribute('aria-pressed', String(cfg.palette === 'custom'));
          customTile.style.setProperty('--sw-accent', cfg.customHex);
          const scr = el(doc, 'div', 'aura-mini-screen is-custom');
          scr.innerHTML = ICONS.pencil;
          const lbl = el(doc, 'div', 'aura-mini-label');
          lbl.append(el(doc, 'span', '', t('custom')), el(doc, 'span', 'aura-mini-dot'));
          customTile.append(scr, lbl);
          customTile.addEventListener('click', () => {
            pickerOpen = true;
            API.patch({ palette: 'custom', customHex: cfg.customHex });
            body.querySelector('.aura-color-area')?.focus({ preventScroll: true });
            body.querySelector('.aura-color-panel')?.scrollIntoView({ block: 'nearest' });
          });
          grid.appendChild(customTile);
        }
        row.appendChild(grid);
        moodBox.appendChild(row);
      }
      wrap.appendChild(moodBox);
      body.appendChild(wrap);

      // Custom color fine-tune row
      const cCard = el(doc, 'div', 'aura-studio-card');
      const ctrl = el(doc, 'div', 'aura-color-ctrl');
      const dots = el(doc, 'span', 'aura-color-dots');
      for (const col of [activePal.container, activePal.play, activePal.accent]) {
        const d = el(doc, 'i');
        d.style.background = col;
        dots.appendChild(d);
      }
      const value = cfg.palette === 'custom' ? cfg.customHex : activePal.accent;
      const hexPill = el(doc, 'span', 'aura-color-hex', value);
      const swatch = el(doc, 'button', 'aura-color-swatch');
      swatch.type = 'button';
      swatch.dataset.key = 'swatch';
      swatch.title = t('customColorTip');
      swatch.setAttribute('aria-label', t('customColorTip'));
      swatch.setAttribute('aria-expanded', String(pickerOpen));
      swatch.style.background = value;
      swatch.addEventListener('click', () => togglePicker(!pickerOpen));
      ctrl.append(dots, hexPill, swatch);
      cCard.appendChild(
        makeRow(
          doc,
          ICONS.pencil,
          t('customColorTitle'),
          t('customColorDesc'),
          ctrl
        )
      );
      if (pickerOpen) cCard.appendChild(makeColorPanel(value));
      body.appendChild(cCard);
    }

    function togglePicker(open) {
      savePick();
      pickerOpen = open;
      renderBody();
      body.querySelector('.aura-color-swatch')?.focus({ preventScroll: true });
      if (open) body.querySelector('.aura-color-panel').scrollIntoView({ block: 'nearest' });
    }

    function savePick() {
      if (!pickNext) return;
      const customHex = pickNext;
      pickNext = '';
      picking = true;
      API.patch({ palette: 'custom', customHex });
      picking = false;
    }

    // In-page picker: the native colour popup closes on its own (page scroll, relayout, re-render)
    function makeColorPanel(value) {
      if (value !== pick.hex) pick = hexToHsv(value, pick);
      const panel = el(doc, 'div', 'aura-color-panel');
      panel.setAttribute('role', 'group');
      panel.setAttribute('aria-label', t('customColorTitle'));

      const area = el(doc, 'div', 'aura-color-area');
      area.tabIndex = 0;
      area.setAttribute('role', 'slider');
      area.setAttribute('aria-label', t('pickArea'));
      const dot = el(doc, 'i');
      area.appendChild(dot);

      const input = (type, label) => {
        const node = doc.createElement('input');
        node.type = type;
        node.setAttribute('aria-label', label);
        return node;
      };
      const hue = input('range', t('pickHue'));
      hue.className = 'aura-color-hue';
      hue.max = '359';
      const hex = input('text', t('pickHex'));
      hex.spellcheck = false;
      const rgb = [t('pickRed'), t('pickGreen'), t('pickBlue')].map((label) => {
        const node = input('number', label);
        node.min = '0';
        node.max = '255';
        return node;
      });

      // from: the field being typed in, left as the user wrote it
      const sync = (from) => {
        panel.style.setProperty('--pick-hue', pick.h);
        dot.style.left = `${pick.s * 100}%`;
        dot.style.top = `${100 - pick.v * 100}%`;
        dot.style.background = pick.hex;
        area.setAttribute('aria-valuenow', String(Math.round(pick.s * 100)));
        area.setAttribute('aria-valuetext', `${Math.round(pick.s * 100)}%, ${Math.round(pick.v * 100)}%`);
        if (from !== hue) hue.value = String(Math.round(pick.h));
        if (from !== hex) hex.value = pick.hex;
        if (!rgb.includes(from)) rgb.forEach((node, i) => { node.value = String(parseInt(pick.hex.slice(1 + i * 2, 3 + i * 2), 16)); });
        for (const node of [hex, ...rgb]) node.removeAttribute('aria-invalid');
      };
      // One save per frame: each one restyles every Steam window
      const put = (next, from) => {
        pick = next;
        sync(from);
        pickNext = pick.hex;
        pickRaf ||= win.requestAnimationFrame(() => { pickRaf = 0; savePick(); });
      };
      const putHsv = (h, s, v, from) => put({ h, s, v, hex: hsvToHex(h, s, v) }, from);
      const unit = (x) => Math.max(0, Math.min(1, x));

      const track = (e) => {
        const r = area.getBoundingClientRect();
        putHsv(pick.h, unit((e.clientX - r.left) / r.width), unit(1 - (e.clientY - r.top) / r.height));
      };
      area.addEventListener('pointerdown', (e) => {
        if (e.button) return;
        area.setPointerCapture(e.pointerId);
        track(e);
      });
      area.addEventListener('pointermove', (e) => { if (area.hasPointerCapture(e.pointerId)) track(e); });
      area.addEventListener('lostpointercapture', savePick);
      area.addEventListener('keydown', (e) => {
        const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[e.key];
        if (!dir) return;
        e.preventDefault();
        const step = e.shiftKey ? 0.1 : 0.01;
        putHsv(pick.h, unit(pick.s + dir[0] * step), unit(pick.v + dir[1] * step));
      });
      hue.addEventListener('input', () => putHsv(Number(hue.value), pick.s, pick.v, hue));
      hue.addEventListener('change', savePick);

      const typed = (node, read) => {
        node.addEventListener('input', () => {
          const next = read();
          if (next) put(hexToHsv(next, pick), node);
          else node.setAttribute('aria-invalid', 'true');
        });
        // Enter or leaving the field: save, and put the last valid colour back
        node.addEventListener('change', () => { savePick(); sync(); });
      };
      typed(hex, () => {
        const m = /^#?([0-9a-f]{6})$/i.exec(hex.value.trim());
        return m && `#${m[1].toLowerCase()}`;
      });
      for (const node of rgb) {
        typed(node, () => rgb.every((n) => /^\d{1,3}$/.test(n.value) && Number(n.value) < 256) && rgbToHex(rgb.map((n) => Number(n.value))));
      }

      const field = (name, node) => {
        const box = el(doc, 'label', 'aura-color-field');
        box.append(el(doc, 'span', '', name), node);
        return box;
      };
      const done = el(doc, 'button', 'aura-action-btn', t('close'));
      done.type = 'button';
      done.addEventListener('click', () => togglePicker(false));
      const fields = el(doc, 'div', 'aura-color-fields');
      fields.append(hue, field('HEX', hex), ...rgb.map((node, i) => field('RGB'[i], node)), done);
      panel.append(area, fields);
      sync();
      return panel;
    }

    function renderSpecList(title, specs, cfg) {
      specs = specs.filter((s) => !s.when || s.when(cfg));
      if (!specs.length) return;
      const sec = el(doc, 'div');
      const sh = el(doc, 'div', 'aura-studio-section-head');
      sh.appendChild(el(doc, 'div', 'aura-studio-section-label', title));
      sec.appendChild(sh);
      const card = el(doc, 'div', 'aura-studio-card');
      for (const item of specs) {
        const control = identify(item.render(doc, cfg), item.id, item.title);
        const side = cfg.bar === 'left';
        const off = side && item.topOnly;
        if (off) for (const btn of control.querySelectorAll('button')) btn.disabled = true;
        const row = makeRow(doc, item.icon, item.title, off ? t('topOnly') : (side && item.descLeft) || item.desc, control);
        if (off) row.classList.add('is-off');
        card.appendChild(row);
      }
      sec.appendChild(card);
      body.appendChild(sec);
    }

    async function handleWebToggle(condition, nextVal) {
      if (!webState.available || !webState.isAuraActive) return;
      if (webSaving.has(condition)) return;
      if (webState.values[condition] === nextVal) return;
      const prev = webState.values[condition];
      webSaving.add(condition);
      webState.values[condition] = nextVal;
      webStatusText = t('saving');
      renderBody();
      try {
        const res = await API.setWebCondition(condition, nextVal);
        if (!mounted) return;
        if (res?.ok) {
          webNeedsRestart = true;
          webStatusText = t('savedRestart');
        } else {
          webState.values[condition] = prev;
          webStatusText = res?.reason || t('saveError');
        }
      } finally {
        webSaving.delete(condition);
      }
      if (mounted) renderBody();
    }

    function makeWebControl(item) {
      const busy = webSaving.has(item.condition);
      const canEdit = webState.available && webState.isAuraActive && !busy;
      const seg = makeSegmented(doc, item.options, webState.values[item.condition], (val) => {
        if (canEdit) handleWebToggle(item.condition, val);
      });
      if (!canEdit) {
        seg.style.opacity = busy ? '0.68' : '0.5';
        seg.style.pointerEvents = 'none';
      }
      return identify(seg, item.condition, item.title);
    }

    function renderWebSection() {
      const callout = el(doc, 'div', 'aura-web-callout');
      const left = el(doc, 'div');
      const titleTxt = !webState.loaded
        ? t('loadingMillennium')
        : !webState.available
          ? t('apiMissing')
          : !webState.isAuraActive
            ? t('activateTheme')
            : t('directWebOpts');
      const descTxt = webStatusText ||
        (webState.available && webState.isAuraActive
          ? t('webDescActive')
          : t('webDescInactive'));
      left.append(el(doc, 'h3', '', titleTxt), el(doc, 'p', '', descTxt));

      const acts = el(doc, 'div', 'aura-web-callout-actions');
      if (webNeedsRestart) {
        const restartBtn = el(doc, 'button', 'aura-action-btn is-primary', t('restartSteam'));
        restartBtn.type = 'button';
        restartBtn.addEventListener('click', restartSteam);
        acts.appendChild(restartBtn);
      }
      const jumpBtn = el(doc, 'button', 'aura-action-btn', t('openMillennium'));
      jumpBtn.type = 'button';
      jumpBtn.dataset.key = 'millennium';
      jumpBtn.addEventListener('click', () => {
        openMillenniumSettings();
        if (mode === 'overlay') onClose();
      });
      acts.appendChild(jumpBtn);
      callout.append(left, acts);
      body.appendChild(callout);

      const sec = el(doc, 'div');
      const sh = el(doc, 'div', 'aura-studio-section-head');
      sh.appendChild(el(doc, 'div', 'aura-studio-section-label', t('webControlsLabel')));
      if (webStatusText) sh.appendChild(el(doc, 'span', 'aura-web-status', webNeedsRestart ? t('saved') : webStatusText));
      sec.appendChild(sh);
      const card = el(doc, 'div', 'aura-studio-card');
      for (const item of WEB_ITEMS) {
        card.appendChild(makeRow(doc, item.icon, item.title, item.desc, makeWebControl(item)));
      }
      sec.appendChild(card);
      body.appendChild(sec);
    }

    function renderShortcutsSection() {
      const sec1 = el(doc, 'div');
      const sh1 = el(doc, 'div', 'aura-studio-section-head');
      sh1.appendChild(el(doc, 'div', 'aura-studio-section-label', t('quickAccess')));
      sec1.appendChild(sh1);
      const card1 = el(doc, 'div', 'aura-studio-card');

      const btnMill = el(doc, 'button', 'aura-action-btn', t('open'));
      btnMill.type = 'button';
      btnMill.dataset.key = 'millennium';
      btnMill.addEventListener('click', () => {
        openMillenniumSettings();
        if (mode === 'overlay') onClose();
      });
      card1.appendChild(makeRow(doc, ICONS.sliders, t('millenniumRowTitle'), t('millenniumRowDesc'), btnMill));

      const btnSteam = el(doc, 'button', 'aura-action-btn', t('open'));
      btnSteam.type = 'button';
      btnSteam.dataset.key = 'steam';
      btnSteam.addEventListener('click', openSteamSettings);
      card1.appendChild(makeRow(doc, ICONS.layers, t('steamSettingsTitle'), t('steamSettingsDesc'), btnSteam));

      const btnRestart = el(doc, 'button', 'aura-action-btn', t('restartSteam'));
      btnRestart.type = 'button';
      btnRestart.dataset.key = 'restart';
      let armed = 0;
      btnRestart.addEventListener('click', () => {
        if (armed) { restartSteam(); return; }
        btnRestart.textContent = t('restartConfirm');
        btnRestart.classList.add('is-primary');
        armed = setTimeout(() => {
          armed = 0;
          btnRestart.textContent = t('restartSteam');
          btnRestart.classList.remove('is-primary');
        }, 3500);
      });
      card1.appendChild(makeRow(doc, ICONS.bolt, t('restartSteam'), t('restartSteamDesc'), btnRestart));
      sec1.appendChild(card1);
      body.appendChild(sec1);

      const sec2 = el(doc, 'div');
      const sh2 = el(doc, 'div', 'aura-studio-section-head');
      sh2.appendChild(el(doc, 'div', 'aura-studio-section-label', t('shortcutsLabel')));
      sec2.appendChild(sh2);
      const card2 = el(doc, 'div', 'aura-studio-card');
      card2.appendChild(makeRow(doc, ICONS.key, t('openStudioTitle'), t('openStudioDesc'), el(doc, 'span', 'aura-kbd', 'Ctrl + Shift + A')));
      card2.appendChild(makeRow(doc, ICONS.search, t('quickSearchTitle'), t('quickSearchDesc'), el(doc, 'span', 'aura-kbd', t('keyName')(API.get().quickKey).split('+').join(' + '))));
      sec2.appendChild(card2);
      body.appendChild(sec2);
    }

    // The editor keeps its state: the same panel comes back when the page around it is rebuilt
    let boxPanel = null;
    function renderBox() {
      if (boxPanel) { body.appendChild(boxPanel); return; }
      const holder = el(doc, 'div', 'aura-empty-search', t('newsLoading'));
      body.appendChild(holder);
      API.loadBoxCode().then((code) => {
        if (!mounted) return;
        boxPanel ??= code.editor(doc, {
          saveFile,
          // An extension answers to this address, so it has to be the browser the extension lives in, not Steam's own pages
          openUpload: () => { try { getSteamClient()['URL'].ExecuteSteamURL('steam://openurl_external/https://steamcommunity.com/chat/?swu'); } catch {} },
          loadPublish: API.loadPublish,
          loadCut: API.loadCut,
          openItem: (id) => { try { getSteamClient()['URL'].ExecuteSteamURL(`steam://openurl/https://steamcommunity.com/sharedfiles/filedetails/?id=${id}`); } catch {} },
          openShowcases: () => { try { getSteamClient()['URL'].ExecuteSteamURL('steam://openurl/https://steamcommunity.com/my/edit/showcases'); } catch {} },
        });
        if (holder.isConnected) holder.replaceWith(boxPanel);
      }, (err) => { console.warn('[Lyra Studio] box', err); holder.textContent = t('backFail'); });
    }

    function renderNews() {
      const upd = el(doc, 'div', 'aura-studio-card');
      upd.appendChild(makeUpdateRow(doc));
      body.appendChild(upd);
      const host = el(doc, 'div', 'aura-news');
      host.appendChild(el(doc, 'div', 'aura-empty-search', t('newsLoading')));
      body.appendChild(host);
      loadNotes().then((notes) => {
        if (!mounted || !host.isConnected) return;
        host.textContent = '';
        const pick = (v) => v[LANG] || v.en;
        notes.forEach((rel, i) => {
          const card = el(doc, 'section', `aura-news-release${i ? '' : ' is-latest'}`);
          const head = el(doc, 'div', 'aura-news-head');
          head.append(
            el(doc, 'span', 'aura-news-ver', rel.version),
            el(doc, 'h3', '', pick(rel.title)),
            el(doc, 'time', '', new Date(`${rel.date}T12:00`).toLocaleDateString(LANG, { day: 'numeric', month: 'long', year: 'numeric' }))
          );
          const list = el(doc, 'ul', '');
          for (const [kind, text] of rel.items) {
            const li = el(doc, 'li', '');
            li.append(el(doc, 'span', `aura-news-kind is-${kind}`, t(`kind_${kind}`)), el(doc, 'p', '', pick(text)));
            list.appendChild(li);
          }
          card.append(head, list);
          host.appendChild(card);
        });
      }).catch(() => {
        if (host.isConnected) host.firstChild.textContent = t('newsError');
      });
    }

    // Every change rebuilds the controls: hand the keyboard focus to the new copy of the one in use
    function renderBody() {
      const key = body.contains(doc.activeElement) ? doc.activeElement.dataset.key : '';
      paintBody();
      if (key && !body.contains(doc.activeElement)) body.querySelector(`[data-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
    }

    function paintBody() {
      const cfg = API.get();
      // A colour from the picker: refresh around it, never rebuild the controls in use
      if (picking && body.querySelector('.aura-color-panel')) {
        const pal = API.derivePalette(cfg.customHex, cfg.surface);
        body.querySelectorAll('.aura-mini-card').forEach((card) => {
          card.setAttribute('aria-pressed', String(cfg.palette === card.dataset.presetKey));
        });
        body.querySelector('.aura-mini-card[data-preset-key="custom"]').style.setProperty('--sw-accent', cfg.customHex);
        body.querySelector('.aura-studio-active-pill').textContent = pal.name;
        body.querySelector('.aura-color-hex').textContent = cfg.customHex;
        body.querySelector('.aura-color-swatch').style.background = cfg.customHex;
        body.querySelectorAll('.aura-color-dots i').forEach((d, i) => { d.style.background = [pal.container, pal.play, pal.accent][i]; });
        return;
      }

      body.textContent = '';

      if (query) {
        headTitle.textContent = t('searchResults');
        headSub.textContent = t('filterFor')(searchInput.value.trim());
        const matchedClient = SETTINGS_SPEC.filter((s) =>
          normSearch(`${s.title} ${s.desc} ${s.keywords}`).includes(query)
        );
        const matchedWeb = WEB_ITEMS.filter((w) =>
          normSearch(`${w.title} ${w.desc} ${w.keywords}`).includes(query)
        );
        if (matchedClient.length) renderSpecList(t('clientSettingsLive'), matchedClient, cfg);
        if (matchedWeb.length) {
          const sec = el(doc, 'div');
          const sh = el(doc, 'div', 'aura-studio-section-head');
          sh.appendChild(el(doc, 'div', 'aura-studio-section-label', t('tabWeb')));
          sec.appendChild(sh);
          const card = el(doc, 'div', 'aura-studio-card');
          for (const item of matchedWeb) {
            card.appendChild(makeRow(doc, item.icon, item.title, item.desc, makeWebControl(item)));
          }
          sec.appendChild(card);
          body.appendChild(sec);
        }
        if (!matchedClient.length && !matchedWeb.length) {
          body.appendChild(el(doc, 'div', 'aura-empty-search', t('noSettingsFound')));
        }
        return;
      }

      const tab = TABS.find((tItem) => tItem.id === tabId) || TABS[0];
      headTitle.textContent = tab.title;
      headSub.textContent = tab.sub;

      if (tab.id === 'appearance') {
        renderSpecList(t('looksTitle'), SETTINGS_SPEC.filter((s) => s.tab === 'looks'), cfg);
        renderPaletteSection(cfg);
        renderSpecList(t('fineTuning'), SETTINGS_SPEC.filter((s) => s.tab === 'appearance'), cfg);
      } else if (tab.id === 'library') {
        renderSpecList(t('layoutDashboard'), SETTINGS_SPEC.filter((s) => s.tab === 'library'), cfg);
      } else if (tab.id === 'web') {
        renderWebSection();
      } else if (tab.id === 'box') {
        renderBox();
      } else if (tab.id === 'news') {
        renderNews();
      } else {
        renderShortcutsSection();
      }
    }

    function render() {
      for (const [id, btn] of tabButtons) {
        btn.setAttribute('aria-selected', String(!query && id === tabId));
      }
      renderBody();
    }

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (query) {
          query = '';
          searchInput.value = '';
          render();
          return;
        }
        if (boxPanel?.contains(doc.activeElement) && doc.activeElement.matches('input, textarea')) {
          doc.activeElement.blur();
          return;
        }
        if (body.querySelector('.aura-color-panel')) {
          togglePicker(false);
          return;
        }
        onClose();
      }
    };
    doc.addEventListener('keydown', onKey, true);

    const unsub = API.subscribe((cfg) => {
      if (savingCut) return;
      if (doc !== document) API.applyToDocument(doc, cfg);
      if (!picking) pickNext = '';
      render();
    });
    render();

    return () => {
      mounted = false;
      if (previewed) { previewed = false; API.stopSound(); }
      boxPanel?.quit();
      if (resetTimer) clearTimeout(resetTimer);
      unsub();
      savePick();
      doc.removeEventListener('keydown', onKey, true);
      dialog.remove();
    };
  }

  // ---------- Standalone Steam Popup Opener (works above Store & Community) ----------
  // The window closes when something else is clicked. Not while a file or colour is being picked, saved or uploaded
  let choosing = false;
  let saving = 0;
  function closeWhenLeft(win, doc) {
    let timer = 0;
    const left = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (doc.hasFocus() || choosing || saving || doc.querySelector('.lb-edit.is-busy, .lb-scissors.is-busy')) return;
        close();
      }, 250);
    };
    const back = () => { clearTimeout(timer); setTimeout(() => { choosing = false; }, 400); };
    const down = () => { choosing = false; };
    const click = (e) => { if (e.target?.matches?.('input[type="file"], input[type="color"]')) choosing = true; };
    choosing = false;
    win.addEventListener('blur', left);
    win.addEventListener('focus', back);
    doc.addEventListener('pointerdown', down, true);
    doc.addEventListener('click', click, true);
    return () => {
      clearTimeout(timer);
      win.removeEventListener('blur', left);
      win.removeEventListener('focus', back);
      doc.removeEventListener('pointerdown', down, true);
      doc.removeEventListener('click', click, true);
    };
  }

  let cachedPopupOpener = null;
  function findPopupOpener() {
    if (cachedPopupOpener) return cachedPopupOpener;
    const owners = [window];
    try { if (window.opener && window.opener !== window) owners.push(window.opener); } catch {}

    const isReact = (v) => Boolean(v && typeof v.createElement === 'function' && typeof v.useEffect === 'function');
    let React = null;
    for (const o of owners) {
      try { if (isReact(o?.SP_REACT)) { React = o.SP_REACT; break; } } catch {}
    }
    if (!React) return null;

    // 1. Prefer Millennium's official showModal
    for (const o of owners) {
      try {
        if (typeof o?.MILLENNIUM_API?.showModal === 'function') {
          return (cachedPopupOpener = {
            React,
            open(elNode, opts) {
              return o.MILLENNIUM_API.showModal(elNode, window, opts);
            },
          });
        }
      } catch {}
    }

    // 2. Steam's own CModalManager (global)
    let mgr = null;
    const pickMgr = (v) => {
      try {
        const m = v?.m_mapModalManager?.get?.(window);
        return typeof m?.ShowLegacyPopupModal === 'function' ? m : null;
      } catch { return null; }
    };
    for (const o of owners) {
      mgr = pickMgr(o?.g_PopupManager) || pickMgr(o?.ModalManager);
      if (mgr) break;
    }
    if (mgr) {
      return (cachedPopupOpener = {
        React,
        open(elNode, opts) {
          return mgr.ShowLegacyPopupModal(opts.strTitle, elNode, {
            ...opts,
            browserContext: window.browserInfo || window.opener?.browserInfo,
          });
        },
      });
    }
    return null;
  }

  let openingTimer = 0;
  function clearOpening() {
    opening = false;
    if (openingTimer) {
      clearTimeout(openingTimer);
      openingTimer = 0;
    }
  }

  function close() {
    clearOpening();
    if (activeSession) {
      const s = activeSession;
      activeSession = null;
      try { s.destroy(); } catch {}
    }
    if (popupHandle) {
      const h = popupHandle;
      popupHandle = null;
      try { h.Close?.(); } catch {}
    }
  }

  function openOverlayFallback(targetDoc, tab) {
    const doc = targetDoc || document;
    injectStylesheets(doc);
    const backdrop = el(doc, 'div', 'aura-studio-backdrop');
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'Lyra Studio');

    const teardown = mountStudio(backdrop, doc, 'overlay', close, tab);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });
    doc.body.appendChild(backdrop);
    requestAnimationFrame(() => backdrop.classList.add('is-open'));

    activeSession = {
      mode: 'overlay',
      doc,
      win: doc.defaultView,
      destroy() {
        teardown();
        backdrop.classList.remove('is-open');
        setTimeout(() => backdrop.remove(), 200);
      },
    };
  }

  function open(targetDoc, tab) {
    // Single instance: focus existing popup window if open, ignore rapid double-clicks
    if (activeSession) {
      try { activeSession.win?.focus?.(); } catch {}
      return;
    }
    if (opening) return;

    const opener = findPopupOpener();
    if (opener) {
      opening = true;
      openingTimer = setTimeout(() => { opening = false; openingTimer = 0; }, 3000);
      const { React } = opener;
      const Host = () => {
        const ref = React.useRef(null);
        React.useEffect(() => {
          clearOpening();
          const hostEl = ref.current;
          if (!hostEl) return;
          const popDoc = hostEl.ownerDocument;
          const popWin = popDoc.defaultView;
          popDoc.documentElement.classList.add('aura-studio-popup');
          injectStylesheets(popDoc);
          API.applyToDocument(popDoc, API.get());

          const unmount = mountStudio(hostEl, popDoc, 'popup', close, tab);
          const unwatch = popWin ? closeWhenLeft(popWin, popDoc) : () => {};
          const teardown = () => { unwatch(); unmount(); };
          try { popWin?.focus?.(); } catch {}

          activeSession = {
            mode: 'popup',
            doc: popDoc,
            win: popWin,
            destroy: teardown,
          };
          return () => {
            if (activeSession?.doc === popDoc) activeSession = null;
            teardown();
          };
        }, []);
        return React.createElement('div', { ref, className: 'aura-studio-host-popup' });
      };

      try {
        const handle = opener.open(React.createElement(Host), {
          strTitle: 'Lyra Studio',
          popupWidth: 1080,
          popupHeight: 740,
          bForcePopOut: true,
          bNeverPopOut: false,
          bHideMainWindowForPopouts: false,
          fnOnClose: () => {
            clearOpening();
            popupHandle = null;
            if (activeSession?.mode === 'popup') activeSession = null;
          },
        });
        if (handle) {
          popupHandle = handle;
          return;
        }
        clearOpening();
      } catch (err) {
        clearOpening();
        console.warn('[Lyra Studio] Popup fallback to overlay:', err);
      }
    }

    openOverlayFallback(targetDoc || document, tab);
  }

  window.__AURA_STUDIO_UI__ = { open, close };
})();
