/* Shared helpers: content clean-up, icons, gear and motor drawings, motion
   helpers, nav, footer, loader, page transitions. */
(function () {
  const S = window.SITE || (window.SITE = {});
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PLACEHOLDER = "assets/images/placeholder.svg";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isSet = (v) => typeof v === "string" && v.trim() !== "" && !/^\[.*\]$/.test(v.trim()) && !/\[your/i.test(v);

  /* ---------- Accept messy content, give back clean output (Postel) ----------
     content.js is edited by hand, so small slips are forgiven here instead of
     breaking the page: stray spaces, "cad" for "CAD", "wip" for "In progress",
     links without https://, an email written as "mailto:…", bare image file
     names, comma-separated lists, duplicate skills. */
  const clean = (v) => (v == null ? "" : String(v).replace(/\s+/g, " ").trim());
  const list = (v) => (Array.isArray(v) ? v : typeof v === "string" ? v.split(/\s*[,;]\s*/) : v ? [v] : []);
  const slug = (s) => clean(s).toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const CATS = ["CAD", "Robotics", "Vehicles", "Design"];
  const CAT_ALIAS = { robot: "Robotics", robots: "Robotics", vehicle: "Vehicles", car: "Vehicles", cars: "Vehicles", automotive: "Vehicles", "product design": "Design" };
  const catOf = (c) => { const k = clean(c).toLowerCase(); return CATS.find((x) => x.toLowerCase() === k) || CAT_ALIAS[k] || clean(c); };
  const statusOf = (s) => {
    const k = clean(s).toLowerCase();
    if (/^(done|complete|completed|finished|shipped)$/.test(k)) return "Completed";
    if (/^(in[ -]?progress|wip|ongoing|building|active)$/.test(k)) return "In progress";
    return clean(s);
  };
  const link = (u) => {
    u = clean(u);
    if (!u || !isSet(u) || /^(https?:|mailto:|tel:|#|\.{0,2}\/)/i.test(u)) return u;
    return /^[\w-]+(\.[\w-]+)+([/?#]|$)/.test(u) ? "https://" + u : u;
  };
  const image = (p) => {
    p = clean(p).replace(/\\/g, "/");
    if (!p || /^(https?:|data:)/i.test(p)) return p;
    p = p.replace(/^\.?\//, "");
    if (!p.includes("/")) return "assets/images/" + p;
    return /^images\//i.test(p) ? "assets/" + p : p;
  };
  const file = (p) => { p = clean(p).replace(/\\/g, "/").replace(/^\.?\//, ""); return p && !p.includes("/") && !/^https?:/i.test(p) ? "assets/" + p : p; };
  const uniq = (arr) => { const seen = new Set(); return arr.filter((x) => { const k = x.toLowerCase(); if (!x || seen.has(k)) return false; seen.add(k); return true; }); };
  const yes = (v) => v === true || /^(true|yes|y|1|now|current)$/i.test(clean(v));

  (function normalise() {
    try {
      ["name", "initials", "title", "subtitle", "tagline", "location"].forEach((k) => { if (S[k] != null) S[k] = clean(S[k]); });
      if (S.photo) S.photo = image(S.photo);
      S.about = list(S.about).map(clean).filter(Boolean);
      S.story = list(S.story).map((c) => ({ ...c, label: clean(c.label), when: clean(c.when), title: clean(c.title), text: clean(c.text), current: yes(c.current) }));
      S.skills = list(S.skills).map((g) => ({ ...g, group: clean(g.group), items: uniq(list(g.items).map(clean)) }));
      S.tools = list(S.tools).map((t) => (typeof t === "string" ? { name: clean(t), kind: "" } : { ...t, name: clean(t.name), kind: clean(t.kind) })).filter((t) => t.name);
      S.building = list(S.building).map(clean).filter(Boolean);
      const C = (S.contact = S.contact || {});
      if (C.email) C.email = clean(C.email).replace(/^mailto:/i, "").replace(/\s+/g, "");
      ["linkedin", "github", "grabcad"].forEach((k) => { if (C[k]) C[k] = link(C[k]); });
      if (C.resume) C.resume = file(C.resume);
      if (S.model && S.model.src) S.model.src = file(S.model.src);
      const ids = new Set();
      S.projects = list(S.projects).map((p, i) => {
        const q = { ...p };
        q.title = clean(q.title) || `Project ${i + 1}`;
        let id = slug(q.id || q.title) || `project-${i + 1}`;
        while (ids.has(id)) id += "-" + (i + 1);
        ids.add(id); q.id = id;
        q.category = catOf(q.category);
        q.status = statusOf(q.status);
        q.year = clean(q.year);
        q.summary = clean(q.summary);
        q.cover = image(q.cover);
        q.drawing = q.drawing ? image(q.drawing) : "";
        q.gallery = list(q.gallery).map(image).filter(Boolean);
        q.tools = uniq(list(q.tools).map(clean));
        q.results = list(q.results).map(clean).filter(Boolean);
        if (Array.isArray(q.specs)) q.specs = Object.fromEntries(q.specs.map((s) => [clean(s.label), clean(s.value)]));
        q.links = Object.fromEntries(Object.entries(q.links || {}).map(([k, v]) => [k, link(v)]));
        return q;
      });
    } catch (e) { /* never let a slip in content.js stop the page */ }
  })();

  /* ---------- Easing and motion helpers ---------- */
  const EASE = {
    out: (t) => 1 - Math.pow(1 - t, 3),
    inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    // a small wind-up before and a small overshoot after (about 4% each way)
    inOutBack: (t) => { const c = 1.5; return t < 0.5 ? (Math.pow(2 * t, 2) * ((c + 1) * 2 * t - c)) / 2 : (Math.pow(2 * t - 2, 2) * ((c + 1) * (t * 2 - 2) + c) + 2) / 2; },
    outBack: (t) => { const c1 = 1.3, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  };
  const CSS_EASE = { out: "cubic-bezier(.22,1,.36,1)", inOut: "cubic-bezier(.65,0,.35,1)", spring: "cubic-bezier(.34,1.56,.64,1)" };

  /* Move an element into place along a curve instead of a straight line.
     It animates the separate `translate` property, so any transform the
     element already has is kept. `bend` pushes the curve sideways (px). */
  function arcIn(el, { from = [0, 24], bend = 0, duration = 300, delay = 0, easing = CSS_EASE.out, fade = true } = {}) {
    if (!el || reduce || !el.animate) return null;
    const [x0, y0] = from, len = Math.hypot(x0, y0) || 1;
    const cx = x0 / 2 - (y0 / len) * bend, cy = y0 / 2 + (x0 / len) * bend;
    const frames = [];
    for (let k = 0; k <= 12; k++) {
      const u = k / 12, a = (1 - u) * (1 - u), b = 2 * (1 - u) * u;
      const f = { translate: `${(a * x0 + b * cx).toFixed(2)}px ${(a * y0 + b * cy).toFixed(2)}px`, offset: u };
      if (fade) f.opacity = Math.min(1, u * 2.5);
      frames.push(f);
    }
    return el.animate(frames, { duration, delay, easing, fill: "backwards" });
  }

  /* ---------- Line icons (lucide shapes, one size, 1.5 stroke) ---------- */
  const ICONS = {
    "arrow-right": '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    "arrow-down": '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    "arrow-up": '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
    "arrow-up-right": '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
    "copy": '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    "check": '<path d="M20 6 9 17l-5-5"/>',
    "chevron-left": '<path d="m15 18-6-6 6-6"/>',
    "chevron-right": '<path d="m9 18 6-6-6-6"/>',
    "download": '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    "x": '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    "pause": '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
    "play": '<path d="M6 3l14 9-14 9V3z"/>',
    "box": '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>'
  };
  const icon = (name, cls = "") => `<svg class="i i-${name}${cls ? " " + cls : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ""}</svg>`;

  /* ---------- Gear geometry (involute-style flanks) ---------- */
  function gearPath({ teeth = 24, rRoot = 90, rTip = 100, cx = 0, cy = 0, bore = 0, holes = 0, holeR = 0, holeAt = 0 }) {
    const p = (2 * Math.PI) / teeth;
    const P = (r, a) => (cx + r * Math.sin(a)).toFixed(2) + "," + (cy - r * Math.cos(a)).toFixed(2);
    const rm = (rRoot + rTip) / 2;
    let d = "";
    for (let i = 0; i < teeth; i++) {
      const c = i * p;
      if (i === 0) d += "M" + P(rRoot, c - 0.5 * p);
      d += `A${rRoot} ${rRoot} 0 0 1 ${P(rRoot, c - 0.27 * p)}`;
      d += `Q${P(rm, c - 0.225 * p)} ${P(rTip, c - 0.12 * p)}`;
      d += `A${rTip} ${rTip} 0 0 1 ${P(rTip, c + 0.12 * p)}`;
      d += `Q${P(rm, c + 0.225 * p)} ${P(rRoot, c + 0.27 * p)}`;
      d += `A${rRoot} ${rRoot} 0 0 1 ${P(rRoot, c + 0.5 * p)}`;
    }
    d += "Z";
    const circ = (x, y, r) => `M${(x + r).toFixed(2)},${y.toFixed(2)}A${r} ${r} 0 1 0 ${(x - r).toFixed(2)},${y.toFixed(2)}A${r} ${r} 0 1 0 ${(x + r).toFixed(2)},${y.toFixed(2)}Z`;
    if (bore) d += circ(cx, cy, bore);
    for (let k = 0; k < holes; k++) {
      const a = (k / holes) * 2 * Math.PI;
      d += circ(cx + holeAt * Math.sin(a), cy - holeAt * Math.cos(a), holeR);
    }
    return d;
  }

  function gearSVG(opts = {}) {
    const t = opts.teeth || 24;
    const rTip = 100, rRoot = 100 - (opts.depth || Math.max(7, 160 / t));
    const d = gearPath({ teeth: t, rRoot, rTip, bore: opts.bore != null ? opts.bore : 16, holes: opts.holes || 0, holeR: opts.holeR || 13, holeAt: opts.holeAt || 52 });
    return `<svg viewBox="-104 -104 208 208" class="${opts.cls || ""}" aria-hidden="true" focusable="false"><path d="${d}" fill="currentColor" fill-rule="evenodd"/></svg>`;
  }

  /* ---------- Brushless outrunner motor, seen from above ----------
     Flat stand-in for the 3D one (js/wheel3d.js), used only without WebGL.
     The aluminium bell turns over copper windings that stay still. Each
     material is its own layer; the bell's top face is cut by a mask with
     six windows, so the windings show through as it spins. */
  function motorHTML() {
    const P = (r, deg) => { const a = (deg * Math.PI) / 180; return `${(r * Math.sin(a)).toFixed(2)},${(-r * Math.cos(a)).toFixed(2)}`; };
    let windows = "";
    for (let k = 0; k < 6; k++) {
      const c = k * 60, h = 17, ri = 48, ro = 76;
      windows += `<path d="M${P(ri, c - h)}L${P(ro, c - h)}A${ro} ${ro} 0 0 1 ${P(ro, c + h)}L${P(ri, c + h)}A${ri} ${ri} 0 0 0 ${P(ri, c - h)}Z"/>`;
    }
    let screws = "";
    for (let k = 0; k < 4; k++) {
      const [x, y] = P(24, 45 + k * 90).split(",");
      screws += `<circle cx="${x}" cy="${y}" r="3.4"/>`;
    }
    // CSS masks read alpha, so the cut-outs are drawn as an SVG luminance mask and
    // the result is a solid shape with real holes. The stroke rounds the window
    // corners like a milled slot.
    const mask = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200"><defs><mask id="b"><circle r="100" fill="#fff"/><g fill="#000" stroke="#000" stroke-width="8" stroke-linejoin="round">${windows}</g><circle r="10" fill="#000"/><g fill="#000">${screws}</g></mask></defs><rect x="-100" y="-100" width="200" height="200" fill="#000" mask="url(#b)"/></svg>`;
    const maskUrl = `url('data:image/svg+xml,${encodeURIComponent(mask)}')`;

    let coils = "";
    for (let i = 0; i < 12; i++) {
      coils += `<g transform="rotate(${i * 30})">
        <rect x="-5" y="-90" width="10" height="52" fill="#3A3B3E"/>
        <rect x="-14" y="-92" width="28" height="6" rx="1.5" fill="#4C4E52"/>
        <rect x="-10" y="-83" width="20" height="40" rx="5" fill="url(#mt-cu)"/>
        <rect x="-10" y="-83" width="20" height="40" rx="5" fill="url(#mt-wire)"/>
      </g>`;
    }
    const stator = `<svg viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="mt-cu" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color="#4A2108"/><stop offset=".18" stop-color="#9A5220"/><stop offset=".42" stop-color="#E9A46A"/>
          <stop offset=".55" stop-color="#F6C08C"/><stop offset=".72" stop-color="#C27436"/><stop offset="1" stop-color="#4A2108"/>
        </linearGradient>
        <pattern id="mt-wire" width="6" height="2.4" patternUnits="userSpaceOnUse"><rect width="6" height=".8" fill="#2E1404" fill-opacity=".45"/></pattern>
        <radialGradient id="mt-core"><stop offset="0" stop-color="#46474B"/><stop offset="1" stop-color="#232427"/></radialGradient>
        <radialGradient id="mt-ao"><stop offset=".5" stop-opacity="0"/><stop offset=".86" stop-opacity=".25"/><stop offset="1" stop-opacity=".7"/></radialGradient>
      </defs>
      <circle r="100" fill="#121110"/>
      <circle r="42" fill="url(#mt-core)"/>
      ${coils}
      <circle r="100" fill="url(#mt-ao)"/>
    </svg>`;

    return `<div class="motor" aria-hidden="true">
      <div class="m-shadow"></div>
      <div class="m-side"></div>
      <div class="m-stator">${stator}</div>
      <div class="m-bellwrap"><div class="m-bell" style="-webkit-mask-image:${maskUrl};mask-image:${maskUrl}"><div class="m-metal"></div></div></div>
      <div class="m-rim"></div>
      <div class="m-hub"></div>
      <div class="m-clip"></div>
      <div class="m-shaft"></div>
    </div>`;
  }

  /* ---------- Nav + footer ---------- */
  function renderChrome(page) {
    const header = document.createElement("header");
    header.className = "topbar";
    header.innerHTML = `
      <a class="brand" href="index.html#home" aria-label="${esc(S.name)}, home">${gearSVG({ teeth: 12, depth: 16, bore: 30 })}<span>${esc(S.name)}</span></a>
      <nav aria-label="Main">
        <a href="index.html#home" data-nav="home">Home</a>
        <a href="index.html#projects" data-nav="projects">Projects</a>
        <a href="index.html#contact" data-nav="contact">Contact</a>
        <span class="nav-ind" aria-hidden="true"></span>
      </nav>
      <span class="sheet" aria-hidden="true"><span class="sheet-txt">Section</span>
        <span class="sec-win"><span class="sec-roll"><span>1</span><span>2</span><span>3</span></span></span><span class="sheet-txt">of 3</span></span>`;
    document.body.prepend(header);
    const skip = document.createElement("a");
    skip.className = "skip"; skip.href = "#main"; skip.textContent = "Skip to content";
    document.body.prepend(skip);

    const footer = document.createElement("footer");
    footer.className = "footer";
    footer.innerHTML = `<div class="wrap">
      <span>© ${new Date().getFullYear()} ${esc(S.name)}</span>
      <a href="#" data-top>${icon("arrow-up")}<span class="u-draw">Back to top</span></a>
    </div>`;
    document.body.append(footer);
    footer.querySelector("[data-top]").addEventListener("click", (e) => {
      e.preventDefault();
      if (window.UI.lenis) window.UI.lenis.scrollTo(0, { force: true, duration: glideFor(window.scrollY), easing: EASE.inOut });
      else window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });

    // Top bar colour follows the section underneath it
    const darkSections = $$(".tone-dark, .footer");
    const update = () => {
      const y = 32;
      let dark = false;
      for (const s of darkSections) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) { dark = true; break; } }
      header.classList.toggle("is-dark", dark);
      header.classList.toggle("is-light", !dark && window.scrollY > 20);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("load", update);
    requestAnimationFrame(update);
  }

  /* ---------- Loader (off by default) ---------- */
  function initLoader() {
    const el = $("#loader");
    if (!el) return;
    const skip = reduce || S.config?.showLoader !== true || document.documentElement.classList.contains("no-loader");
    if (skip) { el.remove(); return; }
    const start = performance.now();
    const finish = () => {
      const wait = Math.max(0, 500 - (performance.now() - start));
      setTimeout(() => { el.classList.add("done"); try { sessionStorage.setItem("loaded", "1"); } catch (e) {} setTimeout(() => el.remove(), 400); }, wait);
    };
    if (document.readyState === "complete") finish(); else window.addEventListener("load", finish, { once: true });
    setTimeout(finish, 1600); // never block longer than this
  }

  const pagePath = (p) => p.replace(/index\.html$/, "");
  const samePage = (url) => url.origin === location.origin && pagePath(url.pathname) === pagePath(location.pathname) && url.search === location.search;

  /* ---------- Smooth scrolling via Lenis ----------
     The wheel keeps a light glide that still feels like the browser's own
     scrolling (it follows the hand at once). Jumps from the menu ease in and
     out, and take longer only for longer distances. */
  function initSmooth() {
    if (reduce || !window.Lenis) return;
    const lenis = new window.Lenis({ lerp: 0.14, smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    window.UI.lenis = lenis;
  }
  const glideFor = (dist) => Math.min(1.1, 0.45 + Math.abs(dist) / 6000); // seconds

  const findTarget = (hash) => { try { return hash && hash.length > 1 ? document.querySelector(hash) : null; } catch (e) { return null; } };
  const targetY = (el) => el.getBoundingClientRect().top + window.scrollY;
  function scrollToEl(el, instant) {
    const lenis = window.UI.lenis;
    if (instant) {
      // Native jump: works even before Lenis has measured the page; Lenis follows native scrolls
      const html = document.documentElement, prev = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";
      window.scrollTo(0, targetY(el));
      html.style.scrollBehavior = prev;
      if (lenis) { lenis.resize(); lenis.scrollTo(window.scrollY, { immediate: true, force: true }); }
    } else if (lenis) lenis.scrollTo(el, { offset: 0, force: true, duration: glideFor(targetY(el) - window.scrollY), easing: EASE.inOut });
    else window.scrollTo({ top: targetY(el), behavior: reduce ? "auto" : "smooth" });
  }

  /* ---------- Menu & in-page links: glide to the section on this page ---------- */
  function initAnchors() {
    const main = $("#main");
    if (main) main.setAttribute("tabindex", "-1");
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href*="#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const url = new URL(a.href, location.href);
      if (!url.hash || url.origin !== location.origin || pagePath(url.pathname) !== pagePath(location.pathname)) return;
      const t = findTarget(url.hash);
      if (!t) return;
      e.preventDefault();
      if (t === main) { main.focus({ preventScroll: true }); return; } // skip link
      scrollToEl(t);
    });
  }

  /* Arriving from another page with #projects / #contact: land on that section */
  function jumpToHash() {
    const t = findTarget(location.hash);
    if (!t) return;
    let userMoved = false;
    const stop = () => (userMoved = true);
    ["wheel", "touchstart", "keydown", "mousedown"].forEach((ev) => window.addEventListener(ev, stop, { once: true, passive: true }));
    const jump = () => { if (!userMoved) scrollToEl(t, true); };
    jump();
    // fonts/images can shift the layout a little; re-align unless the visitor already scrolled
    if (document.fonts) document.fonts.ready.then(jump);
    window.addEventListener("load", jump, { once: true });
    history.replaceState(null, "", location.pathname + location.search); // keep the address clean
  }

  /* ---------- Menu indicator bar ----------
     One bar under the menu. On the home page it follows the scroll position:
     it rests under the section you're in and glides to the next item as that
     section comes up the screen. On other pages it rests under "Projects". */
  function initNav(page) {
    const header = $(".topbar");
    const links = $$("[data-nav]", header);
    const ind = $(".nav-ind", header);
    const roll = $(".sec-roll", header);            // the "Section 1/2/3" counter
    const ORDER = ["home", "projects", "contact"];
    const zones = page === "home" ? ORDER.map((k) => [k, document.getElementById(k)]).filter(([, el]) => el) : [];
    const box = (key) => { const a = links.find((l) => l.dataset.nav === key); return { x: a.offsetLeft, w: a.offsetWidth }; };
    const ease = (t) => t * t * (3 - 2 * t);
    let activeKey = null;

    const setActive = (key) => {
      if (key === activeKey) return;
      activeKey = key;
      links.forEach((a) => (a.dataset.nav === key ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
      try { sessionStorage.setItem("navKey", key); } catch (e) {}
    };
    // pos = 0 for Home, 1 for Projects, 2 for Contact (fractions while gliding between them)
    const place = (x, w, pos) => {
      ind.style.transform = `translateX(${x.toFixed(1)}px) scaleX(${w.toFixed(1)})`;
      if (roll) roll.style.transform = `translateY(calc(${(-pos).toFixed(3)} * var(--sec-h)))`;
    };

    function measure() {
      if (zones.length < 2) { const b = box("projects"); return { ...b, key: "projects", pos: ORDER.indexOf("projects") }; }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const A = zones.map(([key, el]) => ({ key, y: Math.min(max, targetY(el)) }));
      A[0].y = 0;
      const y = window.scrollY;
      let i = 0;
      while (i < A.length - 1 && y >= A[i + 1].y - 1) i++;
      const from = A[i], to = A[i + 1];
      let p = 0;
      if (to) {
        // glide during the last 60% of a screen before the next section reaches the top
        const T = Math.max(1, Math.min(window.innerHeight * 0.6, (to.y - from.y) * 0.9));
        p = ease(Math.min(1, Math.max(0, (y - (to.y - T)) / T)));
      }
      const a = box(from.key), b = to ? box(to.key) : a;
      const pa = ORDER.indexOf(from.key), pb = to ? ORDER.indexOf(to.key) : pa;
      return { x: a.x + (b.x - a.x) * p, w: a.w + (b.w - a.w) * p, pos: pa + (pb - pa) * p, key: p > 0.5 ? to.key : from.key };
    }
    const update = () => { const m = measure(); place(m.x, m.w, m.pos); setActive(m.key); };

    // Start where the bar was on the previous page, then glide to where it belongs here
    let prev = null;
    try { prev = sessionStorage.getItem("navKey"); } catch (e) {}
    const now = measure();
    const instant = (fn) => {
      header.classList.add("no-anim"); fn(); ind.getBoundingClientRect(); header.classList.remove("no-anim");
    };
    if (prev && prev !== now.key && !reduce && links.some((l) => l.dataset.nav === prev)) {
      instant(() => { const b = box(prev); place(b.x, b.w, ORDER.indexOf(prev)); });
      header.classList.add("glide");
      setTimeout(update, 30);
      setTimeout(() => header.classList.remove("glide"), 380);
    } else {
      instant(update);
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("load", update);
    if (document.fonts) document.fonts.ready.then(update);
  }

  /* ---------- Page transitions ----------
     Pages are fetched the moment a link is hovered or focused, so the next
     page is usually ready before the click lands (Doherty: under 400ms).
     The old page fades out in 140ms; nothing waits longer than that. */
  const isPageLink = (a) => {
    if (!a || !a.href || a.target === "_blank" || a.hasAttribute("download")) return null;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || samePage(url) || (url.hash && pagePath(url.pathname) === pagePath(location.pathname)) || !/(\.html|\/)$/.test(url.pathname)) return null;
    return url;
  };
  function initTransitions() {
    const fetched = new Set();
    const prefetch = (e) => {
      const url = isPageLink(e.target.closest && e.target.closest("a"));
      if (!url) return;
      const href = url.pathname + url.search;
      if (fetched.has(href)) return;
      fetched.add(href);
      const l = document.createElement("link");
      l.rel = "prefetch"; l.href = href;
      document.head.append(l);
    };
    document.addEventListener("pointerover", prefetch, { passive: true });
    document.addEventListener("focusin", prefetch);
    document.addEventListener("touchstart", prefetch, { passive: true });
    if (reduce) return;
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a");
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || !isPageLink(a)) return;
      e.preventDefault();
      document.body.classList.add("leaving");
      setTimeout(() => (location.href = a.href), 140);
    });
    window.addEventListener("pageshow", () => document.body.classList.remove("leaving"));
  }

  /* ---------- Missing images → blueprint placeholder ---------- */
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (img && img.tagName === "IMG" && !img.dataset.fb) {
      img.dataset.fb = "1";
      img.src = PLACEHOLDER;
      img.classList.add("is-placeholder");
    }
  }, true);

  const img = (src, alt, extra = "") => `<img src="${esc(src || PLACEHOLDER)}" alt="${esc(alt)}" loading="lazy" decoding="async" draggable="false" ${extra}>`;

  window.UI = { $, $$, esc, isSet, reduce, icon, gearSVG, gearPath, motorHTML, img, renderChrome, initLoader, initTransitions, PLACEHOLDER,
    slug, catOf, CATS, EASE, CSS_EASE, arcIn,
    start(page) { renderChrome(page); initLoader(); initSmooth(); initAnchors(); jumpToHash(); initNav(page); initTransitions(); } };
})();
