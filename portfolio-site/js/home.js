/* Home page: cover sheet, project wheel with the motor, profile, story, skills, contact. */
(function () {
  const S = window.SITE;
  const { $, esc, reduce, icon, gearSVG, gearPath, motorHTML, img, EASE, CSS_EASE, arcIn } = window.UI;
  const projects = S.projects || [];
  const C = S.contact || {};
  const pad = (n) => String(n).padStart(2, "0");
  // list entries still reading "[ADD …]" are hidden until they are filled in
  const real = (v) => !/^\s*\[add\b/i.test(String(v));

  /* ================= COVER SHEET ================= */
  $("#hero-name").textContent = S.name;
  $("#hero-role").innerHTML = `<span>${esc(S.title)}</span> <span>${esc(S.subtitle)}</span>`;
  $("#hero-loc").textContent = S.location;
  $("#hero-sub").textContent = S.tagline;
  $("#hero-actions").innerHTML = `
    <a class="btn btn-primary" href="#projects">See projects${icon("arrow-down")}</a>
    <a class="btn btn-secondary" href="${esc(C.resume)}" download>Résumé${icon("download")}</a>`;
  $("#titleblock").innerHTML = [["Title", "Portfolio"], ["Drawn", S.initials], ["Scale", "1:1"], ["Sheet", "1 of 3"]]
    .map(([k, v]) => `<span><small>${k}</small>${esc(v)}</span>`).join("");

  function drawDims() {
    const svg = $("#hero-dims");
    const block = svg.parentElement;
    const w = block.offsetWidth + 72, h = block.offsetHeight + 72, o = 36;
    const arrow = (x, y, dir) => {
      const s = 7;
      const pts = { l: `${x},${y} ${x + s},${y - 3} ${x + s},${y + 3}`, r: `${x},${y} ${x - s},${y - 3} ${x - s},${y + 3}`, u: `${x},${y} ${x - 3},${y + s} ${x + 3},${y + s}`, d: `${x},${y} ${x - 3},${y - s} ${x + 3},${y - s}` }[dir];
      return `<polygon points="${pts}" fill="currentColor"/>`;
    };
    const mmW = Math.round(block.offsetWidth * 0.5), mmH = Math.round(block.offsetHeight * 0.5);
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = `
      <g stroke="currentColor" stroke-width="1" fill="none">
        <path d="M${o} ${o - 4}V6M${w - o} ${o - 4}V6"/>
        <path d="M${o} 14H${w - o}"/>
        <path d="M${w - o + 4} ${o}H${w - 6}M${w - o + 4} ${h - o}H${w - 6}"/>
        <path d="M${w - 14} ${o}V${h - o}"/>
        <path d="M${o + 18} ${h - o - 18}l-26 26" stroke-dasharray="4 3"/>
      </g>
      <g>${arrow(o, 14, "l")}${arrow(w - o, 14, "r")}${arrow(w - 14, o, "u")}${arrow(w - 14, h - o, "d")}</g>
      <rect x="${w / 2 - 32}" y="6" width="64" height="16" fill="var(--paper)"/>
      <text x="${w / 2}" y="18" text-anchor="middle">${mmW}.00</text>
      <g transform="translate(${w - 14} ${h / 2}) rotate(-90)"><rect x="-32" y="-8" width="64" height="16" fill="var(--paper)"/><text y="4" text-anchor="middle">${mmH}.00</text></g>
      <text x="${o - 4}" y="${h - 6}" text-anchor="start">R2 TYP</text>`;
  }
  drawDims();
  window.addEventListener("resize", drawDims);

  /* One-time entrance, first visit of the session only (later visits are
     instant: the more often something is seen, the less it should move).
     The red slab is set down on the sheet with a small overshoot, its
     dimension lines are drawn round it, and the words arrive on curves. */
  (function enterHero() {
    const root = document.documentElement;
    if (!root.classList.contains("pre-enter")) return;
    try { sessionStorage.setItem("heroSeen", "1"); } catch (e) {}
    const block = $(".hero-block"), dims = $("#hero-dims");
    if (block.animate) {
      block.animate([
        { opacity: 0, translate: "0 -28px", scale: "1.03" },
        { opacity: 1, translate: "0 2px", scale: "1", offset: 0.72 },
        { opacity: 1, translate: "0 0", scale: "1" }
      ], { duration: 520, easing: CSS_EASE.out, fill: "backwards" });
      dims.querySelectorAll("g[stroke] path:not([stroke-dasharray])").forEach((p, k) => {
        p.setAttribute("pathLength", "1");
        p.animate([{ strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDasharray: "1 1", strokeDashoffset: 0 }],
          { duration: 280, delay: 420 + k * 40, easing: CSS_EASE.inOut, fill: "backwards" });
      });
      dims.querySelectorAll("polygon, rect, text").forEach((el) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 620, fill: "backwards" }));
    }
    arcIn($(".hero-word"), { from: [-40, 72], bend: -22, duration: 560, delay: 80 });
    arcIn($(".kicker"), { from: [0, 16], duration: 300, delay: 220 });
    arcIn($("#titleblock"), { from: [36, 28], bend: 14, duration: 420, delay: 360 });
    arcIn($(".hero-foot"), { from: [0, 12], duration: 300, delay: 300 });
    root.classList.remove("pre-enter");
  })();

  /* ================= PROJECT WHEEL =================
     A turntable seen from slightly above. The cards stand on a machined
     platter that a brushless motor turns through a planetary gear train
     (js/wheel3d.js draws the machine). The cards are real links, placed here
     with the same camera maths so they stand on the platter. The card in
     front is the selected one. */
  const items = projects.map((p, i) => ({ ...p, no: `P-${pad(i + 1)}` }));
  items.push({ all: true, id: "all", title: "All projects", no: `${projects.length} projects`, category: "" });
  const hrefOf = (p) => (p.all ? "projects.html" : `project.html?id=${encodeURIComponent(p.id)}`);

  const cardHTML = (p, i) => {
    const href = hrefOf(p);
    const media = p.all ? `<span class="rc-img rc-all">${icon("arrow-up-right")}</span>` : `<span class="rc-img">${img(p.cover, p.title)}</span>`;
    return `<a class="ring-card${p.all ? " is-all" : ""}" href="${href}" data-i="${i}">
      ${media}
      <span class="rc-body"><span class="rc-no"><span>${esc(p.no)}</span><span>${esc(p.category || "")}</span></span>
      <span class="rc-title">${esc(p.title)}</span></span></a>`;
  };

  const stage = $("#ring-stage");
  const cardsWrap = $("#ring-cards");
  const core = $("#ring-core");
  const guides = $("#ring-guides");
  const readout = $("#ring-readout");
  const live = document.createElement("span");
  live.className = "sr-only"; live.setAttribute("aria-live", "polite");
  stage.after(live);

  cardsWrap.innerHTML = items.map((p, i) => cardHTML(p, i)).join("");
  const cards = Array.from(cardsWrap.children);

  // Flat drawing of the motor, shown only if the 3D machine can't be drawn
  const useMotor = S.config?.centrePiece !== "gear";
  core.innerHTML = `<div class="core-piece">${useMotor ? motorHTML() : gearSVG({ teeth: 36, depth: 9, bore: 18, holes: 6, holeR: 14, holeAt: 60 })}</div>`;
  const piece = core.querySelector(".core-piece");
  const motor = core.querySelector(".motor");

  const n = items.length;
  const step = 360 / n;
  let angle = 0, rf = 1, active = -1, spinVel = 0, idleBlend = 1;
  let tween = null; // a timed move: { from, to, t0, dur, ease, rf0, rf1, done }
  let dragging = false, hovering = false, pauseUntil = 0, visible = false, last = performance.now();
  const autoOn = S.config?.autoRotate !== false && !reduce;
  const norm = (a) => ((((a + 180) % 360) + 360) % 360) - 180;

  // The first time the wheel comes into view it deals its cards in: they
  // sweep round from behind their places on a widening spiral (a curve, not
  // a straight line) while the motor spins up with them and slows as they settle.
  let introDone = reduce;
  if (!introDone) { angle = 110; rf = 0.8; }

  /* World and camera, in platter units (the ring gear's pitch radius is 1).
     The camera looks down at 30°; its distance is fitted to the stage so the
     platter and every card fit, whatever the screen. */
  const G = { Rc: 1.3, platter: 1.58, yTop: 0.165, motorTop: 0.96, cardW: 0.84 };
  const CARD_W = 0.84;
  const cam = { fov: 28, e: (32 * Math.PI) / 180, ty: 0.3, D: 7, F: 1000, W: 0, H: 0, shift: 0 };
  let cardH = 0.9, cssW = 240, cssH = 240;

  function project(x, y, z) {
    const se = Math.sin(cam.e), ce = Math.cos(cam.e);
    const vy = y - (cam.ty + cam.D * se), vz = z - cam.D * ce;
    const d = -vy * se - vz * ce, k = cam.F / d;
    return { x: cam.W / 2 + x * k, y: cam.H / 2 - (vy * ce - vz * se) * k + cam.shift, k, d };
  }
  // Where a card stands at angle th round the platter (0 = in front). It
  // faces the camera, so its up direction leans back with the camera's tilt.
  function place(th, r) {
    const s = Math.sin(th), c = Math.cos(th), se = Math.sin(cam.e), ce = Math.cos(cam.e);
    const bx = G.Rc * r * s, bz = G.Rc * r * c;
    return { bx, bz, x: bx, y: G.yTop + (ce * cardH) / 2, z: bz - (se * cardH) / 2, s, c };
  }
  function bounds() {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const add = (p) => { if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x; if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y; };
    const se = Math.sin(cam.e), ce = Math.cos(cam.e);
    for (let a = 0; a < 360; a += 10) {
      const t = (a * Math.PI) / 180, s = Math.sin(t), c = Math.cos(t);
      add(project(G.platter * s, 0, G.platter * c));
      for (const dx of [-G.cardW / 2, G.cardW / 2]) {
        add(project(G.Rc * s + dx, G.yTop, G.Rc * c));
        add(project(G.Rc * s + dx, G.yTop + ce * cardH, G.Rc * c - se * cardH));
      }
    }
    add(project(0, G.motorTop, 0));
    return { x0, x1, y0, y1 };
  }
  function fitCamera() {
    cam.shift = 0;
    const pad = 8;
    // On narrow screens the platter may run past the edges, so the card in front isn't tiny
    const wide = cam.W < 600 ? 1.34 : cam.W < 900 ? 1.12 : 1;
    for (let i = 0; i < 10; i++) {
      const b = bounds();
      const f = Math.max((b.x1 - b.x0) / ((cam.W - 2 * pad) * wide), (b.y1 - b.y0) / (cam.H - 2 * pad));
      if (Math.abs(f - 1) < 0.002) break;
      cam.D = Math.max(3.2, cam.D * f);
    }
    const b = bounds();
    cam.shift = (cam.H - (b.y0 + b.y1)) / 2;
  }

  let gl = null;
  const drawn = { a: NaN, rf: NaN, stale: true }; // what was last drawn, so a still wheel isn't redrawn
  function layout() {
    cam.W = stage.clientWidth; cam.H = stage.clientHeight;
    if (!cam.W || !cam.H) return;
    cam.F = cam.H / 2 / Math.tan((cam.fov * Math.PI) / 360);
    // The front card is shown at its natural size (scale 1, sharp text). Size
    // it, measure it, fit the camera, and repeat until the two agree.
    G.cardW = CARD_W;
    const maxW = Math.min(320, cam.W * 0.36);
    for (let pass = 0; pass < 5; pass++) {
      stage.style.setProperty("--cw", cssW.toFixed(1) + "px");
      cssH = Math.max(...cards.map((c) => c.offsetHeight));
      cardH = (G.cardW * cssH) / cssW;
      fitCamera();
      const f = place(0, 1);
      let want = G.cardW * project(f.x, f.y, f.z).k;
      if (want > maxW) { G.cardW *= maxW / want; want = maxW; }
      const done = Math.abs(want - cssW) < 0.5;
      cssW = want;
      if (done) break;
    }
    stage.style.setProperty("--cw", cssW.toFixed(1) + "px");
    // the pool of workshop light the machine stands in, centred under the platter
    const o = project(0, 0, 0), rx = 2.3 * o.k;
    stage.style.setProperty("--pool", `${rx.toFixed(0)}px ${(rx * Math.sin(cam.e)).toFixed(0)}px at ${o.x.toFixed(0)}px ${o.y.toFixed(0)}px`);
    if (gl) gl.resize(cam, { w: G.cardW, h: cardH });
    else drawFlat();
    drawn.stale = true;
  }

  // The flat drawing: the platter's outline and the cards' track, and the
  // drawn motor squashed to the same tilt
  function drawFlat() {
    const ell = (r, y, dash) => {
      let d = "";
      for (let a = 0; a <= 360; a += 5) { const t = (a * Math.PI) / 180, p = project(r * Math.sin(t), y, r * Math.cos(t)); d += `${a ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`; }
      return `<path d="${d}Z" fill="none" stroke="currentColor" stroke-opacity="${dash ? ".16" : ".24"}"${dash ? ' stroke-dasharray="2 6"' : ""}/>`;
    };
    guides.setAttribute("viewBox", `0 0 ${cam.W} ${cam.H}`);
    guides.innerHTML = ell(G.platter, 0) + ell(G.platter, G.yTop) + ell(G.Rc, G.yTop, true);
    const c = project(0, 0.55, 0), r = 0.56 * c.k;
    Object.assign(core.style, { left: `${c.x}px`, top: `${c.y}px`, width: `${2 * r}px`, height: `${2 * r}px` });
    core.style.setProperty("--tilt", Math.sin(cam.e).toFixed(3));
  }

  function animateTo(to, dur, ease, opts = {}) {
    tween = { from: angle, to, t0: performance.now(), dur, ease, rf0: rf, rf1: opts.rf != null ? opts.rf : rf, done: opts.done };
  }
  // Landing: the card that arrives in front gives one small pop
  const popAt = new Array(n).fill(-1e9);
  function bump(i) { if (i >= 0 && !reduce) popAt[i] = performance.now(); }
  function pop(i, now) {
    const t = (now - popAt[i]) / 280;
    return t < 0 || t > 1 ? 1 : 1 + 0.045 * Math.sin(Math.PI * EASE.out(t));
  }

  const describe = (i) => `Selected: ${items[i].title}${items[i].category ? ", " + items[i].category : ""}`;
  function setActive(i, announce) {
    if (i === active) { if (announce) live.textContent = describe(i); return; }
    const prev = active;
    active = i;
    cards.forEach((el, k) => { el.classList.toggle("is-active", k === i); if (k === i) el.setAttribute("aria-current", "true"); else el.removeAttribute("aria-current"); });
    const p = items[i];
    const meta = p.all ? `${projects.length} projects · the full list` : [p.no, p.category, p.status].filter(Boolean).join(" · ");
    readout.href = hrefOf(p);
    readout.innerHTML = `<span class="ro-text"><strong>${esc(p.title)}</strong><span class="ro-meta">${esc(meta)}</span></span>${icon("arrow-up-right")}`;
    // the label slides in from the side the wheel is turning towards
    if (prev >= 0 && !reduce && readout.animate) {
      const dir = (i - prev + n) % n <= n / 2 ? 1 : -1;
      readout.firstElementChild.animate([{ opacity: 0, transform: `translateX(${12 * dir}px)` }, { opacity: 1, transform: "none" }], { duration: 200, easing: CSS_EASE.out });
    }
    if (announce) live.textContent = describe(i);
  }

  function render(now = performance.now()) {
    let best = 0, bestD = 999;
    const list = [], depth = [];
    for (let i = 0; i < n; i++) {
      const th = i * step + angle;
      const dd = Math.abs(norm(th));
      if (dd < bestD) { bestD = dd; best = i; }
      const P = place((th * Math.PI) / 180, rf);
      const p = project(P.x, P.y, P.z);
      const yaw = P.s * 0.3; // cards round the side turn a little, as if fixed to the platter
      const sc = ((G.cardW * p.k) / cssW) * pop(i, now);
      list.push({ x: P.x, y: P.y, z: P.z, bx: P.bx, bz: P.bz, yaw });
      depth.push([i, p.d, P.c]);
      const el = cards[i];
      el.style.transform = `translate3d(${(p.x - cssW / 2).toFixed(1)}px,${(p.y - cssH / 2).toFixed(1)}px,0) scale(${sc.toFixed(4)}) perspective(${(cam.F / sc).toFixed(0)}px) rotateY(${((yaw * 180) / Math.PI).toFixed(2)}deg)`;
      el.style.setProperty("--shade", Math.max(0, (1 - P.c) * 0.22).toFixed(3)); // farther round, deeper in shade
      el.style.setProperty("--sheen", `${(50 - P.s * 60).toFixed(1)}%`);           // the glass catches the light as it turns
    }
    // Nearer cards on top. Cards behind the motor go under its canvas, so the motor hides them.
    depth.sort((a, b) => b[1] - a[1]).forEach(([i, , c], rank) => { cards[i].style.zIndex = String((c < 0 ? 10 : 60) + rank); });
    setActive(best, false);
    if (gl) gl.frame(angle, list);
    else {
      const spin = -angle * 4; // the motor turns four times for each turn of the platter
      if (motor) motor.style.setProperty("--spin", spin.toFixed(2) + "deg");
      else piece.style.transform = `rotate(${spin.toFixed(2)}deg)`;
    }
  }

  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // Scroll momentum: decays smoothly like a flywheel
    if (Math.abs(spinVel) > 0.01) {
      const d = spinVel * dt;
      angle -= d;
      if (tween) { tween.from -= d; tween.to -= d; }
      spinVel *= Math.pow(0.03, dt);
    } else spinVel = 0;
    // Timed moves follow their easing curve: slow in, slow out
    if (tween) {
      const t = Math.min(1, Math.max(0, (now - tween.t0) / tween.dur));
      angle = tween.from + (tween.to - tween.from) * tween.ease(t);
      rf = tween.rf0 + (tween.rf1 - tween.rf0) * EASE.out(t);
      if (t >= 1) { const done = tween.done; tween = null; if (done) done(); }
    } else if (rf < 1 && introDone) rf = 1 - rf < 1e-4 ? 1 : rf + (1 - rf) * Math.min(1, dt * 8); // grabbed mid-intro: finish opening out
    // Idle drift eases in and out instead of starting and stopping abruptly
    const wantIdle = autoOn && introDone && !tween && !dragging && !hovering && now > pauseUntil ? 1 : 0;
    idleBlend += (wantIdle - idleBlend) * Math.min(1, dt * 1.5);
    if (!wantIdle && idleBlend < 0.002) idleBlend = 0;
    if (idleBlend) angle -= 4.5 * idleBlend * dt;
    // draw only when something moved: a wheel standing still (hovered, or with reduced motion) costs nothing
    if (angle !== drawn.a || rf !== drawn.rf || now - Math.max(...popAt) < 320 || drawn.stale) {
      render(now);
      drawn.a = angle; drawn.rf = rf; drawn.stale = false;
    }
    if (visible) requestAnimationFrame(tick);
  }

  // Steps from the buttons, keys and card clicks wind up a touch, travel and
  // overshoot a touch (ease in-out with a little back), in under 300ms for one
  // card and at most 380ms for a long way round. A drag release snaps with a
  // small overshoot only, since the wheel is already moving.
  function goTo(newTarget, announceIdx, how = "step") {
    pauseUntil = performance.now() + 5000;
    introDone = true;
    if (reduce) { angle = newTarget; tween = null; rf = 1; render(); }
    else {
      const dist = Math.abs(newTarget - angle);
      if (how === "snap") animateTo(newTarget, Math.min(300, 160 + dist * 6), EASE.outBack, { rf: 1, done: () => bump(active) });
      else animateTo(newTarget, Math.min(380, 220 + dist * 0.8), EASE.inOutBack, { rf: 1, done: () => bump(active) });
    }
    if (announceIdx != null) setActive(announceIdx, true);
  }
  const indexAt = (a) => ((Math.round(-a / step) % n) + n) % n;
  function stepBy(dir) {
    const base = tween ? tween.to : angle;
    const snapped = Math.round(base / step) * step;
    const t = snapped - dir * step;
    goTo(t, indexAt(t));
  }
  function bringTo(i) {
    const delta = norm(-(i * step) - angle);
    goTo(angle + delta, i);
  }

  $("#ring-next").addEventListener("click", () => stepBy(1));
  $("#ring-prev").addEventListener("click", () => stepBy(-1));
  stage.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); stepBy(1); }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); stepBy(-1); }
    if (e.key === "Enter" && e.target === stage && active >= 0) readout.click(); // open the card in front
  });
  stage.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hovering = true; });
  stage.addEventListener("pointerleave", () => { hovering = false; });

  // Clicking a card turns it to the front; clicking the front card opens it.
  let moved = false;
  cards.forEach((el, i) => {
    el.addEventListener("click", (e) => {
      if (moved) { e.preventDefault(); return; }
      if (i !== active && e.detail > 0) { e.preventDefault(); bringTo(i); }
    });
    el.addEventListener("focus", () => { if (i !== active) bringTo(i); });
  });

  // Drag sideways to turn: the card in front follows the pointer
  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    dragging = true; moved = false; tween = null; spinVel = 0; introDone = true;
    const x0 = e.clientX, a0 = angle;
    const front = project(0, G.yTop, G.Rc);
    const degPerPx = 180 / Math.PI / Math.max(40, G.Rc * front.k);
    const move = (ev) => {
      const dx = ev.clientX - x0;
      if (!moved && Math.abs(dx) > 4) { moved = true; stage.classList.add("dragging"); }
      if (moved) { angle = a0 + dx * degPerPx; if (reduce) render(); }
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      dragging = false; stage.classList.remove("dragging");
      if (moved) { const t = Math.round(angle / step) * step; goTo(t, indexAt(t), "snap"); }
      setTimeout(() => (moved = false), 0);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  });

  // Scrolling past the wheel turns it a little
  let lastY = window.scrollY;
  window.addEventListener("scroll", () => {
    const dy = window.scrollY - lastY;
    lastY = window.scrollY;
    if (!reduce && visible && !dragging) spinVel = Math.max(-160, Math.min(160, spinVel + dy * 0.24));
  }, { passive: true });

  // The 3D machine loads once the wheel is getting close (or the page is idle).
  // Without WebGL, or if three.js can't be fetched, the flat drawing stays.
  let loading = false;
  function loadMachine() {
    if (loading) return;
    loading = true;
    const flatSoon = setTimeout(() => { if (!gl) { stage.classList.add("is-flat"); layout(); render(); } }, 6000);
    import(new URL("js/wheel3d.js", document.baseURI).href)
      .then((m) => m.createWheel3D(stage, { yTop: G.yTop }))
      .then((w) => {
        if (!w) throw new Error("WebGL unavailable");
        clearTimeout(flatSoon);
        gl = w;
        stage.classList.remove("is-flat");
        stage.classList.add("is-3d");
        layout(); render();
      })
      .catch(() => { clearTimeout(flatSoon); stage.classList.add("is-flat"); layout(); render(); });
  }
  new IntersectionObserver(([en]) => { if (en.isIntersecting) loadMachine(); }, { rootMargin: "900px 0px" }).observe(stage);
  window.addEventListener("load", () => setTimeout(loadMachine, 2500), { once: true });

  // Only animate while on screen; deal the cards in once a third of the wheel shows
  new IntersectionObserver(([en]) => {
    const was = visible;
    visible = en.isIntersecting;
    if (visible && !was) { last = performance.now(); requestAnimationFrame(tick); }
    if (!introDone && en.intersectionRatio >= 0.3) {
      introDone = true;
      animateTo(0, 720, EASE.out, { rf: 1, done: () => bump(active) });
    }
  }, { threshold: [0, 0.3] }).observe(stage);

  layout();
  render();
  window.addEventListener("resize", () => { layout(); render(); });
  if (document.fonts) document.fonts.ready.then(() => { layout(); render(); }); // re-measure once web fonts arrive

  /* ================= 1.1 ABOUT ================= */
  $("#about-photo").innerHTML = img(S.photo, `Portrait of ${S.name}`);
  $("#about-text").innerHTML = `
    ${(S.about || []).map((p, i) => `<p class="${i === 0 ? "lead" : ""}">${esc(p)}</p>`).join("")}
    <dl class="facts">${(S.quickFacts || []).map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join("")}</dl>`;

  /* ================= 1.2 STORY ================= */
  $("#story-list").innerHTML = (S.story || []).map((c) => `
    <li class="chapter${c.current ? " is-now" : ""}">
      <span class="chapter-label">${esc(c.label)}${c.when ? ` · ${esc(c.when)}` : ""}</span>
      <h3>${esc(c.title)}</h3>
      <p>${esc(c.text)}</p>
    </li>`).join("");

  /* ================= 1.3 EDUCATION ================= */
  $("#timeline-list").innerHTML = (S.timeline || []).map((t) => `
    <li><span class="tl-date">${esc(t.date)}</span>
    <div class="tl-body"><h3>${esc(t.title)}</h3><p class="place">${esc(t.place)}</p>${t.text ? `<p>${esc(t.text)}</p>` : ""}</div>
    <span class="tl-type">${esc(t.type)}</span></li>`).join("");

  /* ================= 2.2 SKILLS ================= */
  const groups = S.skills || [];
  const tools = S.tools || [];
  const wide = (i) => i === 0 || i === groups.length - 1; // first and last group get double width
  // About seven things can be held in mind at once, so a long group shows six
  // and keeps the rest behind one button
  const MAX = 7;
  $("#skills-grid").innerHTML = groups.map((g, i) => {
    const list = (g.items || []).filter(real);
    const cut = list.length > MAX ? MAX - 1 : list.length;
    return `<article class="skill-card glass${wide(i) ? " is-wide" : ""}">
      <header><h3>${esc(g.group)}</h3><span class="count">${pad(list.length)}</span></header>
      <ul>${list.map((it, k) => `<li${k >= cut ? " hidden" : ""}>${esc(it)}</li>`).join("")}${cut < list.length ? `<li class="more"><button type="button">Show ${list.length - cut} more</button></li>` : ""}</ul></article>`;
  }).join("") + (tools.length ? `<article class="skill-card glass is-wide is-tools">
      <header><h3>Software</h3><span class="count">${pad(tools.length)}</span></header>
      <ul>${tools.map((t) => `<li><span>${esc(t.name)}</span><small>${esc(t.kind)}</small></li>`).join("")}</ul></article>` : "");
  $("#skills-grid").addEventListener("click", (e) => {
    const b = e.target.closest(".more button");
    if (!b) return;
    const li = b.parentElement, ul = li.parentElement;
    ul.querySelectorAll("li[hidden]").forEach((x) => x.removeAttribute("hidden"));
    li.remove();
    blueprint(); // the cards grew, so the drawing behind them is re-fitted
  });

  // The drawing behind the glass: a meshing gear pair (36 and 15 teeth) with one
  // red-pencil dimension that runs out from under the cards into the open band below.
  function blueprint() {
    const svg = $("#skills-drawing");
    const W = svg.clientWidth, H = svg.clientHeight;
    if (!W || !H) return;
    const k = Math.min(H * 0.42, W * 0.2) / 250;           // drawing scale
    const f = (v) => +v.toFixed(1);
    const big = { x: f(W * 0.64), y: f(H / 2 - 24), rt: 250 * k, rr: 226 * k, rp: 238 * k, n: 36 };
    const a = (25 * Math.PI) / 180, dist = 337 * k;         // centre distance = sum of pitch radii
    const sm = { x: f(big.x - dist * Math.cos(a)), y: f(big.y + dist * Math.sin(a)), rt: 111 * k, rr: 88 * k, rp: 99 * k, n: 15 };
    const centre = (g, e) => `M${f(g.x - g.rt - e)} ${g.y}H${f(g.x + g.rt + e)}M${g.x} ${f(g.y - g.rt - e)}V${f(g.y + g.rt + e)}`;
    const x1 = f(big.x - big.rt), x2 = f(big.x + big.rt), dy = H - 28;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = `
      <g fill="none" stroke="currentColor" stroke-width="1">
        <path d="${gearPath({ teeth: big.n, rRoot: big.rr, rTip: big.rt, cx: big.x, cy: big.y, bore: 44 * k })}" stroke-opacity=".3"/>
        <path transform="rotate(17 ${sm.x} ${sm.y})" d="${gearPath({ teeth: sm.n, rRoot: sm.rr, rTip: sm.rt, cx: sm.x, cy: sm.y, bore: 22 * k })}" stroke-opacity=".3"/>
        <g stroke-opacity=".18" stroke-dasharray="24 6 4 6">
          <circle cx="${big.x}" cy="${big.y}" r="${f(big.rp)}"/><circle cx="${sm.x}" cy="${sm.y}" r="${f(sm.rp)}"/>
          <path d="${centre(big, 24)}${centre(sm, 24)}M${big.x} ${big.y}L${sm.x} ${sm.y}"/>
        </g>
      </g>
      <path d="M${x1} ${big.y + 8}V${dy + 8}M${x2} ${big.y + 8}V${dy + 8}M${x1 + 2} ${dy}H${x2 - 2}" stroke="var(--accent)" stroke-width="1.5" fill="none"/>
      <path d="M${x1} ${dy}l12-4v8zM${x2} ${dy}l-12-4v8z" fill="var(--accent)"/>
      <rect x="${big.x - 44}" y="${dy - 12}" width="88" height="24" fill="var(--steel)"/>
      <text x="${big.x}" y="${dy + 5}" text-anchor="middle" fill="var(--accent)" font-family="JetBrains Mono, monospace" font-size="14">Ø 500</text>`;
  }
  blueprint();
  window.addEventListener("resize", blueprint);
  if (document.fonts) document.fonts.ready.then(blueprint); // card heights settle once fonts arrive

  /* ================= 2.3 3D MODEL ================= */
  const M = S.model || {};
  $("#model-info").innerHTML = `
    <p class="model-label">Featured part</p>
    <h3 class="model-name">${esc(M.name)}</h3>
    <p class="model-caption">${esc(M.caption)}</p>
    <table class="spec-table"><tbody>${(M.specs || []).map((s) => `<tr><th scope="row">${esc(s.label)}</th><td>${esc(s.value)}</td></tr>`).join("")}</tbody></table>
    <button class="btn btn-secondary" id="spin-toggle" type="button" aria-pressed="${!reduce}" hidden></button>`;

  const viewer = $("#viewer");
  const placeholder = (msg) => {
    viewer.insertAdjacentHTML("beforeend", `<div class="viewer-placeholder">${icon("box")}<p>3D model coming soon</p><small>${esc(msg)}</small></div>`);
  };
  (async function initModel() {
    let ok = false;
    try {
      const r = await fetch(M.src, { method: "HEAD", cache: "no-store" });
      ok = r.ok && !(r.headers.get("content-type") || "").includes("text/html");
    } catch (e) { ok = false; }
    if (!ok) { placeholder(`Add a .glb file at ${M.src}`); return; }
    const s = document.createElement("script");
    s.type = "module";
    s.src = "https://unpkg.com/@google/model-viewer@3.5.0/dist/model-viewer.min.js";
    document.head.append(s);
    viewer.insertAdjacentHTML("beforeend", `<model-viewer src="${esc(M.src)}" alt="3D model of ${esc(M.name)}" camera-controls ${reduce ? "" : "auto-rotate"} auto-rotate-delay="0" rotation-per-second="18deg" shadow-intensity="1" exposure="1.05" interaction-prompt="none" loading="lazy"></model-viewer>`);
    const mv = viewer.querySelector("model-viewer");
    mv.addEventListener("error", () => { mv.remove(); placeholder("The model file could not be loaded"); });
    const btn = $("#spin-toggle");
    const label = (on) => (on ? `${icon("pause")}Pause rotation` : `${icon("play")}Resume rotation`);
    btn.innerHTML = label(!reduce);
    btn.hidden = false;
    btn.addEventListener("click", () => {
      const on = !mv.hasAttribute("auto-rotate");
      mv.toggleAttribute("auto-rotate", on);
      btn.setAttribute("aria-pressed", String(on));
      btn.innerHTML = label(on);
    });
  })();

  /* ================= CURRENTLY ================= */
  $("#now-list").innerHTML = (S.building || []).filter(real).map((b) => `<li>${esc(b)}</li>`).join("");

  /* ================= 3.1 CONTACT ================= */
  const pretty = (u) => String(u).replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  const links = [
    { k: "Email", v: C.email, href: `mailto:${C.email}` },
    { k: "LinkedIn", v: C.linkedin, href: C.linkedin },
    { k: "GitHub", v: C.github, href: C.github },
    { k: "GrabCAD", v: C.grabcad, href: C.grabcad }
  ].filter((l) => l.v);
  $("#contact-title").textContent = C.headline || "Open to internships";
  $("#contact-note").textContent = C.note || "";
  $("#contact-list").innerHTML = links.map((l) => `<li><a href="${esc(l.href)}" ${l.k === "Email" ? "" : 'target="_blank" rel="noopener"'}><small>${l.k}</small><span class="cv"><span class="u-draw">${esc(pretty(l.v))}</span></span>${icon(l.k === "Email" ? "arrow-right" : "arrow-up-right")}</a></li>`).join("");
  // Two actions only (fewer choices, quicker decision): the résumé, and the
  // email address copied in one press for people who don't use a mail app
  $("#contact-actions").innerHTML = `
    <a class="btn btn-primary" href="${esc(C.resume)}" download>${icon("download")}Download résumé</a>
    ${C.email ? `<button class="btn btn-secondary" type="button" id="copy-email">${icon("copy")}Copy email address</button>` : ""}
    <span class="sr-only" role="status" id="copy-status"></span>`;
  const copyBtn = $("#copy-email");
  if (copyBtn) {
    const idle = copyBtn.innerHTML;
    let timer;
    copyBtn.addEventListener("click", async () => {
      copyBtn.style.minWidth = copyBtn.offsetWidth + "px"; // the label changes; the button keeps its size
      let ok = false;
      try { await navigator.clipboard.writeText(C.email); ok = true; }
      catch (e) {
        const ta = document.createElement("textarea");
        ta.value = C.email; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;opacity:0";
        document.body.append(ta); ta.select();
        try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
        ta.remove();
      }
      copyBtn.classList.toggle("is-done", ok);
      copyBtn.innerHTML = ok ? `${icon("check")}Copied` : `${icon("copy")}Couldn't copy`;
      $("#copy-status").textContent = ok ? "Email address copied" : "Couldn't copy the email address";
      if (ok && !reduce && copyBtn.animate) copyBtn.animate([{ scale: "1" }, { scale: "1.06", offset: 0.35 }, { scale: "1" }], { duration: 300, easing: CSS_EASE.out });
      clearTimeout(timer);
      timer = setTimeout(() => { copyBtn.classList.remove("is-done"); copyBtn.innerHTML = idle; }, 1800);
    });
  }

  window.UI.start("home");
})();
