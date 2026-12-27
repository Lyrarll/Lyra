/* ==========================================================================
   AURA EXPRESSIVE — Unified Header Layout & Lifted Bottom-Bar Controller
   Runs only in the main Steam desktop window:
   - Keeps signature Floating Capsule SuperNav dead-center in the 56px header
   - Pins lifted BottomBar ([+], [↓], [👥]) 6px to the left of the leftmost
     visible right-side Steam control (News / Notifications / Account / etc.)
   - Centers the web URL pill cleanly in the left gap between STEAM and SuperNav
     (--aura-url-mid / --aura-url-gap), with automatic in-flow fallback
   - Supports hot-reloading on Millennium skin reload (cleans up previous instance)
   ========================================================================== */
(() => {
  if (/^https?:$/.test(location.protocol) && location.hostname !== "steamloopback.host") return;

  // Clean up any previous instance if Millennium reloads the skin without restarting Steam
  try { window.__AURA_SHELL_CLEANUP__?.(); } catch {}

  // Millennium loads this as a module, where currentScript is null
  const SELF_SRC = document.currentScript?.src || [...document.scripts].find((el) => /\/js\/aura-shell\.js(?:[?#]|$)/.test(el.src))?.src || "";
  const root = document.documentElement;
  if (
    !root.classList.contains("MillenniumWindow_MainSteamWindow") &&
    !/^Steam$/i.test((document.title || "").trim())
  ) return;
  // Central selector map for Client Title Bar (Steam build 2026-12-16).
  // Update ONLY here after a Steam class rehash; run window.__AURA_SHELL_SELFCHECK__() or tools/selector-check.mjs to triage.
  const SHELL_SEL = Object.freeze({
    topbar: ".d6lC1DgobB8-",
    steamPill: ".ytSNyYnMij4-",
    navWrap: ".AvYYV-KXj-0-",
    navCapsule: ".TeJUR2Ktcfk-",
    navBtn: "._9i6wly5eFP8-",
    navLabel: "._7Ncqx72nJZs-",
    urlBar: "._2qaCGzBcyVI-",
    urlText: ".Sp7UnemH-R4-",
    rightCluster: ".lTKivHuJlDM-, .vhl-71y9Fbg-",
    liftedContainer: ".DzHIT5Uwdts-",
    liftedBar: "._--1xTZwIX4E-",
    // Side bar only (js/lyra-rail.js)
    barRow: ".oLRWSnXHl10-",
    barMenus: ".wea-05Lcymo-",
    barSpacer: ".ssydBOE1yxE-",
    steamFace: ".Z66xkr0wN6Q-",
    navArrow: ".qMSrq2IijdQ-",
    navActive: "._1CKlUMeUypQ-",
    windowControls: "._4YWFTMJvaL0-",
    page: ".XE0-5ReyAJc-",
    webHost: ".AG1LMhd36Ls-",
    news: ".g6Q-3IUe2mE-",
    bell: "._56LqNWkTRfo-",
    bellFace: ".NrXJnE7n0oc-",
    account: ".VqBHOVNze5M-",
    accountFace: ".smhvevvCFp8-",
    vr: ".W0GGATzCRKQ-",
    bigPicture: "._-7-qiduVay0-",
    add: ".HlivdmRReCw-",
    downloads: ".sefPSwJDinI-",
    friends: ".h6ztqgqtW-M-",
  });
  const SHELL_OPTIONAL = new Set(["urlBar", "urlText", "navActive", "news", "bell", "bellFace", "account", "accountFace", "vr", "bigPicture"]);
  window.__AURA_SHELL_SEL__ = SHELL_SEL;

  // The profile picture opens the profile (the link of Steam's own menu entry), a right click on it the account menu.
  // Name and arrow keep Steam's menu.
  const pictureOf = (e) => (e.isTrusted && e.target instanceof Element && e.target.closest(SHELL_SEL.accountFace)?.closest(SHELL_SEL.account)) || null;
  function onPicture(e) {
    const account = pictureOf(e);
    if (!account) return;
    if (e.type === "click") {
      const api = [window, (() => { try { return window.opener; } catch { return null; } })()]
        .map((w) => { try { return w?.SteamClient?.["URL"]; } catch { return null; } })
        .find((a) => typeof a?.ExecuteSteamURL === "function");
      if (!api) return; // then Steam's menu opens as before
      e.preventDefault();
      e.stopPropagation();
      api.ExecuteSteamURL("steam://url/SteamIDMyProfile");
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    account.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window, clientX: e.clientX, clientY: e.clientY }));
  }
  document.addEventListener("click", onPicture, true);
  document.addEventListener("contextmenu", onPicture, true);
  window.__AURA_SHELL_SELFCHECK__ = () => {
    const results = {};
    const missingRequired = [];
    for (const [key, sel] of Object.entries(SHELL_SEL)) {
      const count = document.querySelectorAll(sel).length;
      const required = !SHELL_OPTIONAL.has(key);
      results[key] = { sel, count, required, ok: count > 0 || !required };
      if (required && count === 0) missingRequired.push(key);
    }
    return { surface: "client-titlebar", ok: missingRequired.length === 0, missingRequired, results };
  };

  const LANG = (() => {
    let raw = "";
    try {
      const sh = (() => { try { return window.opener || null; } catch { return null; } })();
      raw =
        window.LocalizationManager?.m_strLanguage ||
        sh?.LocalizationManager?.m_strLanguage ||
        new URLSearchParams(location.search).get("LANGUAGE") ||
        root.lang ||
        navigator.language ||
        "";
    } catch {}
    return /^(?:de|german)/i.test(String(raw)) ? "de" : "en";
  })();
  const I18N = Object.freeze({
    en: Object.freeze({ studioTip: "Lyra Studio — Theme settings (Ctrl+Shift+A)" }),
    de: Object.freeze({ studioTip: "Lyra Studio: Einstellungen (Strg+Umschalt+A)" }),
  });
  const t = (k) => I18N[LANG][k] ?? I18N.en[k] ?? k;

  const STUDIO_BTN_ID = "aura-studio-hb";
  const STUDIO_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2.2" fill="currentColor"/>' +
    '<line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2.2" fill="currentColor"/>' +
    '<line x1="4" y1="18" x2="20" y2="18"/><circle cx="10" cy="18" r="2.2" fill="currentColor"/>' +
    '</svg>';

  function ensureStudioHeaderButton(steam) {
    if (!steam || !steam.isConnected) return null;
    let btn = document.getElementById(STUDIO_BTN_ID);
    if (!btn) {
      btn = document.createElement("button");
      btn.id = STUDIO_BTN_ID;
      btn.type = "button";
      btn.className = "aura-header-studio-btn";
      btn.title = t("studioTip");
      btn.setAttribute("aria-label", "Lyra Studio");
      btn.innerHTML = STUDIO_ICON;
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        window.__AURA_STUDIO__?.open?.(document);
      });
    }
    if (btn.previousElementSibling !== steam) {
      steam['after'](btn);
    }
    return btn;
  }

  // Restart Steam: the first click arms the button for a few seconds, the second one restarts
  const RESTART_BTN_ID = "lyra-restart-hb";
  const RESTART_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M20 12a8 8 0 1 1-2.4-5.7L20 8.6"/><path d="M20 3.6v5h-5"/></svg>';
  const RESTART_TEXT = LANG === "de"
    ? ["Steam neu starten", "Nochmal klicken: Steam startet neu"]
    : ["Restart Steam", "Click again to restart Steam"];
  let restartArmTimer = null;

  function armRestart(btn, on) {
    clearTimeout(restartArmTimer);
    restartArmTimer = on ? setTimeout(() => armRestart(btn, false), 3500) : null;
    btn.classList.toggle("is-armed", on);
    btn.title = RESTART_TEXT[on ? 1 : 0];
    btn.setAttribute("aria-label", btn.title);
  }

  // SteamClient.User exists only in Steam's shared window, which opened this one
  function restartSteam() {
    let w = window;
    for (let i = 0; w && i < 5; i++) {
      try {
        const user = w.SteamClient?.User;
        if (typeof user?.StartRestart === "function") { user.StartRestart(false); return true; }
      } catch (err) { console.warn("[Lyra] restart", err); }
      let next = null;
      try { next = w.opener; } catch {}
      w = next === w ? null : next;
    }
    console.warn("[Lyra] restart: no SteamClient.User found");
    return false;
  }

  function ensureRestartButton(studioBtn) {
    if (!studioBtn?.isConnected) return null;
    let btn = document.getElementById(RESTART_BTN_ID);
    if (!btn) {
      btn = document.createElement("button");
      btn.id = RESTART_BTN_ID;
      btn.type = "button";
      btn.className = "aura-header-studio-btn";
      btn.innerHTML = RESTART_ICON;
      armRestart(btn, false);
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!btn.classList.contains("is-armed")) { armRestart(btn, true); return; }
        armRestart(btn, false);
        restartSteam();
      });
    }
    if (btn.previousElementSibling !== studioBtn) studioBtn["after"](btn);
    return btn;
  }

  // Copy button in the URL bar: only the id or name the address points to, never the whole address
  const COPY_BTN_ID = "lyra-copy-id";
  const COPY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>';
  const DONE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const COPY_TEXT = LANG === "de" ? ["Kopieren: ", "Kopiert"] : ["Copy: ", "Copied"];
  let urlObserver = null;
  let watchedWeb = null;
  let copyTimer = null;

  function idFromUrl(text) {
    let u;
    try { u = new URL(String(text || "").trim()); } catch { return ""; }
    if (!/(?:^|\.)(?:steamcommunity\.com|steampowered\.com)$/.test(u.hostname)) return "";
    const parts = u.pathname.split("/").filter(Boolean);
    const i = parts.findIndex((p) => /^(?:id|profiles|groups|gid|app|sub|bundle|games|ogg|developer|publisher|franchise|curator)$/i.test(p));
    let id = i >= 0 ? parts[i + 1] || "" : "";
    if (!id && /\/filedetails\/?$/.test(u.pathname)) id = u.searchParams.get("id") || "";
    try { id = decodeURIComponent(id); } catch {}
    return id;
  }

  function paintCopy(btn, done) {
    clearTimeout(copyTimer);
    btn.classList.toggle("is-copied", done);
    btn.innerHTML = done ? DONE_ICON : COPY_ICON;
    const label = document.createElement("span");
    label.textContent = done ? COPY_TEXT[1] : btn.dataset.id;
    btn.appendChild(label);
    btn.title = done ? COPY_TEXT[1] : COPY_TEXT[0] + btn.dataset.id;
    btn.setAttribute("aria-label", btn.title);
    if (done) copyTimer = setTimeout(() => paintCopy(btn, false), 1400);
  }

  function syncCopyButton() {
    const web = document.querySelector(SHELL_SEL.webHost);
    if (web !== watchedWeb) {
      urlObserver?.disconnect();
      watchedWeb = web;
      if (web) {
        urlObserver = new MutationObserver(syncCopyButton);
        urlObserver.observe(web, { childList: true, subtree: true, characterData: true });
      }
    }
    const bar = web?.querySelector(SHELL_SEL.urlBar);
    if (!bar) return;
    let btn = document.getElementById(COPY_BTN_ID);
    if (!btn) {
      btn = document.createElement("button");
      btn.id = COPY_BTN_ID;
      btn.type = "button";
      btn.hidden = true;
      btn.addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        try { await navigator.clipboard.writeText(btn.dataset.id); paintCopy(btn, true); } catch (err) { console.warn("[Lyra] copy", err); }
      });
    }
    if (btn.parentElement !== bar) bar.appendChild(btn);
    const id = idFromUrl(bar.querySelector(SHELL_SEL.urlText)?.textContent);
    if (id === (btn.dataset.id || "")) return;
    btn.dataset.id = id;
    btn.hidden = !id;
    paintCopy(btn, false);
  }

  let lastUrlState = "";
  let watchedAccount = null;
  let watchedLifted = null;
  let watchedNav = null;
  let watchedSteam = null;
  let watchedStudio = null;
  let watchedTopbar = null;
  let watchedLiftedCtn = null;
  let resizeObserver = null;
  let headerObserver = null;
  let bootObserver = null;
  let rafId = null;
  let cachedNavFullW = 0;
  let cachedNavIconsW = 0;
  let cachedNavCount = -1;
  let lastNavIcons = null;
  let lastNavShift = null;
  let cachedNavLeftCss = null;
  let layoutDirty = false; // fitNav toggled icons/shift this pass: the capsule moved, measure again next frame

  function setProp(name, value) {
    if (root.style.getPropertyValue(name) !== value) {
      root.style.setProperty(name, value);
    }
  }

  // Find the true leftmost edge of ALL visible controls on the right side of the header
  // Uses stable structural/class hooks (children + .Focusable / button / [role="button"]) instead of per-button hashed classes
  function getRightClusterLeft(cluster) {
    if (!cluster) return null;
    let minLeft = Infinity;
    const inspect = (el) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width > 4 && r.height > 4 && r.left > 0 && r.left < minLeft) {
        minLeft = r.left;
      }
    };
    for (const child of cluster.children) inspect(child);
    if (!Number.isFinite(minLeft)) {
      const buttons = cluster.querySelectorAll('.Focusable, button, [role="button"]');
      for (const btn of buttons) inspect(btn);
    }
    if (Number.isFinite(minLeft)) return minLeft;
    const r = cluster.getBoundingClientRect();
    return r.width > 0 ? r.left : null;
  }

  function attachHeaderObservers(topbar, liftedCtn) {
    if (topbar === watchedTopbar && liftedCtn === watchedLiftedCtn) return;
    headerObserver?.disconnect();
    headerObserver = new MutationObserver(schedule);
    if (topbar) headerObserver.observe(topbar, { childList: true, subtree: true });
    if (liftedCtn) headerObserver.observe(liftedCtn, { childList: true, subtree: true });
    watchedTopbar = topbar;
    watchedLiftedCtn = liftedCtn;
    if (topbar && bootObserver) {
      bootObserver.disconnect();
      bootObserver = null;
    }
  }

  // The CSS block "titlebar: nav left, url centre" (aura-client.css) sets --aura-navleft: 1; cached once to avoid getComputedStyle on every resize
  const isUrlOff = () => root.getAttribute("data-aura-url") === "off";
  // "Posizione navigazione" (Lyra Studio): data-aura-nav="center" centres the pill nav; default = left. Independent of the URL setting.
  const isNavCenter = () => root.getAttribute("data-aura-nav") === "center";
  const isNavLeft = () => {
    if (isNavCenter()) return false;
    // Never latch false permanently: on cold boot aura-shell.js can run before aura-client.css sets --aura-navleft: 1
    if (cachedNavLeftCss !== true) {
      const next = getComputedStyle(root).getPropertyValue("--aura-navleft").trim() === "1";
      if (cachedNavLeftCss === false && next) lastUrlState = "";
      cachedNavLeftCss = next;
    }
    return cachedNavLeftCss;
  };

  // Lyra Studio "Bar position" = Left: the bar's script and style load on first use, so the normal header pays nothing for them
  const isRailWanted = () => root.getAttribute("data-aura-bar") === "left";
  let railLoad = null;
  function loadRail() {
    if (railLoad || !SELF_SRC) return;
    const add = (tag, props) => new Promise((resolve, reject) => {
      const node = Object.assign(document.createElement(tag), props);
      node.addEventListener("load", resolve, { once: true });
      node.addEventListener("error", () => { node.remove(); reject(new Error(props.src || props.href)); }, { once: true });
      (document.head || root).appendChild(node);
    });
    railLoad = Promise.all([
      document.getElementById("pb-rail-css") || add("link", { id: "pb-rail-css", rel: "stylesheet", href: new URL("../css/lyra-rail.css", SELF_SRC).href }),
      window.__PB_RAIL__ || add("script", { src: new URL("lyra-rail.js", SELF_SRC).href }),
    ]).then(() => { railReady = true; schedule(); }, (err) => { railLoad = null; console.warn("[Lyra] side bar", err); });
  }
  let railReady = false;

  // The island (js/lyra-island.js) gets a place in the free part of the header. Returns what is left of it for the URL pill.
  const isWebShown = () => !!document.querySelector(SHELL_SEL.webHost)?.checkVisibility();
  function placeIsland(lo, hi, liftedCtn, liftedBar) {
    const isle = window.__LYRA_ISLAND__;
    if (!isle) return hi;
    // Steam's update notice stands left of the lifted bar
    let end = hi;
    for (const n of liftedCtn?.children || []) if (n !== liftedBar && !n.contains(liftedBar)) end -= n.offsetWidth ? n.offsetWidth + 8 : 0;
    const url = !isUrlOff() && !isNavCenter() && isWebShown();
    const w = isle.fit(end - lo - (url ? 150 : 0));
    const x = url ? end - w / 2 : Math.max(lo + w / 2, Math.min(end - w / 2, window.innerWidth / 2));
    isle.place(x, w);
    return url && w ? end - w - 10 : hi;
  }
  function placeIslandRail() {
    const isle = window.__LYRA_ISLAND__;
    if (!isle) return;
    const url = !isUrlOff() && isWebShown() ? document.querySelector(SHELL_SEL.urlBar)?.getBoundingClientRect() : null;
    const lo = url?.width ? url.right + 8 : 90;
    const hi = window.innerWidth - 150;
    const w = isle.fit(hi - lo);
    isle.place(url?.width ? lo + w / 2 : Math.min(hi - w / 2, window.innerWidth / 2 + 35), w, 4, 28);
  }

  // True once the side bar is drawn: the header has nothing left to measure
  function layoutRail() {
    if (!railReady) { loadRail(); return false; }
    if (!window.__PB_RAIL__?.mount(SHELL_SEL, LANG)) return false;
    root.classList.remove("aura-nav-icons", "aura-nav-shift", "aura-urlbar-inflow");
    lastNavIcons = lastNavShift = null;
    lastUrlState = "";
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = watchedAccount = watchedLifted = watchedNav = watchedSteam = watchedStudio = null;
    }
    return true;
  }

  // Centred / nav-left capsule: cached widths, toggle classes ONLY on state change, returns resolved { left, width } so caller avoids extra GBCR reflow
  function fitNav(nav, leftAnchorRight, liftedW, rightClusterLeft, navLeft) {
    if (!nav || leftAnchorRight === null || rightClusterLeft === null) return null;
    const W = window.innerWidth;
    const left = leftAnchorRight + 10;
    const right = rightClusterLeft - 8 - (liftedW > 0 ? liftedW + 8 : 0) - 4;
    const isleW = window.__LYRA_ISLAND__?.fit(1e4) ? window.__LYRA_ISLAND__.MINI + 10 : 0;
    const fits = navLeft ? (w) => left + w + 12 + (isUrlOff() ? 0 : 170) + isleW <= right : (w) => W / 2 - w / 2 >= left && W / 2 + w / 2 <= right;
    const forced = root.getAttribute("data-aura-header") === "icons";

    const count = nav.childElementCount;
    if (count !== cachedNavCount) {
      cachedNavCount = count;
      cachedNavFullW = 0;
      cachedNavIconsW = 0;
    }

    const curIcons = root.classList.contains("aura-nav-icons");
    const curW = nav.offsetWidth;
    if (curW > 0) {
      if (curIcons) cachedNavIconsW = curW;
      else cachedNavFullW = curW;
    }

    let wantIcons = forced;
    if (!wantIcons) {
      // Re-measure the full width on every pass while in auto-icons: a boot-time measure (before fonts/styles/username settled) must not lock icons
      if (curIcons) {
        root.classList.remove("aura-nav-icons");
        const fw = nav.offsetWidth;
        if (fw > 0) cachedNavFullW = fw;
      }
      wantIcons = cachedNavFullW > 0 ? !fits(cachedNavFullW) : false;
      if (curIcons && wantIcons) root.classList.add("aura-nav-icons");
    }
    if (lastNavIcons !== wantIcons || root.classList.contains("aura-nav-icons") !== wantIcons) {
      root.classList.toggle("aura-nav-icons", wantIcons);
      lastNavIcons = wantIcons;
      layoutDirty = true;
    }

    let w = wantIcons ? cachedNavIconsW : cachedNavFullW;
    if (!w) {
      w = nav.offsetWidth;
      if (w > 0) {
        if (wantIcons) cachedNavIconsW = w;
        else cachedNavFullW = w;
      }
    }

    const wantShift = !navLeft && w > 0 && !fits(w);
    if (navLeft) setProp("--aura-nav-left", Math.round(left) + "px");
    if (lastNavShift !== wantShift || root.classList.contains("aura-nav-shift") !== wantShift) {
      root.classList.toggle("aura-nav-shift", wantShift);
      lastNavShift = wantShift;
      layoutDirty = true;
    }
    if (wantShift) {
      setProp("--aura-nav-cx", Math.round(Math.max(left + w / 2, Math.min(right - w / 2, (left + right) / 2))) + "px");
    }
    return { left, width: w };
  }

  function layoutHeader() {
    const topbar = document.querySelector(SHELL_SEL.topbar);
    if (!topbar) return;
    const steam = document.querySelector(SHELL_SEL.steamPill);
    const nav = document.querySelector(SHELL_SEL.navCapsule);
    const account = document.querySelector(SHELL_SEL.rightCluster);
    const liftedBar = document.querySelector(SHELL_SEL.liftedBar);
    const liftedCtn = document.querySelector(SHELL_SEL.liftedContainer);

    // Fail-safe: if core header elements are missing (e.g. Steam class rehash), leave Steam's original UI intact
    if (!steam || !nav) {
      root.setAttribute("data-aura-shell-fallback", "1");
      root.classList.remove("aura-nav-icons", "aura-nav-shift");
      window.__PB_RAIL__?.unmount();
      window.__LYRA_ISLAND__?.place(0, 0);
      return;
    }
    if (root.hasAttribute("data-aura-shell-fallback")) root.removeAttribute("data-aura-shell-fallback");

    const navLeft = isNavLeft();
    attachHeaderObservers(topbar, liftedCtn);
    const studioBtn = ensureStudioHeaderButton(steam);
    const restartBtn = ensureRestartButton(studioBtn);
    syncCopyButton();
    if (isRailWanted()) {
      if (layoutRail()) { placeIslandRail(); return; }
    } else window.__PB_RAIL__?.unmount();

    // Batch all geometry reads BEFORE writes (zero forced synchronous layout on resize)
    const rightClusterLeft = getRightClusterLeft(account);
    const liftedW = liftedBar ? liftedBar.offsetWidth : 0;
    const leftAnchor = [restartBtn, studioBtn].find((b) => b?.isConnected && b.offsetWidth > 0) || steam;
    const s = leftAnchor.getBoundingClientRect();
    const n = !navLeft && !isUrlOff() ? nav.getBoundingClientRect() : null;

    const fitted = fitNav(nav, s.width > 0 ? s.right : null, liftedW, rightClusterLeft, navLeft);

    // 1. Pin lifted BottomBar ([+], [↓], [👥]) at least 8px left of the leftmost right-side button
    if (rightClusterLeft !== null) {
      const rightOffset = Math.max(8, Math.round((window.innerWidth - rightClusterLeft + 8) * 100) / 100);
      setProp("--aura-bottombar-right", `${rightOffset}px`);
    }

    let isleHi = null;
    if (fitted && fitted.width > 0 && rightClusterLeft !== null) {
      const hi = rightClusterLeft - 8 - (liftedW > 0 ? liftedW + 8 : 0) - 10;
      const lo = navLeft ? fitted.left + fitted.width + 12 : nav.getBoundingClientRect().right + 12;
      isleHi = placeIsland(lo, hi, liftedCtn, liftedBar);
    }

    // 2b. Nav-left mode: URL pill centred in the window, computed from cached fitted capsule width (no post-write GBCR reflow!)
    if (isUrlOff()) lastUrlState = "";
    if (navLeft && !isUrlOff() && fitted && fitted.width > 0 && rightClusterLeft !== null) {
      const navR = fitted.left + fitted.width;
      const lo = navR + 12;
      const hi = isleHi;
      const room = Math.floor(hi - lo);
      const key = `nl|${Math.round(lo)}|${Math.round(hi)}|${window.innerWidth}`;
      if (key !== lastUrlState) {
        lastUrlState = key;
        if (room >= 140) {
          const w = Math.min(room, 460);
          const mid = Math.round(Math.max(lo + w / 2, Math.min(hi - w / 2, window.innerWidth / 2)));
          setProp("--aura-url-mid", `${mid}px`);
          setProp("--aura-url-gap", `${room}px`);
          root.classList.remove("aura-urlbar-inflow");
        } else root.classList.add("aura-urlbar-inflow");
      }
    }

    // 2. Center URL pill in the left gap between [STEAM + Lyra Studio btn] and dead-center SuperNav capsule
    if (s && n && !navLeft && !isUrlOff()) {
      if (s.width > 0 && n.width > 0) {
        const gapRaw = Math.floor(n.left - s.right - 28);
        const stateKey = `${Math.round(s.right)}|${Math.round(n.left)}|${gapRaw}`;
        if (stateKey !== lastUrlState) {
          lastUrlState = stateKey;
          if (gapRaw >= 140) {
            const mid = Math.round((s.right + n.left) / 2);
            setProp("--aura-url-mid", `${mid}px`);
            setProp("--aura-url-gap", `${gapRaw}px`);
            root.classList.remove("aura-urlbar-inflow");
          } else {
            root.classList.add("aura-urlbar-inflow");
          }
        }
      }
    }

    // Keep ResizeObserver attached if React recreated header elements
    if (window.ResizeObserver && (account !== watchedAccount || liftedBar !== watchedLifted || nav !== watchedNav || steam !== watchedSteam || studioBtn !== watchedStudio)) {
      resizeObserver?.disconnect();
      resizeObserver = new ResizeObserver(schedule);
      if (account) resizeObserver.observe(account);
      if (liftedBar) resizeObserver.observe(liftedBar);
      if (nav) resizeObserver.observe(nav);
      if (steam) resizeObserver.observe(steam);
      if (studioBtn) resizeObserver.observe(studioBtn); // left anchor: laid out after CSS/fonts, must re-measure
      watchedAccount = account;
      watchedLifted = liftedBar;
      watchedNav = nav;
      watchedSteam = steam;
      watchedStudio = studioBtn;
    }

    if (layoutDirty) { layoutDirty = false; schedule(); }

    if (liftedCtn && liftedCtn.style.bottom && liftedCtn.style.bottom !== "auto") {
      liftedCtn.style.setProperty("bottom", "auto", "important");
    }
  }

  let attrObserver = null;
  let disposed = false;
  let bootTimerId = null;
  let dndTimerId = null;
  let dndKickId = null;
  let dndReg = null;
  let settleTimerId = null;

  function schedule() {
    if (disposed || rafId !== null) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      if (!disposed) layoutHeader();
    });
  }

  // The side bar follows the window with CSS alone
  function onResize() {
    if (!root.classList.contains("pb-rail")) schedule();
    else placeIslandRail();
  }

  function onNavClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target || target.closest(SHELL_SEL.navLabel)) return;
    const btn = target.closest(SHELL_SEL.navBtn);
    if (!btn) return;
    (btn.querySelector(SHELL_SEL.navLabel) || btn.firstElementChild)?.click();
  }

  // Store, Community and profile are a native view above anything the header draws: there the tip is the system one
  const TIP_HOST = `:is(${SHELL_SEL.rightCluster}) > .tool-tip-source, ${SHELL_SEL.add}, ${SHELL_SEL.downloads}, ${SHELL_SEL.friends}`;
  const TIP_TEXT = "._4XPgNWVf7Kk-, .XdrecRFvT7Y-, .qg0CaUcZgx0-, .kQa4r1iuV-g- > .QrVkgXNtTlA-";
  let tipObserver = null;

  function onTipOver(event) {
    const host = event.target instanceof Element ? event.target.closest(TIP_HOST) : null;
    if (!host || host.contains(event.relatedTarget) || root.classList.contains("pb-rail")) return;
    tipObserver?.disconnect();
    if (!document.querySelector(SHELL_SEL.webHost)?.checkVisibility()) { host.removeAttribute("title"); return; }
    const read = () => {
      const text = host.querySelector(TIP_TEXT)?.textContent.trim();
      if (text && host.title !== text) host.title = text;
      return !!text;
    };
    if (read()) return;
    // Steam adds the text of some tips a moment after the pointer arrives
    tipObserver = new MutationObserver(() => { if (read()) tipObserver.disconnect(); });
    tipObserver.observe(host, { childList: true });
  }

  function start() {
    if (disposed || !document.body) return;
    document.addEventListener("click", onNavClick);
    document.addEventListener("mouseover", onTipOver, { passive: true });
    // Scoped bootstrap: wait for topbar, then observe ONLY the header + lifted bar (never document.body!)
    if (!document.querySelector(SHELL_SEL.topbar)) {
      bootObserver = new MutationObserver(() => {
        if (!disposed && document.querySelector(SHELL_SEL.topbar)) schedule();
      });
      bootObserver.observe(document.body, { childList: true, subtree: true });
      bootTimerId = setTimeout(() => {
        bootTimerId = null;
        bootObserver?.disconnect();
        bootObserver = null;
        // Fail-safe: if Steam rehashed topbar, release CSS titlebar overrides cleanly
        if (!disposed && !document.querySelector(SHELL_SEL.topbar)) {
          root.setAttribute("data-aura-shell-fallback", "1");
        }
      }, 15000);
    }
    attrObserver = new MutationObserver(() => { cachedNavLeftCss = null; lastUrlState = ""; root.classList.remove("aura-urlbar-inflow"); schedule(); });
    attrObserver.observe(root, { attributes: true, attributeFilter: ["data-aura-header", "data-aura-url", "data-aura-nav", "data-aura-bar"] });
    if (isRailWanted()) loadRail();
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("load", schedule);
    window.addEventListener("lyra-layout", schedule);
    document.fonts?.ready?.then(schedule);
    schedule();
    settleTimerId = setTimeout(() => { settleTimerId = null; if (!disposed) schedule(); }, 600);
    syncDnd();
    try {
      const sc = (() => { try { return window.opener?.SteamClient; } catch { return null; } })() || window.SteamClient;
      dndReg = sc?.FriendSettings?.RegisterForSettingsChanges?.(onFriendSettings) || null;
    } catch { dndReg = null; }
    if (typeof dndReg?.unregister !== "function") dndTimerId = setInterval(() => { if (!document.hidden) syncDnd(); }, 1500);
    window.addEventListener("focus", syncDnd);
    document.addEventListener("visibilitychange", syncDnd);
  }

  function setDnd(on) {
    if (!disposed && root.classList.contains("aura-dnd") !== on) root.classList.toggle("aura-dnd", on);
  }

  function onFriendSettings(raw) {
    if (disposed) return;
    let v;
    try {
      const st = typeof raw === "string" ? JSON.parse(raw) : raw?.FriendsSettings;
      if (st && "bDoNotDisturbMode" in st) v = !!st.bDoNotDisturbMode;
    } catch {}
    if (v === undefined) { clearTimeout(dndKickId); dndKickId = setTimeout(syncDnd, 50); }
    else setDnd(v);
  }

  function syncDnd() {
    if (disposed) return;
    let shared = null;
    try { shared = window.opener; } catch {}
    for (const w of [window, shared]) {
      try {
        const fs = w?.g_FriendsUIApp?.FriendStore;
        if (fs?.GetUserDoNotDisturb) { setDnd(!!fs.GetUserDoNotDisturb()); return; }
      } catch {}
    }
  }

  window.__AURA_SHELL_CLEANUP__ = () => {
    document.removeEventListener("click", onPicture, true);
    document.removeEventListener("contextmenu", onPicture, true);
    disposed = true;
    if (rafId !== null) cancelAnimationFrame(rafId);
    if (dndTimerId !== null) clearInterval(dndTimerId);
    clearTimeout(dndKickId);
    window.removeEventListener("focus", syncDnd);
    document.removeEventListener("visibilitychange", syncDnd);
    try { dndReg?.unregister?.(); } catch {}
    root.classList.remove("aura-dnd");
    if (bootTimerId !== null) clearTimeout(bootTimerId);
    if (settleTimerId !== null) clearTimeout(settleTimerId);
    resizeObserver?.disconnect();
    headerObserver?.disconnect();
    attrObserver?.disconnect();
    root.classList.remove("aura-nav-icons", "aura-nav-shift");
    root.removeAttribute("data-aura-shell-fallback");
    delete window.__AURA_SHELL_SEL__;
    delete window.__AURA_SHELL_SELFCHECK__;
    bootObserver?.disconnect();
    document.removeEventListener("DOMContentLoaded", start);
    document.removeEventListener("click", onNavClick);
    document.removeEventListener("mouseover", onTipOver);
    tipObserver?.disconnect();
    window.removeEventListener("resize", onResize);
    window.__PB_RAIL__?.unmount();
    window.removeEventListener("load", schedule);
    window.removeEventListener("lyra-layout", schedule);
    document.getElementById(STUDIO_BTN_ID)?.remove();
    clearTimeout(restartArmTimer);
    clearTimeout(copyTimer);
    urlObserver?.disconnect();
    document.getElementById(COPY_BTN_ID)?.remove();
    document.getElementById(RESTART_BTN_ID)?.remove();
  };

  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start, { once: true });
})();
