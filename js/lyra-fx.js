/* Lyra: effects over the background (Lyra Studio > Appearance > Effect), main window only.
   Loaded by js/aura-studio.js the first time an effect is switched on. One canvas between the background and the page.
   It rests while a game runs or the window is hidden; with reduced motion it shows a still picture. */
(() => {
  'use strict';
  window.__LYRA_FX__?.stop();

  const rnd = (a, b) => a + Math.random() * (b - a);
  let canvas = null;
  let ctx = null;
  let kind = 'off';
  let level = 50;
  let rest = () => false;
  let list = [];
  let W = 0;
  let H = 0;
  let frame = 0;
  let last = 0;
  let shoot = null;
  let watch = 0;
  let sprite = null;

  // Pieces on a 1920 x 1080 window at full strength
  const MOST = { snow: 420, rain: 520, stars: 420, fireflies: 90, petals: 110, leaves: 80 };
  const MAKE = {
    snow: () => { const z = Math.random(); return { x: rnd(0, W), y: rnd(0, H), r: 0.9 + z * 2.6, v: 22 + z * 58, sway: rnd(6, 26), t: rnd(0, 7), a: 0.35 + z * 0.55 }; },
    rain: () => { const z = Math.random(); return { x: rnd(-H * 0.2, W), y: rnd(0, H), v: 620 + z * 620, len: 10 + z * 18, w: 0.7 + z * 0.8, a: 0.14 + z * 0.3 }; },
    stars: () => { const z = Math.random() ** 3; return { x: rnd(0, W), y: rnd(0, H), r: 0.5 + z * 1.4, a: 0.35 + z * 0.6, t: rnd(0, 7), s: rnd(0.4, 1.7) }; },
    petals: () => { const z = Math.random(); return { x: rnd(0, W), y: rnd(0, H), r: 4 + z * 5, v: 26 + z * 34, sway: rnd(18, 46), t: rnd(0, 7), rot: rnd(0, 6.3), turn: rnd(-1.1, 1.1), c: ['#ffd3e0', '#ffb7cd', '#fff0f4'][Math.floor(rnd(0, 3))], a: 0.5 + z * 0.4 }; },
    leaves: () => { const z = Math.random(); return { x: rnd(0, W), y: rnd(0, H), r: 6 + z * 7, v: 34 + z * 42, sway: rnd(26, 62), t: rnd(0, 7), rot: rnd(0, 6.3), turn: rnd(-1.6, 1.6), c: ['#d9772b', '#c14a24', '#e0a63a', '#8f5a2c'][Math.floor(rnd(0, 4))], a: 0.55 + z * 0.4 }; },
    fireflies: () => ({ x: rnd(0, W), y: rnd(0, H), dir: rnd(0, 6.3), v: rnd(8, 26), r: rnd(7, 15), t: rnd(0, 7), s: rnd(0.5, 1.3) }),
  };

  function glow() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const fill = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    fill.addColorStop(0, 'rgba(255, 255, 214, 1)');
    fill.addColorStop(0.14, 'rgba(240, 250, 130, 0.95)');
    fill.addColorStop(0.4, 'rgba(196, 232, 74, 0.28)');
    fill.addColorStop(1, 'rgba(160, 210, 60, 0)');
    g.fillStyle = fill;
    g.fillRect(0, 0, 64, 64);
    return c;
  }

  // Petals and leaves: they sway, turn, and show their narrow side now and then
  function drift(dt, shape) {
    for (const p of list) {
      p.t += dt;
      p.rot += p.turn * dt;
      p.y += p.v * dt;
      p.x += Math.cos(p.t * 0.9) * p.sway * dt;
      if (p.y > H + 16) { p.y = -16; p.x = rnd(0, W); }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(p.t * 1.3)));
      ctx.globalAlpha = p.a;
      ctx.fillStyle = p.c;
      ctx.beginPath();
      shape(p.r);
      ctx.fill();
      ctx.restore();
    }
  }
  const DRAW = {
    petals(dt) {
      drift(dt, (n) => { ctx.moveTo(-n, 0); ctx.quadraticCurveTo(-n * 0.2, -n * 0.95, n, -n * 0.3); ctx.quadraticCurveTo(n * 0.72, 0, n, n * 0.3); ctx.quadraticCurveTo(-n * 0.2, n * 0.95, -n, 0); });
    },
    leaves(dt) {
      drift(dt, (n) => { ctx.moveTo(-n * 1.3, 0); ctx.quadraticCurveTo(0, -n * 0.95, n * 1.2, 0); ctx.quadraticCurveTo(0, n * 0.95, -n * 1.3, 0); });
    },
    snow(dt) {
      ctx.fillStyle = '#ffffff';
      for (const p of list) {
        p.t += dt;
        p.y += p.v * dt;
        p.x += Math.sin(p.t) * p.sway * dt;
        if (p.y > H + 5) { p.y = -5; p.x = rnd(0, W); }
        ctx.globalAlpha = p.a;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fill();
      }
    },
    rain(dt) {
      ctx.strokeStyle = '#cfe2ff';
      for (const p of list) {
        p.y += p.v * dt;
        p.x += p.v * 0.16 * dt;
        if (p.y > H + 30) { p.y = rnd(-60, -10); p.x = rnd(-H * 0.2, W); }
        ctx.globalAlpha = p.a;
        ctx.lineWidth = p.w;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.len * 0.16, p.y - p.len);
        ctx.stroke();
      }
    },
    stars(dt) {
      ctx.fillStyle = '#ffffff';
      for (const p of list) {
        p.t += dt * p.s;
        ctx.globalAlpha = p.a * (0.55 + 0.45 * Math.sin(p.t));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fill();
      }
      // Now and then a shooting star
      if (!shoot && dt && Math.random() < dt / 14) shoot = { x: rnd(W * 0.1, W * 0.8), y: rnd(0, H * 0.4), t: 0, d: Math.random() < 0.5 ? 1 : -1 };
      if (!shoot) return;
      shoot.t += dt;
      const k = shoot.t / 0.9;
      if (k >= 1) { shoot = null; return; }
      const [x, y] = [shoot.x + shoot.d * k * 420, shoot.y + k * 170];
      const tail = ctx.createLinearGradient(x, y, x - shoot.d * 120, y - 49);
      tail.addColorStop(0, '#ffffff');
      tail.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.globalAlpha = Math.sin(k * Math.PI);
      ctx.strokeStyle = tail;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - shoot.d * 120, y - 49);
      ctx.stroke();
    },
    fireflies(dt) {
      sprite ||= glow();
      for (const p of list) {
        p.t += dt * p.s;
        p.dir += rnd(-2.4, 2.4) * dt;
        p.x += Math.cos(p.dir) * p.v * dt;
        p.y += Math.sin(p.dir) * p.v * dt;
        if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
        if (p.y < -20) p.y = H + 20; else if (p.y > H + 20) p.y = -20;
        ctx.globalAlpha = Math.max(0.04, Math.sin(p.t)) ** 1.5;
        ctx.drawImage(sprite, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      }
    },
  };

  function paint(dt) {
    ctx.clearRect(0, 0, W, H);
    DRAW[kind](dt);
    ctx.globalAlpha = 1;
  }
  // More or fewer pieces without starting over, so the slider does not make everything jump
  function fill() {
    const n = Math.round((MOST[kind] * level * Math.min(2.5, (W * H) / 2073600)) / 100);
    if (list.length > n) list.length = n;
    while (list.length < n) list.push(MAKE[kind]());
  }
  function size() {
    if (!canvas) return;
    const [w, h] = [window.innerWidth, window.innerHeight];
    if (w === W && h === H) return;
    [W, H] = [canvas.width, canvas.height] = [w, h];
    list = [];
    fill();
    paint(0);
  }
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loop(now) {
    frame = requestAnimationFrame(loop);
    const gap = kind === 'stars' || kind === 'fireflies' ? 30 : 15; // slow ones need fewer pictures per second
    if (now - last < gap) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    paint(dt);
  }
  function drive() {
    const go = canvas && !document.hidden && !still() && !rest();
    if (go && !frame) { last = performance.now(); frame = requestAnimationFrame(loop); }
    else if (!go && frame) { cancelAnimationFrame(frame); frame = 0; }
  }

  function stop() {
    cancelAnimationFrame(frame);
    clearInterval(watch);
    frame = 0;
    window.removeEventListener('resize', size);
    document.removeEventListener('visibilitychange', drive);
    canvas?.remove();
    canvas = ctx = shoot = null;
    list = [];
    kind = 'off';
    W = H = 0;
  }
  function set(nextKind, nextLevel, isResting) {
    if (!MAKE[nextKind]) { stop(); return; }
    level = Math.max(5, Math.min(100, Number(nextLevel) || 50));
    if (isResting) rest = isResting;
    if (canvas && nextKind === kind) { fill(); if (!frame) paint(0); return; }
    kind = nextKind;
    list = [];
    shoot = null;
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'lyra-fx';
      canvas.setAttribute('aria-hidden', 'true');
      ctx = canvas.getContext('2d');
      // Above the background video when there is one; a later one puts itself in front of us in the page
      const film = document.getElementById('lyra-bg-video');
      if (film) film.after(canvas); else document.body.prepend(canvas);
      window.addEventListener('resize', size);
      document.addEventListener('visibilitychange', drive);
      watch = setInterval(drive, 1500);
      size();
    } else { fill(); paint(0); }
    drive();
  }
  window.__LYRA_FX__ = { set, stop, state: () => ({ kind, level, count: list.length, moving: Boolean(frame) }) };
})();
