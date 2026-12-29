/* Lyra: workshop editor in Lyra Studio. A picture, GIF or video is cut into the tiles of a Steam workshop showcase
   and saved as files or uploaded to the person's own Steam workshop (js/lyra-publish.js). */
(() => {
  'use strict';
  if (window.__LYRA_BOX__) return;

  const W = 750;
  const LAYOUTS = { one: [1, 1], five: [5, 1], rows2: [5, 2], rows3: [5, 3] };
  const STYLES = ['none', 'line'];
  const HEX = /^#[0-9a-f]{6}$/i;
  const num = (v, min, max, or) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : or);
  const line = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);

  function clean(raw) {
    const o = raw && typeof raw === 'object' ? raw : {};
    return {
      title: line(o.title, 60),
      layout: Object.hasOwn(LAYOUTS, o.layout) ? o.layout : 'five',
      gap: Math.round(num(o.gap, 0, 16, 6)),
      round: Math.round(num(o.round, 0, 28, 8)),
      style: STYLES.includes(o.style) ? o.style : 'none',
      color: HEX.test(o.color) ? o.color.toLowerCase() : '#8fd0ff',
      h: Math.round(num(o.h, 100, 1500, 430)),
    };
  }

  // ---------- Preview: the tiles as a mask over one picture ----------
  const svg = (inner, h) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" preserveAspectRatio="none">${inner}</svg>`)}")`;
  function tiles(b, attrs, inset = 0) {
    const [cols, rows] = LAYOUTS[b.layout];
    const w = (W - b.gap * (cols - 1)) / cols;
    const h = (b.h - b.gap * (rows - 1)) / rows;
    let out = '';
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      out += `<rect x="${(x * (w + b.gap) + inset).toFixed(2)}" y="${(y * (h + b.gap) + inset).toFixed(2)}" width="${(w - inset * 2).toFixed(2)}" height="${(h - inset * 2).toFixed(2)}" rx="${Math.max(0, b.round - inset)}" ${attrs}/>`;
    }
    return svg(out, b.h);
  }
  function dress(view, media, edge, b) {
    view.style.aspectRatio = `${W} / ${b.h}`;
    media.style.webkitMaskImage = media.style.maskImage = tiles(b, 'fill="#fff"');
    edge.style.backgroundImage = b.style === 'none' ? 'none' : tiles(b, `fill="none" stroke="${b.color}" stroke-width="2"`, 1);
  }
  const node = (doc, tag, cls, text) => { const n = doc.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  const DE = /^de/i.test(window.__AURA_STUDIO__?.LANG || '');
  const T = DE ? {
    upload: 'Upload', uploadTip: 'Öffnet den Steam-Upload deiner Browser-Erweiterung im normalen Browser', drop: 'Bild, GIF oder Video hierher ziehen oder klicken', dropSub: 'MP4, WEBM, GIF, PNG, JPG, WEBP bis 200 MB', swap: 'Andere Datei',
    layout: 'Aufteilung', one: 'Ganz', five: '5 Kacheln', rows2: '2 Reihen', rows3: '3 Reihen', size: 'Größe', auto: 'Wie das Original',
    trim: 'Ausschnitt', trimSub: 'Zieh die Griffe. Höchstens 15 Sekunden.', from: 'Anfang', to: 'Ende', sec: 's',
    colors: 'Farben', orig: 'Original', bw: 'Schwarzweiß', brighter: 'Heller', strong: 'Kontrast', soft: 'Sanft', vivid: 'Kräftig', bright: 'Helligkeit', contrast: 'Kontrast', sat: 'Sättigung',
    frame: 'Kacheln', gap: 'Abstand', round: 'Ecken', style: 'Rahmen', none: 'Ohne', line: 'Linie', color: 'Rahmenfarbe',
    zoom: 'Zoom', move: 'Bild ziehen zum Verschieben, Zoom mit dem Regler.', title: 'Name im Workshop', on: 'An', off: 'Aus',
    cut: 'Hochladen und speichern', risk: 'Das direkte Hochladen ist kein offizieller Weg von Steam und geschieht auf eigenes Risiko. Lade nur hoch, was du benutzen darfst.',
    who: 'Wer darf sie sehen', who0: 'Alle', who1: 'Freunde', who2: 'Nur ich', send: 'Auf Steam hochladen', sendSure: (n) => (n === 1 ? 'Wirklich veröffentlichen?' : `Wirklich ${n} Einträge veröffentlichen?`),
    sending: (i, n) => `Teil ${i} von ${n} wird hochgeladen …`, sent: (n) => `${n === 1 ? 'Der Teil ist' : `Alle ${n} Teile sind`} in deinem Workshop. Füge sie jetzt im Profil als Workshop-Kasten hinzu.`,
    sentAll: 'Diese Teile sind schon in deinem Workshop. Ändere etwas, um neue hochzuladen.', agree: 'Steam zeigt sie anderen erst, wenn du den Workshop-Regeln zugestimmt hast. Öffne dazu einen der Teile.', items: 'Hochgeladen', showcases: 'Profil bearbeiten',
    e: { offline: 'Steam ist gerade nicht verbunden.', changed: 'Dieses Steam lässt das Hochladen aus Lyra nicht zu. Speichere die Dateien und nimm oben „Upload“.', blocked: 'Der Speicher von Steam nimmt aus Lyra gerade nichts an. Speichere die Dateien und nimm oben „Upload“.', refused: 'Steam hat abgelehnt', storage: 'Der Speicher von Steam hat abgelehnt', silent: 'Steam hat nicht geantwortet.', place: 'Steam hat einen unbekannten Speicherort genannt.', file: 'Dieser Teil ist zu groß oder kein GIF oder PNG.', limited: 'Steam erlaubt das deinem Konto nicht. Eingeschränkte Konten dürfen nichts veröffentlichen.', often: 'Steam bremst gerade. Warte ein paar Minuten.' },
    stopped: (done, n) => `${done} von ${n} Teilen sind schon oben. Ein neuer Klick macht dort weiter.`, unsure: 'Es kann sein, dass dieser Teil trotzdem angekommen ist. Schau in deinen Workshop, bevor du weitermachst.', cutBtn: (n) => (n === 1 ? 'Als Datei speichern' : `${n} Dateien speichern (ZIP)`), pick: 'Wähle im neuen Fenster den Speicherort. Es kann auf deinem anderen Bildschirm aufgehen.',
    fps: 'Bilder pro Sekunde', patch: 'Letztes Byte ändern', patchSub: 'Macht aus 0x3B am Ende jedes GIFs 0x21. Nur nötig, wenn deine Anleitung das verlangt.', part: 'Teil', cutting: (p) => `Wird geschnitten … ${p} %`,
    cutDone: (n, mb, less) => `${n === 1 ? 'Gespeichert,' : `${n} Dateien als ZIP gespeichert. Entpacken: Rechtsklick, „Alle extrahieren“. Die größte hat`} ${mb} MB.${less ? ' Damit jede unter 5 MB bleibt, sind sie etwas kleiner oder langsamer.' : ''}`,
    bad: 'Diese Datei kann Lyra nicht öffnen.', big: 'Diese Datei ist zu groß.', fail: 'Das hat nicht geklappt.',
  } : {
    upload: 'Upload', uploadTip: 'Opens the Steam upload of your browser extension in your normal browser', drop: 'Drop a picture, GIF or video here, or click', dropSub: 'MP4, WEBM, GIF, PNG, JPG, WEBP up to 200 MB', swap: 'Other file',
    layout: 'Layout', one: 'Whole', five: '5 tiles', rows2: '2 rows', rows3: '3 rows', size: 'Size', auto: 'Like the original',
    trim: 'Clip', trimSub: 'Drag the handles. 15 seconds at most.', from: 'Start', to: 'End', sec: 's',
    colors: 'Colors', orig: 'Original', bw: 'Black & white', brighter: 'Brighter', strong: 'Contrast', soft: 'Soft', vivid: 'Vivid', bright: 'Brightness', contrast: 'Contrast', sat: 'Saturation',
    frame: 'Tiles', gap: 'Gap', round: 'Corners', style: 'Border', none: 'None', line: 'Line', color: 'Border color',
    zoom: 'Zoom', move: 'Drag the picture to move it, zoom with the slider.', title: 'Name in the workshop', on: 'On', off: 'Off',
    cut: 'Upload and save', risk: 'Uploading directly is not an official Steam feature and is at your own risk. Only upload what you may use.',
    who: 'Who can see them', who0: 'Everyone', who1: 'Friends', who2: 'Only me', send: 'Upload to Steam', sendSure: (n) => (n === 1 ? 'Really publish?' : `Really publish ${n} items?`),
    sending: (i, n) => `Uploading part ${i} of ${n} …`, sent: (n) => `${n === 1 ? 'The part is' : `All ${n} parts are`} in your workshop. Now add them to your profile as a workshop showcase.`,
    sentAll: 'These parts are already in your workshop. Change something to upload new ones.', agree: 'Steam shows them to others once you have agreed to the workshop rules. Open one of the parts for that.', items: 'Uploaded', showcases: 'Edit profile',
    e: { offline: 'Steam is not connected right now.', changed: 'This Steam does not allow uploading from Lyra. Save the files and use “Upload” at the top.', blocked: 'Steam’s storage does not accept anything from Lyra right now. Save the files and use “Upload” at the top.', refused: 'Steam refused', storage: 'Steam’s storage refused', silent: 'Steam did not answer.', place: 'Steam named an unknown storage place.', file: 'This part is too big or not a GIF or PNG.', limited: 'Steam does not allow this for your account. Limited accounts cannot publish anything.', often: 'Steam is slowing you down. Wait a few minutes.' },
    stopped: (done, n) => `${done} of ${n} parts are already up. Another click goes on from there.`, unsure: 'This part may have arrived anyway. Look into your workshop before you go on.', cutBtn: (n) => (n === 1 ? 'Save as a file' : `Save ${n} files (ZIP)`), pick: 'Choose a place in the new window. It may open on your other screen.',
    fps: 'Frames per second', patch: 'Change the last byte', patchSub: 'Turns 0x3B at the end of every GIF into 0x21. Only needed if your guide asks for it.', part: 'part', cutting: (p) => `Cutting … ${p}%`,
    cutDone: (n, mb, less) => `${n === 1 ? 'Saved,' : `${n} files saved as a ZIP. To unpack: right click, “Extract all”. The biggest has`} ${mb} MB.${less ? ' To keep each below 5 MB they are a little smaller or slower.' : ''}`,
    bad: 'Lyra cannot open this file.', big: 'This file is too big.', fail: 'That did not work.',
  };
  const PRESETS = { orig: [1, 1, 1], bw: [1, 1.05, 0], brighter: [1.18, 1, 1.05], strong: [1, 1.3, 1.05], soft: [1.06, 0.85, 0.85], vivid: [1.03, 1.1, 1.55] };
  const EDIT = { x: 0.5, y: 0.5, zoom: 1, from: 0, to: 15, bright: 1, contrast: 1, sat: 1, size: '430' };
  const CLIP_MAX = 15;
  const CLIP_MIN = 0.4;
  const SRC_MAX = 200 * 1024 * 1024;
  const wait = (ms) => new Promise((go) => setTimeout(go, ms));
  // Lets the window draw in between. Not a timer: Steam's main window slows those down while it is minimized
  const breathe = () => new Promise((go) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); go(); }; c.port2.postMessage(0); });

  // ---------- What is being edited: a picture, a GIF (decoded frame by frame) or a video, all with the same handles ----------
  async function openSource(doc, blob) {
    if (/^video\//.test(blob.type)) {
      const v = doc.createElement('video');
      const url = URL.createObjectURL(blob);
      Object.assign(v, { muted: true, playsInline: true, preload: 'auto', src: url });
      await new Promise((ok, no) => { v.addEventListener('loadeddata', ok, { once: true }); v.addEventListener('error', () => no(new Error('video')), { once: true }); });
      if (!Number.isFinite(v.duration)) { // recorded files do not say how long they are
        v.currentTime = 1e7;
        await new Promise((ok) => { v.addEventListener('durationchange', ok, { once: true }); setTimeout(ok, 3000); });
        v.currentTime = 0;
      }
      return {
        moving: true, w: v.videoWidth, h: v.videoHeight, dur: Number.isFinite(v.duration) ? v.duration : 5,
        get image() { return v; }, get time() { return v.currentTime; },
        async seek(s) { if (Math.abs(v.currentTime - s) < 0.01) return; const p = new Promise((ok) => { v.addEventListener('seeked', ok, { once: true }); setTimeout(ok, 2500); }); v.currentTime = s; await p; },
        play: () => v.play().catch(() => {}), pause: () => v.pause(),
        close: () => { v.pause(); v.removeAttribute('src'); v.load(); URL.revokeObjectURL(url); },
      };
    }
    if (/^image\/(gif|webp|png|apng)$/.test(blob.type) && typeof ImageDecoder === 'function') {
      const dec = new ImageDecoder({ data: await blob.arrayBuffer(), type: blob.type, preferAnimation: true });
      await dec.tracks.ready;
      await dec.completed;
      const n = dec.tracks.selectedTrack?.frameCount || 1;
      if (n > 1) {
        const ends = [];
        let dur = 0;
        for (let i = 0; i < n; i++) { const { image } = await dec.decode({ frameIndex: i }); dur += Math.max(0.02, (image.duration || 1e5) / 1e6); ends.push(dur); image.close(); }
        let frame = (await dec.decode({ frameIndex: 0 })).image;
        let shown = 0;
        let clock = 0;
        let since = 0; // running since this moment, 0 = paused
        let busy = false;
        const now = () => Math.min(dur, clock + (since ? (performance.now() - since) / 1000 : 0));
        const fetchFrame = async (i) => { if (i === shown) return; const f = (await dec.decode({ frameIndex: i })).image; frame.close(); frame = f; shown = i; };
        const at = (s) => { const i = ends.findIndex((e) => s < e); return i < 0 ? n - 1 : i; };
        return {
          moving: true, w: frame.displayWidth, h: frame.displayHeight, dur,
          get image() { if (!busy && at(now()) !== shown) { busy = true; fetchFrame(at(now())).catch(() => {}).finally(() => { busy = false; }); } return frame; },
          get time() { return now(); },
          async seek(s) { clock = s; if (since) since = performance.now(); while (busy) await wait(5); busy = true; try { await fetchFrame(at(s)); } finally { busy = false; } if (since) since = performance.now(); },
          play() { if (!since) since = performance.now(); }, pause() { clock = now(); since = 0; },
          close() { since = 0; frame.close(); dec.close(); },
        };
      }
      dec.close();
    }
    const bmp = await createImageBitmap(blob);
    return { moving: false, w: bmp.width, h: bmp.height, dur: 0, image: bmp, time: 0, seek: async () => {}, play() {}, pause() {}, close: () => bmp.close() };
  }

  const heightOf = (size, src) => (size === 'auto' ? Math.round(num((W * src.h) / src.w, 150, 1200, 430)) : Number(size) || 430);
  function paint(ctx, src, e, h) {
    const img = src.image;
    const k = Math.max(W / src.w, h / src.h) * e.zoom;
    const w2 = src.w * k;
    const h2 = src.h * k;
    ctx.clearRect(0, 0, W, h);
    ctx.filter = e.bright === 1 && e.contrast === 1 && e.sat === 1 ? 'none' : `brightness(${e.bright}) contrast(${e.contrast}) saturate(${e.sat})`;
    ctx.drawImage(img, (W - w2) * e.x, (h - h2) * e.y, w2, h2);
  }

  // ---------- Separate files for the real workshop showcase: one GIF (or PNG) per tile ----------
  const PART_W = 150;
  const PART_MAX = 4.9e6; // Steam takes 5 MB per file
  const CLEAR = 256;
  const HOLE = 255; // palette place of "nothing here" and "same as before"

  // 255 colours for a tile: the box of colours with the most spread is split until there are enough
  function palette(hist) {
    const list = [];
    for (let i = 0; i < hist.length; i++) if (hist[i]) list.push(i);
    const ch = (i, c) => (i >> (12 - c * 6)) & 63;
    const measure = (items) => {
      let best = 0, axis = 0, total = 0;
      for (const i of items) total += hist[i];
      for (let c = 0; c < 3; c++) {
        let s = 0, q = 0;
        for (const i of items) { const v = ch(i, c); s += v * hist[i]; q += v * v * hist[i]; }
        const spread = q - (s * s) / total;
        if (spread > best) { best = spread; axis = c; }
      }
      return { items, total, best, axis };
    };
    const boxes = list.length ? [measure(list)] : [];
    while (boxes.length && boxes.length < 255) {
      let k = 0;
      for (let i = 1; i < boxes.length; i++) if (boxes[i].best > boxes[k].best) k = i;
      const b = boxes[k];
      if (b.best <= 0) break;
      b.items.sort((x, y) => ch(x, b.axis) - ch(y, b.axis));
      let sum = 0;
      for (const i of b.items) sum += ch(i, b.axis) * hist[i];
      const mean = sum / b.total;
      let at = b.items.findIndex((i) => ch(i, b.axis) > mean);
      if (at < 1) at = b.items.length >> 1;
      boxes.splice(k, 1, measure(b.items.slice(0, at)), measure(b.items.slice(at)));
    }
    const rgb = new Uint8Array(768);
    boxes.forEach((b, n) => { for (let c = 0; c < 3; c++) { let s = 0; for (const i of b.items) s += ch(i, c) * hist[i]; rgb[n * 3 + c] = Math.round((s / b.total) * (255 / 63)); } });
    return { rgb, n: boxes.length, near: new Int16Array(262144).fill(-1) };
  }
  function nearest(pal, key) {
    const [r, g, b] = [(key >> 12) & 63, (key >> 6) & 63, key & 63].map((v) => v * (255 / 63));
    let best = 0, dist = Infinity;
    for (let i = 0; i < pal.n; i++) {
      const d = 2 * (pal.rgb[i * 3] - r) ** 2 + 4 * (pal.rgb[i * 3 + 1] - g) ** 2 + 3 * (pal.rgb[i * 3 + 2] - b) ** 2;
      if (d < dist) { dist = d; best = i; }
    }
    return (pal.near[key] = best);
  }
  const keyOf = (px, i) => ((px[i] >> 2) << 12) | ((px[i + 1] >> 2) << 6) | (px[i + 2] >> 2);

  const lzwNext = new Int16Array(4096 * 256);
  function gifFile(w, h, pal) {
    let buf = new Uint8Array(1 << 18);
    let len = 0;
    const byte = (v) => { if (len === buf.length) { const b = new Uint8Array(len * 2); b.set(buf); buf = b; } buf[len++] = v; };
    const word = (v) => { byte(v & 255); byte(v >> 8); };
    const text = (s) => { for (const c of s) byte(c.charCodeAt(0)); };
    text('GIF89a'); word(w); word(h); byte(0xf7); byte(0); byte(0);
    for (const v of pal.rgb) byte(v);
    byte(0x21); byte(0xff); byte(11); text('NETSCAPE2.0'); byte(3); byte(1); word(0); byte(0); // plays for ever
    const before = new Uint8Array(w * h).fill(HOLE);
    const now = new Uint8Array(w * h);
    let bits = 0, held = 0, block = 0, fill = 0;
    const out = (v) => { if (fill === 0) { block = len; byte(0); } byte(v); if (++fill === 255) { buf[block] = 255; fill = 0; } };
    return {
      get size() { return len; },
      frame(px, delay) {
        for (let i = 0, p = 0; i < now.length; i++, p += 4) {
          if (px[p + 3] < 128) { now[i] = HOLE; continue; }
          const key = keyOf(px, p);
          let c = pal.near[key];
          if (c < 0) c = nearest(pal, key);
          if (c === before[i]) now[i] = HOLE; else { now[i] = c; before[i] = c; }
        }
        byte(0x21); byte(0xf9); byte(4); byte(0x05); word(delay); byte(HOLE); byte(0);
        byte(0x2c); word(0); word(0); word(w); word(h); byte(0);
        byte(8);
        bits = held = fill = 0;
        let size = 9, next = 258;
        const emit = (code) => { held |= code << bits; bits += size; while (bits >= 8) { out(held & 255); held >>>= 8; bits -= 8; } };
        lzwNext.fill(0);
        emit(CLEAR);
        let cur = now[0];
        for (let i = 1; i < now.length; i++) {
          const at = (cur << 8) | now[i];
          const known = lzwNext[at];
          if (known) { cur = known; continue; }
          emit(cur);
          if (next === 4096) { emit(CLEAR); lzwNext.fill(0); size = 9; next = 258; }
          else { if (next === 1 << size) size++; lzwNext[at] = next++; }
          cur = now[i];
        }
        emit(cur);
        emit(257);
        if (bits > 0) out(held & 255);
        if (fill) buf[block] = fill;
        byte(0);
      },
      done(last) { byte(last); return new Blob([buf.subarray(0, len)], { type: 'image/gif' }); },
    };
  }

  // Draws the tiles one by one, with their corners and their border
  function cutter(doc, src, e, meta, scale) {
    const [cols, rows] = LAYOUTS[meta.layout];
    const w = (W - meta.gap * (cols - 1)) / cols;
    const h = (meta.h - meta.gap * (rows - 1)) / rows;
    const tw = Math.round((cols === 1 ? W : PART_W) * scale);
    const th = Math.max(1, Math.round((h / w) * tw));
    const make = (cw, chh) => { const c = doc.createElement('canvas'); c.width = cw; c.height = chh; return c.getContext('2d', { willReadFrequently: true }); };
    const sheet = make(W, meta.h);
    const tile = make(tw, th);
    tile.imageSmoothingQuality = 'high';
    const k = tw / w;
    return {
      n: cols * rows, tw, th, canvas: tile.canvas,
      paint: () => paint(sheet, src, e, meta.h),
      draw(i) {
        tile.clearRect(0, 0, tw, th);
        tile.save();
        tile.beginPath();
        tile.roundRect(0, 0, tw, th, meta.round * k);
        tile.clip();
        tile.drawImage(sheet.canvas, (i % cols) * (w + meta.gap), Math.floor(i / cols) * (h + meta.gap), w, h, 0, 0, tw, th);
        tile.restore();
        if (meta.style !== 'none') {
          const t = 2 * k;
          tile.strokeStyle = meta.color;
          tile.lineWidth = t;
          tile.beginPath();
          tile.roundRect(t / 2, t / 2, tw - t, th - t, Math.max(0, meta.round * k - t / 2));
          tile.stroke();
        }
      },
      pixels(i) { this.draw(i); return tile.getImageData(0, 0, tw, th).data; },
    };
  }

  // One try with these settings; null when a file would get too big
  async function gifs(doc, src, e, meta, fps, scale, last, tell) {
    const cut = cutter(doc, src, e, meta, scale);
    const len = Math.max(CLIP_MIN, e.to - e.from);
    const frames = Math.max(1, Math.round(len * fps));
    const at = (i) => Math.min(e.to - 0.001, e.from + i / fps);
    const hist = Array.from({ length: cut.n }, () => new Uint32Array(262144));
    const looks = Math.min(frames, 14);
    for (let i = 0; i < looks; i++) {
      await src.seek(at(Math.floor((i * frames) / looks)));
      cut.paint();
      for (let t = 0; t < cut.n; t++) { const px = cut.pixels(t); for (let p = 0; p < px.length; p += 4) if (px[p + 3] > 127) hist[t][keyOf(px, p)]++; }
      tell(Math.round((i / looks) * 10));
      await breathe();
    }
    const files = hist.map((x) => gifFile(cut.tw, cut.th, palette(x)));
    for (let i = 0; i < frames; i++) {
      await src.seek(at(i));
      cut.paint();
      const delay = Math.round(((i + 1) * 100) / fps) - Math.round((i * 100) / fps);
      for (let t = 0; t < cut.n; t++) files[t].frame(cut.pixels(t), delay);
      const big = Math.max(...files.map((x) => x.size));
      if (big > PART_MAX || (i > 12 && (big / (i + 1)) * frames > PART_MAX * 1.25)) return null;
      tell(10 + Math.round(((i + 1) / frames) * 89));
      await breathe();
    }
    return files.map((x) => x.done(last));
  }
  async function cutParts(doc, src, e, meta, { fps, patch }, tell) {
    if (!src.moving) {
      const cut = cutter(doc, src, e, meta, 1);
      cut.paint();
      const files = [];
      for (let i = 0; i < cut.n; i++) { cut.draw(i); files.push(await new Promise((ok, no) => cut.canvas.toBlob((b) => (b ? ok(b) : no(new Error('picture'))), 'image/png'))); }
      return { files, ext: 'png', less: false };
    }
    src.pause();
    const steps = [[fps, 1], [Math.min(fps, 15), 1], [Math.min(fps, 10), 1], [Math.min(fps, 10), 0.8], [Math.min(fps, 10), 0.6], [8, 0.45], [6, 0.3]].filter((s, i, all) => !i || String(s) !== String(all[i - 1]));
    for (const [n, scale] of steps) {
      const files = await gifs(doc, src, e, meta, n, scale, patch ? 0x21 : 0x3b, tell);
      if (files) return { files, ext: 'gif', less: n !== fps || scale !== 1 };
    }
    throw new Error('too big');
  }

  // A zip without compression: Steam shows a file window where a folder should be chosen, so the parts travel in one file
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  async function zip(entries) {
    const out = [];
    const index = [];
    let at = 0;
    const d = new Date();
    const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const day = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    const pack2 = (list) => { const v = new DataView(new ArrayBuffer(list.reduce((s, [n]) => s + n, 0))); let o = 0; for (const [n, x] of list) { if (n === 2) v.setUint16(o, x, true); else v.setUint32(o, x, true); o += n; } return v.buffer; };
    for (const [name, blob] of entries) {
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const label = new TextEncoder().encode(name);
      let c = 0xffffffff;
      for (let i = 0; i < bytes.length; i++) c = crcTable[(c ^ bytes[i]) & 255] ^ (c >>> 8);
      const same = [[2, 20], [2, 0x800], [2, 0], [2, time], [2, day], [4, (c ^ 0xffffffff) >>> 0], [4, bytes.length], [4, bytes.length], [2, label.length], [2, 0]];
      out.push(pack2([[4, 0x04034b50], ...same]), label, bytes);
      index.push(pack2([[4, 0x02014b50], [2, 20], ...same, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]]), label);
      at += 30 + label.length + bytes.length;
    }
    const size = index.reduce((s, x) => s + x.byteLength, 0);
    return new Blob([...out, ...index, pack2([[4, 0x06054b50], [2, 0], [2, 0], [2, entries.length], [2, entries.length], [4, size], [4, at], [2, 0]])], { type: 'application/zip' });
  }

  // ---------- The panel. One per Studio window: it survives the rebuilds of the page around it ----------
  function editor(doc, api) {
    const win = doc.defaultView || window;
    const el = (tag, cls, text) => node(doc, tag, cls, text);
    const button = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
    const root = el('div', 'lb-edit');
    const cur = { meta: clean({}), edit: { ...EDIT }, src: null, srcBlob: null, sent: null };
    let busy = false;
    let note = '';
    let refs = {};
    let loading = 0;
    const cutOpt = { fps: 15, patch: false, who: 0 };

    const status = () => { if (refs.note) refs.note.textContent = note; };
    const mark = () => { note = ''; status(); };
    async function take(file) {
      if (!file || busy) return;
      const mine = ++loading;
      const tell = (text) => { note = text; if (refs.dropNote) refs.dropNote.textContent = text; status(); };
      if (!/^(image|video)\//.test(file.type)) return tell(T.bad);
      if (file.size > SRC_MAX) return tell(T.big);
      try {
        const src = await openSource(doc, file);
        if (mine !== loading || !src.w || !src.h) { src.close(); return; }
        cur.src?.close();
        cur.src = src;
        cur.srcBlob = file;
        cur.sent = null;
        cur.edit = { ...EDIT, size: cur.edit.size, to: Math.min(src.dur, CLIP_MAX) };
        cur.meta.h = heightOf(cur.edit.size, src);
        mark();
        draw();
      } catch (err) { console.warn('[Lyra Studio] workshop', err); tell(T.bad); }
    }

    // Asks for the place first (that needs the click), then cuts. Several parts come as one zip
    async function saveParts() {
      if (busy || !cur.src) return;
      const c = cur;
      const base = `${line(c.meta.title, 40).replace(/[^\p{L}\p{N} _-]+/gu, '').trim() || 'lyra'}`;
      const meta = { ...clean(c.meta), h: heightOf(c.edit.size, c.src) };
      let result = null;
      const work = async () => { result = await cutParts(doc, c.src, c.edit, meta, cutOpt, (p) => { note = T.cutting(p); status(); }); return result.files.map((b, i) => [`${base}-${T.part.toLowerCase()}-${String(i + 1).padStart(2, '0')}.${result.ext}`, b]); };
      busy = true;
      root.classList.add('is-busy');
      status();
      const said = note;
      note = T.pick;
      status();
      try {
        const many = LAYOUTS[meta.layout][0] * LAYOUTS[meta.layout][1] > 1;
        const name = many ? `${base}.zip` : `${base}.${c.src.moving ? 'gif' : 'png'}`;
        if (!await api.saveFile(win, name, async () => { const list = await work(); return many ? zip(list) : list[0][1]; })) throw Object.assign(new Error('cancelled'), { name: 'AbortError' });
        note = T.cutDone(result.files.length, (Math.max(...result.files.map((b) => b.size)) / 1e6).toLocaleString(DE ? 'de' : 'en', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), result.less);
      } catch (err) {
        if (err?.name === 'AbortError') note = said; else { console.warn('[Lyra Studio] parts', err); note = T.fail; }
      }
      busy = false;
      root.classList.remove('is-busy');
      status();
    }

    // Publishes the parts one after the other. What is already up stays known, so a second try goes on instead of doubling it
    const partsKey = (c) => JSON.stringify([c.edit, clean(c.meta), c.srcBlob.size, c.srcBlob.name, cutOpt.fps, cutOpt.who]);
    async function sendParts() {
      if (busy || !cur.src) return;
      const c = cur;
      const meta = { ...clean(c.meta), h: heightOf(c.edit.size, c.src) };
      const key = partsKey(c);
      busy = true;
      root.classList.add('is-busy');
      status();
      const say = (text) => { note = text; status(); };
      let run = c.sent?.key === key ? c.sent : null;
      try {
        const steam = await api.loadPublish();
        const why = steam.ready();
        if (why) throw Object.assign(new Error(why), { code: why });
        if (run && run.ids.length === run.files.length) say(T.sentAll);
        else {
          if (!run) {
            const { files } = await cutParts(doc, c.src, c.edit, meta, { fps: cutOpt.fps, patch: false }, (p) => say(T.cutting(p)));
            run = c.sent = { key, files, ids: [], agree: false };
          }
          const n = run.files.length;
          while (run.ids.length < n) {
            const i = run.ids.length + 1;
            say(T.sending(i, n));
            const item = await steam.publish(run.files[i - 1], { title: `${meta.title || 'Lyra'}${n > 1 ? ` ${i}` : ''}`, visibility: cutOpt.who });
            run.ids.push(item.id);
            run.agree ||= item.agreement;
          }
          say(T.sent(n) + (run.agree ? ` ${T.agree}` : ''));
        }
      } catch (err) {
        console.warn('[Lyra Studio] upload', err);
        const code = err?.code === 'refused' && [15, 24, 112].includes(err.result) ? 'limited' : err?.code === 'refused' && [25, 84].includes(err.result) ? 'often' : err?.code;
        const words = [T.e[code] ? T.e[code] + (['refused', 'storage'].includes(code) ? ` (${err.result ?? '?'}).` : '') : T.fail];
        if (err?.unsure) words.push(T.unsure);
        if (run?.ids.length) words.push(T.stopped(run.ids.length, run.files.length));
        say(words.join(' '));
      }
      busy = false;
      root.classList.remove('is-busy');
      status();
      refs.sent?.();
    }

    function workshop(name) {
      const g = el('div', 'lb-group lb-cut');
      g.append(el('h4', '', T.cut), name);
      const row = el('div', 'lb-cut-row');
      if (cur.src.moving) {
        const box = el('div', 'lb-cut-opt');
        box.append(el('span', 'lb-label', T.fps), seg([10, 15, 24, 30].map((n) => [n, String(n)]), cutOpt.fps, (v) => { cutOpt.fps = v; }, T.fps));
        const box2 = el('div', 'lb-cut-opt');
        box2.append(el('span', 'lb-label', T.patch), seg([[false, T.off], [true, T.on]], cutOpt.patch, (v) => { cutOpt.patch = v; }, T.patch));
        box2.title = T.patchSub;
        row.append(box, box2);
      }
      const who = el('div', 'lb-cut-opt');
      who.append(el('span', 'lb-label', T.who), seg([[0, T.who0], [1, T.who1], [2, T.who2]], cutOpt.who, (v) => { cutOpt.who = v; }, T.who));
      row.appendChild(who);
      g.appendChild(row);
      const sent = el('div', 'lb-sent');
      refs.sent = () => {
        sent.textContent = '';
        const ids = cur.sent?.ids || [];
        if (!ids.length) return;
        sent.appendChild(el('span', 'lb-label', T.items));
        const chips = el('div', 'lb-chips');
        ids.forEach((id, i) => chips.appendChild(button('', `${T.part} ${i + 1}`, () => api.openItem(id))));
        chips.appendChild(button('is-go', T.showcases, api.openShowcases));
        sent.appendChild(chips);
      };
      refs.sent();
      g.appendChild(sent);
      if (cur.src.moving) g.appendChild(el('small', '', `${T.patch}: ${T.patchSub}`));
      g.appendChild(el('small', '', T.risk));
      return g;
    }

    function foot() {
      const bar = el('div', 'lb-foot');
      const say = refs.note = el('span', '', note);
      say.setAttribute('role', 'status');
      const btn = button('aura-action-btn', '', saveParts);
      const parts = () => { const [a, b] = LAYOUTS[cur.meta.layout]; return a * b; };
      let armed = 0;
      const calm = () => { clearTimeout(armed); armed = 0; send.textContent = T.send; };
      const send = button('aura-action-btn is-primary', T.send, () => {
        if (busy) return;
        if (!armed) { send.textContent = T.sendSure(parts()); armed = setTimeout(calm, 5000); return; }
        calm();
        sendParts();
      });
      refs.count = () => { btn.textContent = T.cutBtn(parts()); calm(); };
      refs.count();
      bar.append(say, button('aura-action-btn', T.swap, () => { if (!busy) { refs.input.value = ''; refs.input.click(); } }), btn, send);
      return bar;
    }

    // ---- small controls in the look of the Studio
    function seg(options, value, fn, label) {
      const box = el('div', 'aura-seg');
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', label);
      for (const [v, text] of options) {
        const b = button('', text, () => { for (const x of box.children) x.setAttribute('aria-pressed', String(x === b)); fn(v); });
        b.setAttribute('aria-pressed', String(v === value));
        box.appendChild(b);
      }
      return box;
    }
    function slider(label, value, [min, max, step], show, fn) {
      const box = el('label', 'lb-slider');
      const input = el('input');
      Object.assign(input, { type: 'range', min, max, step });
      input.value = value;
      const val = el('b', '', show(value));
      input.addEventListener('input', () => { val.textContent = show(Number(input.value)); fn(Number(input.value)); });
      box.append(el('span', '', label), val, input);
      box.set = (v) => { input.value = v; val.textContent = show(v); };
      return box;
    }
    const group = (title, ...kids) => { const g = el('div', 'lb-group'); g.append(el('h4', '', title), ...kids); return g; };
    const pct = (v) => `${Math.round(v * 100)} %`;

    function stage() {
      const { meta, edit, src } = cur;
      const card = el('div', 'lyra-box lb-stage');
      const view = el('div', 'lyra-box-view');
      const canvas = el('canvas', 'lyra-box-media');
      canvas.width = W;
      canvas.height = heightOf(edit.size, src);
      const edge = el('i', 'lyra-box-edge');
      view.append(canvas, edge);
      card.appendChild(view);
      const redress = () => { meta.h = canvas.height; dress(view, canvas, edge, meta); };
      redress();
      // Drag the picture inside its frame
      let grab = null;
      view.addEventListener('pointerdown', (e) => { if (e.button || busy) return; grab = { x: e.clientX, y: e.clientY, ex: edit.x, ey: edit.y }; view.setPointerCapture(e.pointerId); });
      view.addEventListener('pointermove', (e) => {
        if (!grab) return;
        const k = W / view.getBoundingClientRect().width;
        const s = Math.max(W / src.w, canvas.height / src.h) * edit.zoom;
        const [rx, ry] = [W - src.w * s, canvas.height - src.h * s];
        if (rx < -0.5) edit.x = num(grab.ex + ((e.clientX - grab.x) * k) / rx, 0, 1, 0.5);
        if (ry < -0.5) edit.y = num(grab.ey + ((e.clientY - grab.y) * k) / ry, 0, 1, 0.5);
        mark();
      });
      view.addEventListener('lostpointercapture', () => { grab = null; });
      refs.redress = redress;
      refs.resize = () => { canvas.height = heightOf(edit.size, src); redress(); };
      refs.canvas = canvas;
      const ctx = canvas.getContext('2d');
      const mine = src;
      let turning = false;
      if (src.moving) src.seek(edit.from).then(() => { if (cur.src === mine && !busy) src.play(); });
      (function loop() {
        if (cur.src !== mine || refs.canvas !== canvas) return;
        win.requestAnimationFrame(loop);
        if (busy) return;
        if (!canvas.isConnected) { src.pause(); return; }
        if (src.moving && !turning && !refs.held) {
          const t = src.time;
          if (t >= edit.to - 0.02 || t >= src.dur - 0.02 || t < edit.from - 0.05) { turning = true; src.seek(edit.from).then(() => { turning = false; if (!busy) src.play(); }); } else src.play();
          if (refs.head) refs.head.style.left = `${(t / src.dur) * 100}%`;
        }
        try { paint(ctx, src, edit, canvas.height); } catch {}
      })();
      return card;
    }

    function trim() {
      const { edit, src } = cur;
      const g = el('div', 'lb-trim');
      const top = el('div', 'lb-trim-top');
      const info = el('span', '');
      top.append(el('h4', '', T.trim), el('small', '', T.trimSub), info);
      const bar = el('div', 'lb-trim-bar');
      const range = el('div', 'lb-trim-range');
      const head = refs.head = el('i', 'lb-trim-head');
      const show = () => {
        range.style.left = `${(edit.from / src.dur) * 100}%`;
        range.style.width = `${((edit.to - edit.from) / src.dur) * 100}%`;
        const f = (v) => v.toLocaleString(DE ? 'de' : 'en', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
        info.textContent = `${f(edit.from)} – ${f(edit.to)} ${T.sec}  ·  ${f(edit.to - edit.from)} ${T.sec}`;
        for (const [h, v] of [[a, edit.from], [b, edit.to]]) { h.setAttribute('aria-valuenow', v.toFixed(1)); h.setAttribute('aria-valuemax', src.dur.toFixed(1)); }
      };
      const set = (which, v) => {
        const len = edit.to - edit.from;
        if (which === 'from') { edit.from = num(v, 0, Math.max(0, src.dur - CLIP_MIN), 0); edit.to = num(edit.to, edit.from + CLIP_MIN, Math.min(src.dur, edit.from + CLIP_MAX), src.dur); }
        else if (which === 'to') { edit.to = num(v, Math.min(CLIP_MIN, src.dur), src.dur, src.dur); edit.from = num(edit.from, Math.max(0, edit.to - CLIP_MAX), Math.max(0, edit.to - CLIP_MIN), 0); }
        else { edit.from = num(v, 0, src.dur - len, 0); edit.to = edit.from + len; }
        show();
        mark();
        src.pause();
        src.seek(which === 'to' ? Math.max(edit.from, edit.to - 0.05) : edit.from);
      };
      const handle = (which, name) => {
        const h = el('b', `is-${which}`);
        h.tabIndex = 0;
        h.setAttribute('role', 'slider');
        h.setAttribute('aria-label', name);
        h.setAttribute('aria-valuemin', '0');
        h.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); set(which, edit[which] + d * (e.shiftKey ? 1 : 0.1)); } });
        return h;
      };
      const a = handle('from', T.from);
      const b = handle('to', T.to);
      range.append(a, b);
      bar.append(range, head);
      bar.addEventListener('pointerdown', (e) => {
        if (e.button || busy) return;
        const r = bar.getBoundingClientRect();
        const t = (x) => ((x - r.left) / r.width) * src.dur;
        const which = e.target === a ? 'from' : e.target === b ? 'to' : 'both';
        const off = which === 'both' ? (e.target === range ? t(e.clientX) - edit.from : (edit.to - edit.from) / 2) : 0;
        refs.held = true;
        bar.setPointerCapture(e.pointerId);
        const move = (ev) => set(which, t(ev.clientX) - off);
        if (which === 'both') move(e);
        bar.addEventListener('pointermove', move);
        bar.addEventListener('lostpointercapture', () => { bar.removeEventListener('pointermove', move); refs.held = false; }, { once: true });
      });
      g.append(top, bar);
      show();
      return g;
    }

    function controls() {
      const { meta, edit, src } = cur;
      const grid = el('div', 'lb-grid');
      const re = () => { refs.redress(); mark(); };
      // Layout
      const layout = seg(Object.keys(LAYOUTS).map((k) => [k, T[k]]), meta.layout, (v) => { meta.layout = v; refs.count?.(); re(); }, T.layout);
      const size = seg([['430', '750 × 430'], ['600', '750 × 600'], ['auto', T.auto]], edit.size, (v) => { edit.size = v; refs.resize(); mark(); }, T.size);
      const zoom = slider(T.zoom, edit.zoom, [1, 4, 0.01], pct, (v) => { edit.zoom = v; mark(); });
      // Colours
      const sl = {
        bright: slider(T.bright, edit.bright, [0.4, 1.8, 0.01], pct, (v) => { edit.bright = v; tone(); }),
        contrast: slider(T.contrast, edit.contrast, [0.4, 2, 0.01], pct, (v) => { edit.contrast = v; tone(); }),
        sat: slider(T.sat, edit.sat, [0, 2.5, 0.01], pct, (v) => { edit.sat = v; tone(); }),
      };
      const chips = el('div', 'lb-chips');
      const lit = () => { for (const c of chips.children) { const p = PRESETS[c.dataset.p]; c.setAttribute('aria-pressed', String(p[0] === edit.bright && p[1] === edit.contrast && p[2] === edit.sat)); } };
      const tone = () => { lit(); mark(); };
      for (const [k, p] of Object.entries(PRESETS)) {
        const c = button('', T[k], () => { [edit.bright, edit.contrast, edit.sat] = p; sl.bright.set(p[0]); sl.contrast.set(p[1]); sl.sat.set(p[2]); tone(); });
        c.dataset.p = k;
        chips.appendChild(c);
      }
      lit();
      // Tiles
      const color = el('label', 'lb-color');
      const pick = el('input');
      pick.type = 'color';
      pick.value = meta.color;
      const hex = el('b', '', meta.color);
      pick.addEventListener('input', () => { meta.color = pick.value; hex.textContent = pick.value; re(); });
      color.append(el('span', '', T.color), hex, pick);
      color.hidden = meta.style === 'none';
      const style = seg(STYLES.map((s) => [s, T[s]]), meta.style, (v) => { meta.style = v; color.hidden = v === 'none'; re(); }, T.style);
      // Words
      const name = el('label', 'lb-field');
      const input = el('input');
      input.type = 'text';
      input.maxLength = 60;
      input.placeholder = 'Lyra';
      input.value = meta.title;
      input.addEventListener('input', () => { meta.title = line(input.value, 60); mark(); });
      name.append(el('span', '', T.title), input);
      grid.append(
        group(T.layout, layout, size, zoom, el('small', '', T.move)),
        group(T.colors, chips, sl.bright, sl.contrast, sl.sat),
        group(T.frame, slider(T.gap, meta.gap, [0, 16, 1], (v) => `${v} px`, (v) => { meta.gap = v; re(); }), slider(T.round, meta.round, [0, 28, 1], (v) => `${v} px`, (v) => { meta.round = v; re(); }), style, color),
        workshop(name),
      );
      return grid;
    }

    function draw() {
      refs = {};
      root.textContent = '';
      const tabs = el('div', 'lb-tabs');
      const up = button('is-upload', T.upload, api.openUpload);
      up.title = T.uploadTip;
      tabs.appendChild(up);
      root.appendChild(tabs);

      const input = refs.input = el('input');
      input.type = 'file';
      input.accept = 'image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/quicktime';
      input.hidden = true;
      input.addEventListener('change', () => take(input.files?.[0]));
      root.appendChild(input);
      if (!cur.src) {
        const d = button('lb-drop', '', () => input.click());
        const sub = refs.dropNote = el('span', '', note || T.dropSub);
        d.append(el('b', '', T.drop), sub);
        root.appendChild(d);
      } else {
        root.appendChild(stage());
        if (cur.src.moving) root.appendChild(trim());
        root.appendChild(controls());
        root.appendChild(foot());
        status();
      }
    }

    for (const type of ['dragenter', 'dragover']) root.addEventListener(type, (e) => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { e.preventDefault(); root.classList.add('is-drop'); } });
    root.addEventListener('dragleave', (e) => { if (!root.contains(e.relatedTarget)) root.classList.remove('is-drop'); });
    root.addEventListener('drop', (e) => { e.preventDefault(); root.classList.remove('is-drop'); take(e.dataTransfer?.files?.[0]); });
    draw();
    root.take = take;
    root.quit = () => { loading++; cur.src?.close(); cur.src = null; };
    return root;
  }

  window.__LYRA_BOX__ = { editor, openSource, cutParts, clean };
})();
