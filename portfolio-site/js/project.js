/* Case-study template: project.html?id=<project id> */
(function () {
  const S = window.SITE;
  const { $, $$, esc, img, icon, isSet, slug } = window.UI;
  const projects = S.projects || [];
  // Forgiving lookup: ?id=Smart_Indicator_Bag, ?id=smart%20indicator%20bag or the
  // project's title all find the same page; ?id=2 opens the second project
  const want = slug(new URLSearchParams(location.search).get("id") || "");
  let idx = projects.findIndex((p) => p.id === want);
  if (idx < 0 && want) idx = projects.findIndex((p) => slug(p.title) === want || p.id.startsWith(want));
  if (idx < 0 && /^\d+$/.test(want) && +want >= 1 && +want <= projects.length) idx = +want - 1;
  const head = $("#cs-head"), body = $("#cs-body");
  const pad = (n) => String(n).padStart(2, "0");

  if (idx < 0) {
    document.title = `Project not found · ${S.name}`;
    head.innerHTML = `<div class="wrap cols">
      <p class="breadcrumb"><a href="index.html">Home</a> / <a href="projects.html">Projects</a></p>
      <div class="page-main"><h1 class="page-title">Project not found</h1>
      <p class="page-intro">There's no project with that id. Check the id in data/content.js</p></div></div>`;
    body.innerHTML = `<a class="btn btn-primary" href="projects.html">${icon("arrow-right")}All projects</a>`;
    window.UI.start("project");
    return;
  }

  const p = projects[idx];
  const no = `P-${pad(idx + 1)}`;
  document.title = `${p.title} · ${S.name}`;
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", p.summary);

  head.innerHTML = `
    <div class="wrap cols">
      <p class="breadcrumb"><a href="index.html">Home</a> / <a href="projects.html">Projects</a> / ${esc(no)}</p>
      <div class="page-main">
        <p class="cs-meta">${[no, p.category, p.status, p.year].map(esc).join(" · ")}</p>
        <h1 class="page-title">${esc(p.title)}</h1>
        <p class="page-intro">${esc(p.summary)}</p>
        <ul class="tags" aria-label="Tools">${(p.tools || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
      </div>
      <figure class="cs-hero-img">${img(p.cover, `${p.title}: main photo`)}</figure>
    </div>`;

  let n = 0;
  const block = (title, html) => html ? `<section class="cs-block"><h2><span class="num">${pad(++n)}</span>${title}</h2>${html}</section>` : "";
  const specs = Object.entries(p.specs || {});
  const linkNames = { grabcad: "GrabCAD model", github: "Code on GitHub", video: "Video" };
  const links = Object.entries(p.links || {}).filter(([, v]) => isSet(v));
  const gallery = p.gallery || [];

  body.innerHTML = `
    <div class="cs-layout">
      <aside class="specsheet" aria-label="Specification sheet">
        <h2>Spec sheet</h2>
        <dl>${specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}
        <div><dt>Status</dt><dd>${esc(p.status)}</dd></div></dl>
      </aside>
      <div>
        ${block("The problem", `<p>${esc(p.problem)}</p>`)}
        ${block("My role", `<p>${esc(p.role)}</p>`)}
        ${block("Process", `<ol class="process">${(p.process || []).map((s) => `<li><h3>${esc(s.step)}</h3><p>${esc(s.text)}</p></li>`).join("")}</ol>`)}
        ${block("Renders and photos", gallery.length ? `<div class="gallery">${gallery.map((g, i) => `<button type="button" data-i="${i}" aria-label="Open image ${i + 1} of ${gallery.length}">${img(g, `${p.title}: image ${i + 1}`)}</button>`).join("")}</div>` : "")}
        ${block("Engineering drawing", p.drawing ? `<figure class="drawing-frame">${img(p.drawing, `${p.title}: engineering drawing`)}</figure>` : "")}
        ${block("Results and what I learned", `<ol class="results">${(p.results || []).map((r) => `<li>${esc(r)}</li>`).join("")}</ol>`)}
        ${links.length ? block("Links", `<div class="cs-links">${links.map(([k, v]) => `<a class="btn btn-secondary" href="${esc(v)}" target="_blank" rel="noopener">${esc(linkNames[k] || k)}${icon("arrow-up-right")}</a>`).join("")}</div>`) : ""}
      </div>
    </div>
    ${projects.length > 1 ? (() => {
      const next = projects[(idx + 1) % projects.length];
      return `<a class="next-proj" href="project.html?id=${encodeURIComponent(next.id)}"><span><small>Next project</small><strong>${esc(next.title)}</strong></span>${icon("arrow-right")}</a>`;
    })() : ""}`;

  /* Lightbox */
  const lb = $("#lightbox"), lbImg = lb.querySelector("img"), lbCount = lb.querySelector(".lb-count");
  let cur = 0, opener = null;
  const showImg = (i) => {
    cur = (i + gallery.length) % gallery.length;
    delete lbImg.dataset.fb;
    lbImg.src = gallery[cur];
    lbImg.alt = `${p.title}: image ${cur + 1}`;
    lbCount.textContent = `${cur + 1} of ${gallery.length}`;
  };
  const close = () => { lb.classList.remove("open"); document.body.style.overflow = ""; if (opener) opener.focus(); };
  $$(".gallery button").forEach((b) => b.addEventListener("click", () => {
    opener = b; showImg(+b.dataset.i); lb.classList.add("open"); document.body.style.overflow = "hidden"; lb.querySelector(".lb-close").focus();
  }));
  lb.querySelector(".lb-close").addEventListener("click", close);
  lb.querySelector(".lb-prev").addEventListener("click", () => showImg(cur - 1));
  lb.querySelector(".lb-next").addEventListener("click", () => showImg(cur + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
  document.addEventListener("keydown", (e) => {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") showImg(cur + 1);
    if (e.key === "ArrowLeft") showImg(cur - 1);
  });

  window.UI.start("project");
})();
