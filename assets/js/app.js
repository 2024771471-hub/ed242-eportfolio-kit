/* ED242 e-Portfolio Kit: app start-up, routing & page interactions (no need to edit) */
(function () {
  "use strict";
  const K = window.ED242;
  const { esc } = K;
  const ROUTES = {
    home: "About",
    studio: "Studio Artwork",
    teaching: "Teaching Practice",
    reflections: "Reflections",
    achievements: "Achievements & CV",
    guide: "User Guide",
    settings: "Customise",
  };
  const view = document.getElementById("view");
  let current = null;

  const parseHash = () => {
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    const route = ROUTES[parts[0]] ? parts[0] : "home";
    return { route, sub: parts[1] || "" };
  };

  function render({ keepScroll = false, focus = false } = {}) {
    const { route, sub } = parseHash();
    const changed = route !== current;
    current = route;
    document.body.dataset.route = route;
    if (K.theme) K.theme.apply();
    const y = window.scrollY;
    view.innerHTML = K.views[route]();
    // Active nav link
    document.querySelectorAll(".main-nav a").forEach((a) => {
      if (a.dataset.route === route) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    const p = K.store.data.profile;
    document.title = `${ROUTES[route]} · ${K.store.data.settings.siteTitle || (p.name ? p.name + " · ED242 e-Portfolio" : "ED242 e-Portfolio")}`;
    document.getElementById("brand-name").textContent = p.name || "e-Portfolio";
    document.getElementById("footer-name").textContent = `© ${new Date().getFullYear()} ${p.name || "ED242 e-Portfolio"}`;
    afterRender(route);
    if (K.showcase) K.showcase.afterRender(route);
    if (K.clean) K.clean.afterRender(route);

    if (sub) {
      const target = document.getElementById(sub);
      if (target) { requestAnimationFrame(() => target.scrollIntoView({ block: "start" })); return; }
    }
    if (keepScroll) window.scrollTo(0, y);
    else if (changed || focus) {
      window.scrollTo(0, 0);
      const h = document.getElementById("page-title");
      if (h && focus) h.focus({ preventScroll: true });
    }
  }
  K.render = render;

  /* ---------- Per-page wiring ---------- */
  function afterRender(route) {
    if (route === "guide") wireGuide();
  }

  function wireGuide() {
    const $ = (id) => document.getElementById(id);
    const date = $("fn-date");
    if (date && !date.value) date.value = new Date().toISOString().slice(0, 10);
    const update = () => {
      if (!$("fn-out")) return;
      const course = ($("fn-course").value || "COURSE").toUpperCase().replace(/[^A-Z0-9]/g, "") || "COURSE";
      const title = K.slug($("fn-title").value) || "Title";
      const ver = String(Math.min(99, Math.max(1, parseInt($("fn-ver").value, 10) || 1))).padStart(2, "0");
      $("fn-out").textContent = `S${$("fn-sem").value}_${course}_${$("fn-type").value}_${title}_${$("fn-date").value || "YYYY-MM-DD"}_v${ver}.${$("fn-ext").value}`;
    };
    ["fn-sem", "fn-course", "fn-type", "fn-title", "fn-date", "fn-ver", "fn-ext"].forEach((id) => {
      const el = $(id);
      if (el) { el.addEventListener("input", update); el.addEventListener("change", update); }
    });
    update();
  }

  /* ---------- Delegated events (work after every re-render) ---------- */
  document.addEventListener("click", async (e) => {
    const t = e.target;

    // Studio filters
    const chip = t.closest("[data-filter]");
    if (chip) {
      K.ui.studio[chip.dataset.filter] = chip.dataset.value;
      render({ keepScroll: true });
      document.querySelector(`[data-filter="${chip.dataset.filter}"][data-value="${chip.dataset.value}"]`)?.focus();
      return;
    }
    if (t.closest("[data-filter-reset]")) {
      K.ui.studio = { sem: "all", course: "all", dim: "all" };
      render({ keepScroll: true });
      return;
    }
    // Carousel buttons
    const sc = t.closest("[data-scroll]");
    if (sc) {
      const track = document.getElementById(sc.dataset.scroll);
      if (track) track.scrollBy({ left: +sc.dataset.dir * Math.max(280, track.clientWidth * 0.8), behavior: "smooth" });
      return;
    }
    // Open artwork
    const art = t.closest("[data-open-art]");
    if (art) { K.views.artLightbox(art.dataset.openArt); return; }

    // Teaching tabs
    const tab = t.closest("[data-tab]");
    if (tab) { selectTab(tab.dataset.tab); return; }

    // Video facade → load the player only when asked
    const play = t.closest("[data-play]");
    if (play) {
      const v = K.store.data.teaching.videos.find((x) => x.id === play.dataset.play);
      const info = v && K.videoInfo(v.url);
      if (!info || !info.embed) return;
      const box = play.parentElement;
      box.innerHTML = info.file
        ? `<video src="${esc(info.embed)}" controls autoplay style="position:absolute;inset:0;width:100%;height:100%"></video>`
        : `<iframe src="${esc(info.embed)}${info.embed.includes("?") ? "&" : "?"}autoplay=1" title="${esc(v.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
      box.querySelector("iframe,video").focus();
      return;
    }
    // Print CV
    if (t.closest("[data-print]")) { window.print(); return; }

    // Checklist semester picker
    const sem = t.closest("[data-sem]");
    if (sem) { K.ui.checklistSem = +sem.dataset.sem; refreshChecklist(`[data-sem="${sem.dataset.sem}"]`); return; }

    // Copy file name
    if (t.closest("#fn-copy")) {
      const ok = await K.copyText(document.getElementById("fn-out").textContent);
      K.toast(ok ? "File name copied." : "Couldn't copy. Select the text and copy it manually.", ok ? "ok" : "error");
      return;
    }
    // Same-page links (e.g. clicking a guide unit twice) still scroll
    const same = t.closest('a[href^="#/"]');
    if (same && same.getAttribute("href") === location.hash) { e.preventDefault(); render({ focus: true }); }
    // Close mobile nav after choosing
    if (t.closest(".main-nav a")) closeNav();
  });

  document.addEventListener("change", (e) => {
    if (e.target.id === "course-filter") {
      K.ui.studio.course = e.target.value;
      render({ keepScroll: true });
      document.getElementById("course-filter")?.focus();
    }
    if (e.target.matches("[data-check]")) {
      K.store.setCheck(e.target.dataset.check, e.target.checked);
      refreshChecklist(`[data-check="${e.target.dataset.check}"]`);
    }
  });

  function refreshChecklist(focusSelector) {
    const tool = document.getElementById("checklist-tool");
    if (!tool) return;
    const wrap = document.createElement("div");
    wrap.innerHTML = K.views.checklistTool();
    tool.replaceWith(wrap.firstElementChild);
    document.querySelector(focusSelector)?.focus();
  }

  function selectTab(key) {
    K.ui.teachingTab = key;
    render({ keepScroll: true });
    document.getElementById("tab-" + key)?.focus();
  }
  // Arrow-key navigation for tabs (WAI-ARIA tabs pattern)
  document.addEventListener("keydown", (e) => {
    const tab = e.target.closest && e.target.closest('[role="tab"]');
    if (!tab || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    const tabs = [...document.querySelectorAll('[role="tab"]')];
    let i = tabs.indexOf(tab);
    if (e.key === "ArrowRight") i = (i + 1) % tabs.length;
    if (e.key === "ArrowLeft") i = (i - 1 + tabs.length) % tabs.length;
    if (e.key === "Home") i = 0;
    if (e.key === "End") i = tabs.length - 1;
    e.preventDefault();
    selectTab(tabs[i].dataset.tab);
  });

  // Skip link: move focus to the page content without changing the route
  document.querySelector(".skip-link").addEventListener("click", (e) => {
    e.preventDefault();
    (document.getElementById("page-title") || view).focus();
  });

  /* ---------- Mobile navigation ---------- */
  const navToggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("main-nav");
  function closeNav() {
    nav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
  }
  navToggle.addEventListener("click", () => {
    const open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) nav.querySelector("a")?.focus();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { closeNav(); navToggle.focus(); } });

  // Print every reflection fully expanded
  window.addEventListener("beforeprint", () => document.querySelectorAll("details.reflection").forEach((d) => { d.dataset.wasOpen = d.open ? "1" : ""; d.open = true; }));
  window.addEventListener("afterprint", () => document.querySelectorAll("details.reflection").forEach((d) => { d.open = d.dataset.wasOpen === "1"; }));

  /* ---------- Start-up ---------- */
  function showLoadError(err) {
    const isFileProtocol = location.protocol === "file:";
    let html;
    if (err && err.kind === "json") {
      const d = err.detail;
      html = `<div class="notice"><h2>content.json has a mistake</h2>
        <p>${d.line ? `The problem is on or near <strong>line ${d.line}</strong>. ` : ""}${esc(d.hint)}</p>
        ${d.snippet ? `<pre class="mono">${esc(d.snippet)}</pre>` : ""}
        <p class="muted" style="font-size:.85rem">Technical message: ${esc(d.raw)}</p>
        <p>Tip: paste your whole file into <a href="https://jsonlint.com" target="_blank" rel="noopener">jsonlint.com</a> to find the mistake.</p></div>`;
    } else if (isFileProtocol) {
      html = `<div class="notice info"><h2>Open this site through a web address</h2>
        <p>Browsers block websites opened by double-clicking from reading <code>content.json</code>. You have three easy options:</p>
        <ol>
          <li><strong>Publish it</strong> (Cloudflare Pages or GitHub Pages, see README.md). This is the recommended way.</li>
          <li><strong>Preview locally</strong> in VS Code with the free "Live Server" extension (right-click index.html → Open with Live Server).</li>
          <li><strong>Load the file by hand</strong> for a quick look:</li>
        </ol>
        <p><button class="btn btn-primary" type="button" id="manual-load">Choose content.json…</button></p></div>`;
    } else {
      html = `<div class="notice"><h2>content.json could not be loaded</h2><p>${esc(err ? err.message : "Unknown error")}</p>
        <p>Check that <code>content.json</code> is in the same folder as <code>index.html</code> and that the file name is spelled exactly like that (all lowercase).</p></div>`;
    }
    view.innerHTML = html;
    document.getElementById("manual-load")?.addEventListener("click", () => {
      const inp = document.getElementById("import-input");
      inp.addEventListener("change", () => setTimeout(() => location.reload(), 400), { once: true });
      inp.click();
    });
  }

  async function start() {
    const res = await K.store.init();
    K.editor.init(); // needed even on error so Import works
    if (!res.ok) { showLoadError(res.error); return; }
    if (res.serverNewer) K.toast("Showing your latest content.json (it was updated online). Older browser edits were kept aside; turn on Edit to restore them.", "ok");
    if (res.fileErr && res.fileErr.kind === "json") K.toast("content.json has a mistake, so your browser copy is shown. Open the Edit bar to export a fixed copy.", "error");
    K.store.on(() => { render({ keepScroll: true }); K.editor.renderBar(); });
    window.addEventListener("hashchange", () => {
      // Ignore plain in-page anchors like #main; only "#/route" changes the page
      if (location.hash && !location.hash.startsWith("#/")) return;
      // Showcase theme: ink-wipe between different pages
      if (K.showcase && K.showcase.active() && parseHash().route !== current) K.showcase.wipe(() => render({ focus: true }));
      else render({ focus: true });
    });
    render();
    K.editor.renderBar();
    if (res.recovered) K.toast("Sending changes that hadn't reached the server yet…");
    if (K.platformAfterStart) K.platformAfterStart();
  }
  start();
})();
