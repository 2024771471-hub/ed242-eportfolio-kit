/* ED242 e-Portfolio Kit: "Showcase" theme (no need to edit)
 * Turn it on with  "theme": "showcase"  in content.json → settings
 * (or Edit → Settings). Adds:
 *   1. Ink-wipe transitions between pages
 *   2. Full-screen sections on the About page (one scroll = one section)
 *   3. Featured artwork spotlight (About + Studio pages)
 *   4. Layered parallax hero that follows the mouse, with a letter-by-letter title reveal
 * Phones get a lighter version; "reduce motion" devices get no animation.
 */
(function () {
  "use strict";
  const K = window.ED242;
  const { esc, icon, safeUrl } = K;
  const SC = (K.showcase = {});
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const INK = "#121019";
  const PAPER = "#ECEAE6";

  // The theme actually shown (a lecturer may be viewing in another theme than the student saved)
  SC.active = () => (K.theme && K.theme.current ? K.theme.current.theme === "showcase" : !!(K.store.data && K.store.data.settings && K.store.data.settings.theme === "showcase"));

  /* ---------- Torn-ink edge (SVG), drawn from a seed so it stays the same ---------- */
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /** Jagged ink edge: filled below the torn line (flip = filled above). */
  SC.inkPath = (seed, h = 120) => {
    const r = rng(seed);
    const pts = [];
    let x = 0;
    while (x < 1000) {
      const base = h * 0.42 + Math.sin(x / 85 + seed) * h * 0.13 + Math.sin(x / 23 + seed * 2) * h * 0.05;
      const spike = r() < 0.14 ? -r() * h * 0.32 : 0;
      pts.push(`L${x.toFixed(1)} ${(base + (r() - 0.5) * h * 0.22 + spike).toFixed(1)}`);
      x += 5 + r() * 20;
    }
    let dots = "";
    for (let i = 0; i < 28; i++) {
      dots += `<circle cx="${(r() * 1000).toFixed(1)}" cy="${(h * 0.32 - r() * h * 0.3).toFixed(1)}" r="${(r() * 2.8 + 0.6).toFixed(1)}"/>`;
    }
    return { d: `M0 ${h} L0 ${h * 0.45} ${pts.join(" ")} L1000 ${h * 0.45} L1000 ${h} Z`, dots };
  };
  SC.inkEdge = (seed, { flip = false, h = 120, cls = "", fill = "currentColor" } = {}) => {
    const p = SC.inkPath(seed, h);
    return `<svg class="ink-edge ${cls}${flip ? " flip" : ""}" viewBox="0 0 1000 ${h}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><g fill="${fill}"><path d="${p.d}"/>${p.dots}</g></svg>`;
  };
  /** Ink edge as a CSS background image (filled at the top, torn at the bottom). */
  SC.edgeDataUrl = (seed, fill) => {
    const p = SC.inkPath(seed, 120);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 120" preserveAspectRatio="none"><g fill="${fill}" transform="translate(0 120) scale(1 -1)"><path d="${p.d}"/>${p.dots}</g></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  };

  /* ---------- 1. Ink-wipe page transition ---------- */
  let wiping = false;
  SC.wipe = (swap) => {
    const level = K.theme ? K.theme.motion() : "full";
    if (!SC.active() || reduce.matches || level !== "full" || wiping || !Element.prototype.animate) { swap(); return; }
    wiping = true;
    let el = document.getElementById("ink-wipe");
    if (!el) {
      el = document.createElement("div");
      el.id = "ink-wipe";
      el.setAttribute("aria-hidden", "true");
      document.body.appendChild(el);
    }
    const seed = Math.floor(Math.random() * 1e6);
    el.innerHTML = `<div class="ink-sheet">${SC.inkEdge(seed, { h: 140, cls: "top" })}<div class="ink-body"></div>${SC.inkEdge(seed + 7, { h: 140, flip: true, cls: "bottom" })}</div>`;
    const sheet = el.firstElementChild;
    const done = () => { el.innerHTML = ""; wiping = false; };
    sheet.animate([{ transform: "translateY(0)" }, { transform: "translateY(-118vh)" }],
      { duration: 480, easing: "cubic-bezier(.55,.05,.7,.3)", fill: "forwards" })
      .finished
      .then(() => { swap(); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); })
      .then(() => sheet.animate([{ transform: "translateY(-118vh)" }, { transform: "translateY(-240vh)" }],
        { duration: 620, easing: "cubic-bezier(.25,.7,.3,1)", fill: "forwards" }).finished)
      .then(done, () => { done(); });
  };

  /* ---------- Letter-by-letter reveal for titles ---------- */
  SC.letters = (text) => {
    let i = 0;
    const words = String(text || "").split(/(\s+)/).map((w) =>
      /^\s+$/.test(w) ? " " : `<span class="w">${[...w].map((ch) => `<span class="ltr" style="--i:${i++}">${esc(ch)}</span>`).join("")}</span>`
    ).join("");
    return `<span class="sr-only">${esc(text)}</span><span aria-hidden="true">${words}</span>`;
  };

  /* ---------- 3. Artwork spotlight ---------- */
  SC.items = () => {
    const a = K.store.data.artworks;
    const f = a.filter((x) => x.featured);
    return (f.length >= 2 ? f.concat(a.filter((x) => !x.featured)) : a).slice(0, 8);
  };
  const img = (src) => esc(safeUrl(src, { image: true }));
  SC.stage = (a, i, n, lvl = 3) => {
    const desc = String(a.description || "");
    const m = desc.match(/^(.+?[.!?])(\s|$)/);
    const quote = m ? m[1] : desc;
    const rest = m ? desc.slice(m[0].length).trim() : "";
    return `
      <div class="spot-text">
        <p class="spot-kicker">${String(i + 1).padStart(2, "0")} <span>/ ${String(n).padStart(2, "0")}</span></p>
        <h${lvl} class="spot-title">${esc(a.title || "Untitled")}${a.course ? `<small> | ${esc(a.course)}</small>` : ""}</h${lvl}>
        <p class="spot-tags"><span class="spot-chip">Semester ${esc(a.semester || "?")}</span><span class="spot-chip">${esc((a.dimension || "2D").toUpperCase())}</span>${a.featured ? '<span class="spot-chip gold">Featured</span>' : ""}</p>
        ${quote ? `<p class="spot-quote">“${esc(quote)}”</p>` : ""}
        ${rest ? `<p class="spot-desc">${esc(rest)}</p>` : ""}
        <p class="spot-meta">${esc([a.medium, a.size, a.year].filter(Boolean).join(" · "))}</p>
        <button class="btn btn-sm sc-ghost" type="button" data-open-art="${esc(a.id)}">View details</button>
      </div>
      <figure class="spot-art">${safeUrl(a.image, { image: true }) ? `<img src="${img(a.image)}" alt="${esc(a.alt || a.title || "")}">` : ""}</figure>`;
  };
  SC.spot = (lvl = 3) => {
    const items = SC.items();
    if (!items.length) return `<div class="empty">Add artworks (Edit → Add artwork) to see them in the spotlight.</div>`;
    const i = Math.min(K.ui.spot || 0, items.length - 1);
    return `
      <div class="spot" data-spot data-lvl="${lvl}" role="region" aria-roledescription="carousel" aria-label="Featured artworks">
        <div class="spot-stage" data-spot-stage aria-live="polite">${SC.stage(items[i], i, items.length, lvl)}</div>
        <div class="spot-picker" role="group" aria-label="Choose an artwork">
          <button class="spot-arrow" type="button" data-spot-step="-1" aria-label="Previous artwork">${icon("left")}</button>
          ${items.map((a, j) => `<button class="spot-thumb" type="button" data-spot-i="${j}" aria-pressed="${j === i}" aria-label="Show ${esc(a.title || "artwork")}">${safeUrl(a.image, { image: true }) ? `<img src="${img(a.image)}" alt="">` : ""}</button>`).join("")}
          <button class="spot-arrow" type="button" data-spot-step="1" aria-label="Next artwork">${icon("right")}</button>
        </div>
      </div>`;
  };
  SC.goSpot = (root, i) => {
    const items = SC.items();
    const n = items.length;
    if (!root || !n) return;
    i = ((i % n) + n) % n;
    K.ui.spot = i;
    root.querySelectorAll(".spot-thumb").forEach((b, j) => b.setAttribute("aria-pressed", String(j === i)));
    const stage = root.querySelector("[data-spot-stage]");
    const put = () => { stage.innerHTML = SC.stage(items[i], i, n, +root.dataset.lvl || 3); };
    if (reduce.matches || (K.theme && K.theme.motion() === "off")) { put(); return; }
    stage.classList.remove("enter");
    stage.classList.add("leave");
    setTimeout(() => {
      put();
      stage.classList.remove("leave");
      void stage.offsetWidth;
      stage.classList.add("enter");
    }, 240);
  };
  document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target.closest("[data-spot-i],[data-spot-step]");
    if (!t) return;
    const cur = K.ui.spot || 0;
    SC.goSpot(t.closest("[data-spot]"), t.dataset.spotI != null ? +t.dataset.spotI : cur + +t.dataset.spotStep);
  });
  document.addEventListener("keydown", (e) => {
    const root = e.target.closest && e.target.closest("[data-spot]");
    if (!root || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    SC.goSpot(root, (K.ui.spot || 0) + (e.key === "ArrowRight" ? 1 : -1));
    root.querySelector('.spot-thumb[aria-pressed="true"]')?.focus();
  });

  /* ---------- 2 + 4. Full-screen About page with parallax hero ---------- */
  SC.home = () => {
    const d = K.store.data, p = d.profile;
    const arts = SC.items();
    const custom = (d.settings.showcaseHeroLayers || []).filter((l) => l && safeUrl(l.image, { image: true }));
    const layers = custom.length
      ? custom.map((l, i) => `<div class="sc-layer sc-custom" style="--d:${Number(l.depth) || (i + 1) * 14}"><img src="${img(l.image)}" alt=""></div>`).join("")
      : `${arts[0] && safeUrl(arts[0].image, { image: true }) ? `<div class="sc-layer sc-bg" style="--d:12"><img src="${img(arts[0].image)}" alt=""></div>` : ""}
         <div class="sc-layer sc-fog" style="--d:20"></div>
         ${arts.slice(1, 4).map((a, i) => safeUrl(a.image, { image: true }) ? `<figure class="sc-layer sc-float f${i + 1}" style="--d:${[44, 60, 32][i]}"><img src="${img(a.image)}" alt=""></figure>` : "").join("")}
         ${safeUrl(p.photo, { image: true }) ? `<figure class="sc-layer sc-portrait" style="--d:26"><img src="${img(p.photo)}" alt=""></figure>` : ""}`;
    const edge = (seed, color) => `<div class="sc-edge" style="color:${color}">${SC.inkEdge(seed, { flip: true })}</div>`;
    const sections = [["sc-intro", "Intro"], ["sc-about", "About"], ["sc-works", "Featured works"], ["sc-portfolio", "Portfolio"]];
    const counts = [
      ["studio", d.artworks.length, "Artworks"],
      ["teaching", d.teaching.lessonPlans.length + d.teaching.teachingAids.length + d.teaching.videos.length, "Teaching items"],
      ["reflections", d.reflections.length, "Reflections"],
      ["achievements", d.achievements.length, "Achievements"],
    ];
    return `
    <div class="sc-home">
      <section class="sc-sec sc-dark sc-hero" id="sc-intro" aria-labelledby="page-title">
        <div class="sc-layers" aria-hidden="true">${layers}</div>
        <div class="sc-hero-inner">
          <p class="sc-kicker" data-reveal>${esc(p.title || "ED242 Trainee Teacher")}</p>
          <h1 id="page-title" tabindex="-1" class="sc-title" data-reveal>${SC.letters(p.name || "Your Name")}</h1>
          ${p.tagline ? `<p class="sc-tagline" data-reveal>${esc(p.tagline)}</p>` : ""}
          <div class="btn-row" data-reveal>
            <a class="btn sc-gold" href="#/studio">View studio work</a>
            <a class="btn sc-ghost" href="#/teaching">Teaching practice</a>
          </div>
        </div>
        <a class="sc-cue" href="#/home/sc-about" aria-label="Scroll to About">${icon("down")}</a>
      </section>

      <section class="sc-sec sc-paper" id="sc-about" aria-labelledby="sc-about-h">
        ${edge(11, INK)}
        <div class="sc-inner">
          <p class="sc-num">01</p>
          <h2 id="sc-about-h" class="sc-h2" data-reveal>${SC.letters("About Me")}</h2>
          <div class="sc-about-grid">
            <div class="prose sc-bio" data-reveal><p>${esc(p.bio || "Add a short bio in your profile.")}</p>
              <p class="muted" style="font-size:.9rem">${esc([p.programme, p.institution, p.location].filter(Boolean).join(" · "))}${p.email ? ` · <a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : ""}</p>
              <div class="btn-row">${`<button class="btn btn-sm edit-only" type="button" data-edit="profile" data-id="profile">${icon("edit")}Edit profile</button>`}</div>
            </div>
            <div class="sc-philos">
              <article class="sc-philo" data-reveal><p class="eyebrow">Artist philosophy</p><p>${esc(p.artistPhilosophy || "Describe what you make and why.")}</p></article>
              <article class="sc-philo" data-reveal><p class="eyebrow">Teaching philosophy</p><p>${esc(p.teachingPhilosophy || "Describe how you believe pupils learn art.")}</p></article>
            </div>
          </div>
        </div>
      </section>

      <section class="sc-sec sc-dark" id="sc-works" aria-labelledby="sc-works-h">
        ${edge(23, PAPER)}
        <div class="sc-inner">
          <p class="sc-num">02</p>
          <h2 id="sc-works-h" class="sc-h2" data-reveal>${SC.letters("Featured Works")}</h2>
          ${SC.spot()}
        </div>
      </section>

      <section class="sc-sec sc-paper" id="sc-portfolio" aria-labelledby="sc-port-h">
        ${edge(37, INK)}
        <div class="sc-inner">
          <p class="sc-num">03</p>
          <h2 id="sc-port-h" class="sc-h2" data-reveal>${SC.letters("Inside This Portfolio")}</h2>
          <div class="stats" data-reveal>${counts.map(([r, n, l]) => `<a href="#/${r}"><strong>${n}</strong><span>${l}</span></a>`).join("")}</div>
          <div class="sc-quick">
            <p class="eyebrow">For ED242 students: quick start</p>
            <ol class="quickstart">${K.guide.quickStart.map((s) => `<li><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join("")}</ol>
          </div>
        </div>
      </section>
    </div>
    <nav class="sc-dots" aria-label="Page sections">
      ${sections.map(([id, label], i) => `<button type="button" data-sc-go="${id}" aria-label="${esc(label)}" aria-current="${i === 0 ? "true" : "false"}"><span>${esc(label)}</span></button>`).join("")}
    </nav>`;
  };

  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-sc-go]");
    if (!b) return;
    document.getElementById(b.dataset.scGo)?.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth" });
  });

  /* One mouse-wheel gesture = one section (About page). Tall sections scroll
     normally until you reach their edge. Touch screens scroll naturally. */
  let pagingAt = -1e9, lastWheel = -1e9;
  window.addEventListener("wheel", (e) => {
    if (!SC.active() || document.body.dataset.route !== "home" || e.ctrlKey || document.body.classList.contains("modal-open")) return;
    if (Math.abs(e.deltaY) < 2 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const now = performance.now();
    if (now - pagingAt < 850 || now - lastWheel < 160 && now - pagingAt < 3000) { lastWheel = now; e.preventDefault(); return; }
    const secs = [...document.querySelectorAll(".sc-sec")];
    const vh = window.innerHeight;
    const idx = secs.findIndex((s) => { const r = s.getBoundingClientRect(); return r.top <= vh * 0.5 && r.bottom > vh * 0.5; });
    if (idx < 0) return;
    const r = secs[idx].getBoundingClientRect();
    const dir = e.deltaY > 0 ? 1 : -1;
    if (dir > 0 && r.bottom > vh + 4) return;     // still inside a tall section
    if (dir < 0 && r.top < -4) return;
    const next = idx + dir;
    if (next < 0 || next >= secs.length) return;  // let the page reach the footer
    e.preventDefault();
    pagingAt = lastWheel = now;
    secs[next].scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth" });
  }, { passive: false });

  /* Hero parallax: layers move at different speeds with the mouse */
  let heroFrame = 0, heroEvent = null;
  document.addEventListener("pointermove", (e) => {
    if (!SC.active() || reduce.matches || !fine.matches || (K.theme && K.theme.motion() !== "full")) return;
    heroEvent = e;
    if (heroFrame) return;
    heroFrame = requestAnimationFrame(() => {
      heroFrame = 0;
      const hero = document.querySelector(".sc-hero");
      if (!hero || !heroEvent) return;
      const r = hero.getBoundingClientRect();
      if (r.bottom < 0) return;
      hero.style.setProperty("--mx", (heroEvent.clientX / window.innerWidth - 0.5).toFixed(3));
      hero.style.setProperty("--my", ((heroEvent.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
  }, { passive: true });

  /* ---------- After every page render ---------- */
  let revealObs = null, secObs = null;
  SC.afterRender = (route) => {
    const on = SC.active();
    document.body.classList.toggle("theme-showcase", on);
    document.documentElement.classList.toggle("sc-snap", on && route === "home");
    revealObs && revealObs.disconnect();
    secObs && secObs.disconnect();
    if (!on) { document.querySelector("main").style.removeProperty("--band-h"); return; }

    if (!document.body.style.getPropertyValue("--sc-edge-url")) {
      document.body.style.setProperty("--sc-edge-url", SC.edgeDataUrl(5, INK));
    }
    // Titles / paragraphs fade in when they scroll into view
    const targets = document.querySelectorAll("[data-reveal]");
    if (reduce.matches || (K.theme && K.theme.motion() === "off") || !("IntersectionObserver" in window)) targets.forEach((n) => n.classList.add("in"));
    else {
      revealObs = new IntersectionObserver((entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); revealObs.unobserve(en.target); }
      }), { threshold: 0.2 });
      targets.forEach((n) => revealObs.observe(n));
    }
    // Section dots follow the scroll
    const dots = document.querySelectorAll("[data-sc-go]");
    if (dots.length && "IntersectionObserver" in window) {
      secObs = new IntersectionObserver((entries) => entries.forEach((en) => {
        if (en.isIntersecting) dots.forEach((d) => d.setAttribute("aria-current", String(d.dataset.scGo === en.target.id)));
      }), { threshold: 0.55 });
      document.querySelectorAll(".sc-sec").forEach((s) => secObs.observe(s));
    }
    SC.measureBand(route);
  };
  // The dark ink band behind each page's title (not on About)
  SC.measureBand = (route) => {
    const main = document.querySelector("main");
    const head = document.querySelector(".page-head");
    if (!SC.active() || route === "home" || !head) { main.style.removeProperty("--band-h"); return; }
    main.style.setProperty("--band-h", Math.round(head.getBoundingClientRect().bottom - main.getBoundingClientRect().top + 24) + "px");
  };
  window.addEventListener("resize", () => {
    if (SC.active()) SC.measureBand(document.body.dataset.route);
  });
})();
