/* Projects page: filterable grid. */
(function () {
  const S = window.SITE;
  const { $, esc, img, icon, catOf, CATS } = window.UI;
  const projects = S.projects || [];
  // Only categories that have projects get a button: no dead choices to weigh up
  const extra = [...new Set(projects.map((p) => p.category).filter((c) => c && !CATS.includes(c)))];
  const cats = ["All", ...CATS.concat(extra).filter((c) => projects.some((p) => p.category === c))];

  $("#proj-intro").textContent = "Everything I've designed, modelled or built so far, finished or still in progress.";

  const card = (p, i) => `
    <a class="p-card" href="project.html?id=${encodeURIComponent(p.id)}">
      <span class="pc-img">${img(p.cover, p.title)}<span class="pc-status${p.status === "In progress" ? " is-prog" : ""}">${esc(p.status)}</span></span>
      <span class="pc-body">
        <span class="pc-meta"><span>P-${String(i + 1).padStart(2, "0")} · ${esc(p.category)}</span><span>${esc(p.year)}</span></span>
        <h2>${esc(p.title)}</h2>
        <p>${esc(p.summary)}</p>
        <span class="pc-go"><span class="u-draw">Read the case study</span>${icon("arrow-right")}</span>
      </span>
    </a>`;

  function show(cat) {
    const list = projects.map((p, i) => [p, i]).filter(([p]) => cat === "All" || p.category === cat);
    $("#p-grid").innerHTML = list.length ? list.map(([p, i]) => card(p, i)).join("") : `<p class="empty">No ${esc(cat)} projects yet. Add one in data/content.js</p>`;
    $("#proj-count").textContent = `${list.length} of ${projects.length}`;
    document.querySelectorAll(".filter").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cat === cat)));
  }

  $("#filters").innerHTML = cats.map((c) => {
    const n = c === "All" ? projects.length : projects.filter((p) => p.category === c).length;
    return `<button class="filter" type="button" data-cat="${c}" aria-pressed="false">${c}<span class="n">${n}</span></button>`;
  }).join("");
  $("#filters").addEventListener("click", (e) => {
    const b = e.target.closest(".filter");
    if (!b) return;
    show(b.dataset.cat);
    history.replaceState(null, "", b.dataset.cat === "All" ? location.pathname : `?cat=${encodeURIComponent(b.dataset.cat.toLowerCase())}`);
  });

  // ?cat=cad, ?cat=CAD and ?cat=robot all work; anything unknown shows everything
  const initial = catOf(new URLSearchParams(location.search).get("cat") || "");
  show(cats.includes(initial) ? initial : "All");
  window.UI.start("projects");
})();
