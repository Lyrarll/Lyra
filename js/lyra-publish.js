/* Lyra: puts the parts from the editor into the Steam workshop or the artwork of the person signed in (js/lyra-box.js, "Auf Steam hochladen").
   Goes through the connection Steam's own window already has: no password, cookie or token is read, and nothing is sent
   anywhere but to Steam. For every part: ask Steam for a place in its cloud, send the file there, publish it.
   Only runs after two clicks in Lyra Studio. This is not an official way in: Steam can change or close it.
   Message numbers and fields: github.com/SteamDatabase/Protobufs (cloud, clientserver_ucm). */
(() => {
  'use strict';
  if (window.__LYRA_PUBLISH__) return;

  const SERVICE = 151;
  const PUBLISH = 7311;
  const PUBLISHED = 7312;
  const PROTO = 0x80000000;
  const CLOUD_APP = 767; // where Steam keeps community pictures
  const SHOW_APP = 480; // Steam's own example app: its workshop is open to everyone
  const ART = 3; // kind of item: artwork, as from Steam's own artwork page, "not for a game"
  const MAX = 5 * 1024 * 1024;

  // ---------- Protobuf, just as much as these messages need ----------
  function encode(fields) { // [[number, value]]: number, boolean, text or bytes
    const out = [];
    const varint = (v) => { let n = BigInt(v); while (n > 127n) { out.push(Number(n & 127n) | 128); n >>= 7n; } out.push(Number(n)); };
    for (const [id, value] of fields) {
      if (typeof value === 'string') { const b = new TextEncoder().encode(value); varint(id * 8 + 2); varint(b.length); for (const x of b) out.push(x); }
      else { varint(id * 8); varint(Number(value)); }
    }
    return new Uint8Array(out);
  }
  function decode(bytes) { // Map: number -> values (BigInt for numbers, bytes for the rest)
    const map = new Map();
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let at = 0;
    const need = (n) => { if (n < 0 || at + n > bytes.length) throw new Error('short message'); };
    const varint = () => { let n = 0n; for (let s = 0n; s < 70n; s += 7n) { need(1); const b = bytes[at++]; n |= BigInt(b & 127) << s; if (b < 128) return n; } throw new Error('bad number'); };
    while (at < bytes.length) {
      const tag = Number(varint());
      let v;
      if ((tag & 7) === 0) v = varint();
      else if ((tag & 7) === 1) { need(8); v = view.getBigUint64(at, true); at += 8; }
      else if ((tag & 7) === 5) { need(4); v = BigInt(view.getUint32(at, true)); at += 4; }
      else if ((tag & 7) === 2) { const n = Number(varint()); need(n); v = bytes.subarray(at, at + n); at += n; }
      else throw new Error('bad field');
      const id = tag >>> 3;
      if (map.has(id)) map.get(id).push(v); else map.set(id, [v]);
    }
    return map;
  }
  const text = (map, id) => { const v = map.get(id)?.[0]; return v instanceof Uint8Array ? new TextDecoder().decode(v) : ''; };
  const number = (map, id) => { const v = map.get(id)?.[0]; return typeof v === 'bigint' ? Number(v) : 0; };

  // ---------- Steam's connection ----------
  const fail = (code, more) => Object.assign(new Error(`${code}${more ? ` ${more}` : ''}`), { code }, more && typeof more === 'number' ? { result: more } : null);
  function line() {
    for (const w of [window.opener, window]) {
      try {
        const cm = w?.App?.m_cm;
        const pipe = w?.SteamClient?.SharedConnection;
        if (cm?.m_hSharedConnection && typeof pipe?.SendMsgAndAwaitBinaryResponse === 'function') {
          if (!cm.m_bLoggedOn) throw fail('offline');
          return (packet) => pipe.SendMsgAndAwaitBinaryResponse(cm.m_hSharedConnection, packet);
        }
      } catch (err) { if (err?.code) throw err; }
    }
    throw fail('changed'); // Steam looks different inside than this script expects
  }
  async function call(msg, fields, method) {
    const send = line();
    const head = encode(method ? [[12, method]] : []);
    const body = encode(fields);
    const packet = new Uint8Array(8 + head.length + body.length);
    const view = new DataView(packet.buffer);
    view.setUint32(0, (msg | PROTO) >>> 0, true);
    view.setUint32(4, head.length, true);
    packet.set(head, 8);
    packet.set(body, 8 + head.length);
    let bin = '';
    for (const b of packet) bin += String.fromCharCode(b);
    const raw = await new Promise((ok, no) => {
      const timer = setTimeout(() => no(fail('silent')), 45000);
      Promise.resolve(send(btoa(bin))).then((r) => { clearTimeout(timer); ok(r); }, () => { clearTimeout(timer); no(fail('silent')); });
    });
    const bytes = raw instanceof Uint8Array ? raw : new Uint8Array(raw);
    if (bytes.length < 8) throw fail('silent');
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const code = (dv.getUint32(0, true) & ~PROTO) >>> 0;
    const cut = 8 + dv.getUint32(4, true);
    if (cut > bytes.length) throw fail('silent');
    return { code, result: number(decode(bytes.subarray(8, cut)), 13), body: decode(bytes.subarray(cut)) };
  }

  const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  const HOST = /^steam(?:cloud|ugc)[a-z0-9-]*\.(?:storage\.googleapis\.com|blob\.core\.windows\.net|s3[a-z0-9.-]*\.amazonaws\.com)$/;

  // Into Steam's cloud; nothing is published yet. Returns the name it has there.
  // Steam's storage for community pictures (open: true) takes files from its own window. The regional ones, in Europe above all, do not
  async function store(bytes, ext) {
    let first = null;
    for (const open of [true, false]) {
      try { return await put(bytes, ext, open); }
      catch (err) { if (!['blocked', 'refused', 'place'].includes(err?.code)) throw err; console.warn(`[Lyra Studio] upload, ${open ? 'open' : 'regional'} storage:`, err.message); first ??= err; }
    }
    throw first;
  }
  async function put(bytes, ext, open) {
    const sha = hex(await crypto.subtle.digest('SHA-1', bytes));
    const name = `lyra_${hex(crypto.getRandomValues(new Uint8Array(8)))}.${ext}`;
    const begin = await call(SERVICE, [[1, CLOUD_APP], [2, bytes.length], [3, name], [4, sha], [5, open]], 'Cloud.BeginHTTPUpload#1');
    if (begin.result !== 1) throw fail('refused', begin.result);
    const commit = (arrived) => call(SERVICE, [[1, arrived], [2, CLOUD_APP], [3, sha], [4, name]], 'Cloud.CommitHTTPUpload#1');
    try {
      const url = new URL(`https://${text(begin.body, 3)}${text(begin.body, 4)}`);
      if (!number(begin.body, 5) || !HOST.test(url.hostname) || url.port || url.username) throw fail('place', `${url.host} ${number(begin.body, 5) ? 'https' : 'http'}`);
      const headers = {};
      for (const h of begin.body.get(6) || []) { const m = decode(h); const key = text(m, 1); if (!/^(?:host|content-length)$/i.test(key)) headers[key] = text(m, 2); }
      const stop = new AbortController();
      const timer = setTimeout(() => stop.abort(), 180000);
      let r;
      try { r = await fetch(url.href, { method: 'PUT', headers, body: bytes, credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer', signal: stop.signal }); }
      catch { throw fail('blocked'); } // this storage does not talk to Steam's window, or the line is down
      finally { clearTimeout(timer); }
      if (!r.ok) throw fail('storage', r.status);
    } catch (err) {
      await commit(false).catch(() => {});
      throw err;
    }
    const kept = await commit(true);
    if (kept.result !== 1 || !number(kept.body, 1)) throw fail('refused', kept.result);
    return name;
  }

  // One part. The id of the new workshop item; an error with unsure: true when Steam may have made it anyway
  async function publish(blob, { title, visibility, art = false, patch = true }) {
    const ext = { 'image/gif': 'gif', 'image/png': 'png' }[blob.type];
    const bytes = new Uint8Array(await blob.arrayBuffer());
    if (!ext || !bytes.length || bytes.length > MAX) throw fail('file');
    // The last byte says "end of picture". Without it Steam keeps a tall or moving picture as it is instead of shrinking it; browsers do not mind
    if (patch && bytes.at(-1) === { gif: 0x3b, png: 0x82 }[ext]) bytes[bytes.length - 1] = 0x21;
    const name = await store(bytes, ext);
    let r;
    try {
      r = await call(PUBLISH, [[1, CLOUD_APP], [2, name], [3, name], [4, art ? CLOUD_APP : SHOW_APP], [5, title], [6, ''], [9, false], [10, visibility], [11, art ? ART : 0]]);
    } catch (err) { throw Object.assign(err, { unsure: err.code === 'silent' }); }
    const result = number(r.body, 1);
    const id = r.body.get(2)?.[0];
    if (r.code !== PUBLISHED || result !== 1 || typeof id !== 'bigint' || id <= 0n) throw Object.assign(fail('refused', result || r.result), { unsure: result === 1 || result === 16 });
    return { id: String(id), agreement: number(r.body, 3) === 1 };
  }

  window.__LYRA_PUBLISH__ = { publish, ready: () => { try { line(); return ''; } catch (err) { return err.code || 'changed'; } } };
})();
