/* ED242 e-Portfolio Kit: "Clean Studio" theme (no need to edit)
 * Bright product-page style: icon strip, autoplay gallery with a progress
 * pill + pause button, swipeable shelves, tiles that open details, an
 * accordion with cross-fading pictures, and fade-ups as you scroll.
 * Turn it on in Edit → Customise → Theme → Clean Studio.
 */
(function () {
  "use strict";
  const K = window.ED242;
  const { esc, icon, safeUrl, fmtDate } = K;
  const CL = (K.clean = {});
  CL.active = () => (K.theme && K.theme.current ? K.theme.current.theme === "clean" : !!(K.store.data && K.store.data.settings && K.store.data.settings.theme === "clean"));
  const motion = () => (K.theme ? K.theme.motion() : "full");
  const src = (s) => esc(safeUrl(s, { image: true }));
  const img = (s, alt = "", extra = "") => (safeUrl(s, { image: true }) ? `<img src="${src(s)}" alt="${esc(alt)}" loading="lazy" decoding="async" ${extra}>` : "");
  const firstSentence = (t) => { const m = String(t || "").match(/^(.+?[.!?])(\s|$)/); return m ? m[1] : String(t || ""); };

  const featured = () => {
    const a = K.store.data.artworks;
    const f = a.filter((x) => x.featured);
    return (f.length >= 2 ? f : a).slice(0, 5);
  };

  /* ---------- About page ---------- */
  CL.home = () => {
    const d = K.store.data, p = d.profile, t = d.teaching;
    const feats = featured();
    const i0 = Math.min(K.ui.clSlide || 0, Math.max(0, feats.length - 1));
    const strip = [
      ["#/studio", "Studio Artwork", d.artworks[0] && d.artworks[0].image, "file", `${d.artworks.length} works`],
      ["#/teaching", "Teaching Practice", t.teachingAids[0] && t.teachingAids[0].image, "shield", `${t.lessonPlans.length} RPH`],
      ["#/reflections", "Reflections", null, "edit", `${d.reflections.length} entries`],
      ["#/achievements", "Achievements", null, "check", `${d.achievements.length} items`],
      ["#/achievements/cv", "Printable CV", null, "print", "A4 PDF"],
      ["#/guide", "User Guide", null, "link", "7 units"],
    ];
    const tiles = [
      { key: "plans", eyebrow: "Lesson plans (RPH)", title: `${t.lessonPlans.length} lesson plan${t.lessonPlans.length === 1 ? "" : "s"}, ready to teach.`, text: t.lessonPlans[0] ? `Latest: ${t.lessonPlans[0].title}. ${t.lessonPlans[0].summary || ""}` : "Add your first RPH from the Teaching Practice page.", vis: `<span class="cl-glyph">${icon("file")}</span>` },
      { key: "aids", eyebrow: "Teaching aids (ABM/BBM)", title: "Hands-on materials pupils can touch.", text: t.teachingAids[0] ? t.teachingAids[0].description || t.teachingAids[0].title : "Photograph each teaching aid you make.", vis: t.teachingAids[0] && safeUrl(t.teachingAids[0].image, { image: true }) ? img(t.teachingAids[0].image, "") : `<span class="cl-glyph">${icon("plus")}</span>` },
      { key: "videos", eyebrow: "Microteaching", title: "Watch me teach.", text: t.videos[0] ? t.videos[0].title : "Link your microteaching recordings.", vis: `<span class="cl-glyph play">${icon("play")}</span>` },
      { key: "evidence", eyebrow: "Practicum evidence", title: "Privacy-first evidence.", text: "Pupils' work only: no faces, names or school documents, and always with my guru pembimbing's permission.", vis: `<span class="cl-glyph">${icon("shield")}</span>` },
      { key: "reflections", eyebrow: "Reflections", title: "Learning through Kolb's cycle.", text: d.reflections[0] ? `Latest: ${d.reflections[0].title}.` : "Write your first reflection in four stages.", vis: `<span class="cl-kolb"><i class="k-ce"></i><i class="k-ro"></i><i class="k-ac"></i><i class="k-ae"></i></span>` },
    ];
    const acc = [
      ["About me", p.bio || "Add a short bio in your profile.", p.photo, p.photoAlt || `Portrait of ${p.name || "the student"}`],
      ["Artist philosophy", p.artistPhilosophy || "Describe what you make and why.", feats[0] && feats[0].image, feats[0] ? feats[0].alt || feats[0].title : ""],
      ["Teaching philosophy", p.teachingPhilosophy || "Describe how you believe pupils learn art.", (t.teachingAids[0] && t.teachingAids[0].image) || (feats[1] && feats[1].image), (t.teachingAids[0] && (t.teachingAids[0].alt || t.teachingAids[0].title)) || ""],
    ];
    const openAcc = Math.min(K.ui.clAcc || 0, 2);
    const ach = d.achievements.slice().sort((a, b) => (+b.year || 0) - (+a.year || 0));

    return `
    <div class="cl-home">
      <header class="cl-wrap cl-top">
        <h1 id="page-title" tabindex="-1" class="cl-title">${esc(p.name || "Your Name")}</h1>
        ${p.tagline ? `<p class="cl-tagline">${esc(p.tagline)}</p>` : ""}
        <div class="btn-row"><button class="btn btn-sm edit-only" type="button" data-edit="profile" data-id="profile">${icon("edit")}Edit profile</button></div>
        <nav class="cl-strip" aria-label="Portfolio sections">
          ${strip.map(([href, label, im, ic, sub]) => `<a href="${href}"><span class="cl-ico">${safeUrl(im, { image: true }) ? img(im, "") : icon(ic)}</span><span class="cl-strip-label">${esc(label)}</span><small>${esc(sub)}</small></a>`).join("")}
        </nav>
      </header>

      ${feats.length ? `
      <section class="cl-gallery-wrap ${motion() === "off" ? "" : "playing"}" data-cl-gallery-wrap aria-roledescription="carousel" aria-labelledby="cl-gal-h">
        <h2 id="cl-gal-h" class="sr-only">Featured works</h2>
        <div class="cl-gallery" data-cl-gallery>
          ${feats.map((a, i) => `
          <article class="cl-slide ${i % 2 ? "dark" : ""} ${i === i0 ? "is-current" : ""}" aria-roledescription="slide" aria-label="${i + 1} of ${feats.length}">
            <div class="cl-slide-top">
              <div><h3>${esc(a.title || "Untitled")}</h3><p>${esc(firstSentence(a.description) || [a.medium, a.year].filter(Boolean).join(" · "))}</p></div>
              <div class="cl-slide-actions">
                <button class="btn btn-sm cl-outline" type="button" data-open-art="${esc(a.id)}">Details<span class="sr-only"> about ${esc(a.title)}</span></button>
                <a class="btn btn-sm btn-primary" href="#/studio">View studio</a>
              </div>
            </div>
            <figure class="cl-slide-art">${img(a.image, a.alt || a.title)}</figure>
            <p class="cl-slide-meta">${esc([a.medium, a.size, a.year].filter(Boolean).join(" · "))}</p>
          </article>`).join("")}
        </div>
        <div class="cl-controls">
          <div class="cl-dots" role="group" aria-label="Choose a featured work">
            ${feats.map((a, i) => `<button type="button" data-cl-slide="${i}" aria-label="Show ${esc(a.title || "artwork")}" aria-current="${i === i0}"><i></i></button>`).join("")}
          </div>
          <button class="cl-play" type="button" data-cl-play aria-label="${motion() === "off" ? "Play slideshow" : "Pause slideshow"}">${motion() === "off" ? icon("play") : icon("pause")}</button>
        </div>
      </section>` : ""}

      <section class="cl-sec" aria-labelledby="cl-works-h">
        <div class="cl-head cl-wrap"><h2 id="cl-works-h">Explore the works.</h2><a class="cl-more" href="#/studio">View all works ›</a></div>
        ${d.artworks.length ? `<ul class="cl-shelf" id="cl-shelf-works" tabindex="0" aria-label="Artworks (scrollable)">
          ${d.artworks.slice().sort((a, b) => (b.featured === true) - (a.featured === true) || (+b.semester || 0) - (+a.semester || 0)).map((a) => `
          <li class="cl-card cl-work">
            <figure class="cl-work-img">${img(a.image, a.alt || a.title)}</figure>
            <span class="cl-sem" aria-hidden="true">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<i class="${+a.semester === n ? "on" : ""}"></i>`).join("")}</span>
            ${a.featured ? `<p class="cl-new">Featured</p>` : `<p class="cl-new muted-new">Semester ${esc(a.semester || "?")}</p>`}
            <h3>${esc(a.title || "Untitled")}</h3>
            <p class="cl-desc">${esc(a.medium || "")}${a.course ? `. ${esc(a.course)}.` : ""}</p>
            <p class="cl-meta">${esc([a.year, a.size, (a.dimension || "2D").toUpperCase()].filter(Boolean).join(" · "))}</p>
            <div class="cl-actions"><button class="btn btn-sm btn-primary" type="button" data-open-art="${esc(a.id)}">Learn more<span class="sr-only"> about ${esc(a.title)}</span></button><a class="cl-link" href="#/studio">Studio ›</a></div>
          </li>`).join("")}
        </ul>
        <div class="cl-shelf-nav cl-wrap"><button type="button" data-cl-scroll="cl-shelf-works" data-dir="-1" aria-label="Scroll artworks left">${icon("left")}</button><button type="button" data-cl-scroll="cl-shelf-works" data-dir="1" aria-label="Scroll artworks right">${icon("right")}</button></div>`
        : `<div class="cl-wrap"><div class="empty">${K.editor && K.editor.allowed ? "No artworks yet. Turn on Edit and add your first one in Studio Artwork." : "No artworks yet."}</div></div>`}
      </section>

      <section class="cl-band" aria-labelledby="cl-teach-h">
        <div class="cl-head cl-wrap"><h2 id="cl-teach-h">Inside my teaching practice.</h2><a class="cl-more" href="#/teaching">Teaching Practice ›</a></div>
        <ul class="cl-shelf cl-tiles" id="cl-shelf-teach" tabindex="0" aria-label="Teaching practice highlights (scrollable)">
          ${tiles.map((x) => `
          <li class="cl-card cl-tile">
            <p class="cl-eyebrow">${esc(x.eyebrow)}</p>
            <h3>${esc(x.title)}</h3>
            <p class="cl-txt">${esc(x.text)}</p>
            <div class="cl-visual" aria-hidden="true">${x.vis}</div>
            <button class="cl-plus" type="button" data-cl-tile="${x.key}" aria-label="More about ${esc(x.eyebrow)}">${icon("plus")}</button>
          </li>`).join("")}
        </ul>
        <div class="cl-shelf-nav cl-wrap"><button type="button" data-cl-scroll="cl-shelf-teach" data-dir="-1" aria-label="Scroll teaching highlights left">${icon("left")}</button><button type="button" data-cl-scroll="cl-shelf-teach" data-dir="1" aria-label="Scroll teaching highlights right">${icon("right")}</button></div>
      </section>

      <section class="cl-sec" aria-labelledby="cl-ess-h">
        <div class="cl-head cl-wrap"><h2 id="cl-ess-h">Portfolio essentials.</h2><a class="cl-more" href="#/guide">User guide ›</a></div>
        <div class="cl-ess cl-wrap">
          <article class="cl-card cl-ess-card">
            <h3>Achievements & CV</h3>
            <p>${ach.length ? `${ach.length} milestone${ach.length === 1 ? "" : "s"}, most recently ${esc(ach[0].title)} (${esc(ach[0].year)}).` : "Exhibitions, awards and workshops appear here."}</p>
            <a class="cl-link" href="#/achievements">See achievements ›</a> <a class="cl-link" href="#/achievements/cv">Print my CV ›</a>
            <div class="cl-ess-vis" aria-hidden="true"><span class="cl-cv-mock"><b></b><i></i><i></i><i></i><i></i></span></div>
          </article>
          <article class="cl-card cl-ess-card">
            <h3>Reflections</h3>
            <p>Every reflection moves through Kolb's four stages: experience, observation, conceptualisation and experimentation.</p>
            <a class="cl-link" href="#/reflections">Read my reflections ›</a>
            <div class="cl-ess-vis" aria-hidden="true"><span class="cl-kolb big"><i class="k-ce"></i><i class="k-ro"></i><i class="k-ac"></i><i class="k-ae"></i></span></div>
          </article>
        </div>
      </section>

      <section class="cl-sec" aria-labelledby="cl-acc-h">
        <div class="cl-head cl-wrap"><h2 id="cl-acc-h">Who I am as an artist and teacher.</h2></div>
        <div class="cl-wrap"><div class="cl-acc" data-cl-acc-root>
          <div class="cl-acc-list">
            ${acc.map(([title, text], i) => `
            <div class="cl-acc-item">
              <h3><button class="cl-acc-btn" type="button" id="cl-acc-b${i}" aria-expanded="${i === openAcc}" aria-controls="cl-acc-p${i}" data-cl-acc="${i}">${esc(title)}${icon("down")}</button></h3>
              <div class="cl-acc-panel ${i === openAcc ? "open" : ""}" id="cl-acc-p${i}" role="region" aria-labelledby="cl-acc-b${i}"><div><p>${esc(text)}</p></div></div>
            </div>`).join("")}
          </div>
          <div class="cl-acc-media" aria-hidden="true">
            ${acc.map(([, , im], i) => (safeUrl(im, { image: true }) ? `<img class="${i === openAcc ? "on" : ""}" data-cl-acc-img="${i}" src="${src(im)}" alt="" loading="lazy">` : `<span class="cl-acc-blank ${i === openAcc ? "on" : ""}" data-cl-acc-img="${i}"></span>`)).join("")}
          </div>
        </div></div>
      </section>
    </div>`;
  };

  /* ---------- Gallery: autoplay driven by the progress pill animation ---------- */
  let scrollTimer = 0, programmatic = 0;
  CL.go = (wrap, i, smooth = true) => {
    const gal = wrap.querySelector("[data-cl-gallery]");
    const slides = [...gal.children];
    const n = slides.length;
    if (!n) return;
    i = ((i % n) + n) % n;
    K.ui.clSlide = i;
    slides.forEach((s, j) => s.classList.toggle("is-current", j === i));
    wrap.querySelectorAll("[data-cl-slide]").forEach((b, j) => b.setAttribute("aria-current", String(j === i)));
    const s = slides[i];
    programmatic = Date.now();
    gal.scrollTo({ left: s.offsetLeft - (gal.clientWidth - s.clientWidth) / 2, behavior: smooth && motion() !== "off" ? "smooth" : "auto" });
  };
  CL.setPlaying = (wrap, on) => {
    wrap.classList.toggle("playing", on);
    const b = wrap.querySelector("[data-cl-play]");
    if (b) { b.setAttribute("aria-label", on ? "Pause slideshow" : "Play slideshow"); b.innerHTML = icon(on ? "pause" : "play"); }
  };
  document.addEventListener("animationend", (e) => {
    if (e.animationName !== "cl-progress") return;
    const wrap = e.target.closest("[data-cl-gallery-wrap]");
    if (wrap && wrap.classList.contains("playing")) CL.go(wrap, (K.ui.clSlide || 0) + 1);
  });
  document.addEventListener("scroll", (e) => {
    const gal = e.target;
    if (!gal.matches || !gal.matches("[data-cl-gallery]")) return;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      if (Date.now() - programmatic < 900) return;
      const mid = gal.scrollLeft + gal.clientWidth / 2;
      let best = 0, dist = Infinity;
      [...gal.children].forEach((s, j) => { const c = s.offsetLeft + s.clientWidth / 2; if (Math.abs(c - mid) < dist) { dist = Math.abs(c - mid); best = j; } });
      if (best !== (K.ui.clSlide || 0)) {
        const wrap = gal.closest("[data-cl-gallery-wrap]");
        K.ui.clSlide = best;
        [...gal.children].forEach((s, j) => s.classList.toggle("is-current", j === best));
        wrap.querySelectorAll("[data-cl-slide]").forEach((b, j) => b.setAttribute("aria-current", String(j === best)));
      }
    }, 140);
  }, true);

  /* ---------- Clicks ---------- */
  const updateShelfNav = (shelf) => {
    if (!shelf) return;
    const max = shelf.scrollWidth - shelf.clientWidth - 2;
    document.querySelectorAll(`[data-cl-scroll="${shelf.id}"]`).forEach((b) => {
      b.disabled = +b.dataset.dir < 0 ? shelf.scrollLeft <= 2 : shelf.scrollLeft >= max;
    });
  };
  document.addEventListener("scroll", (e) => {
    if (e.target.classList && e.target.classList.contains("cl-shelf")) updateShelfNav(e.target);
  }, true);

  const tileModal = (key) => {
    const d = K.store.data, t = d.teaching;
    const list = (items, fn) => (items.length ? `<ul class="cl-modal-list">${items.map(fn).join("")}</ul>` : `<p class="muted">Nothing added yet.</p>`);
    const map = {
      plans: ["Lesson plans (RPH)", list(t.lessonPlans, (r) => `<li><strong>${esc(r.title)}</strong><span>${esc([r.form, fmtDate(r.date), r.duration].filter(Boolean).join(" · "))}</span>${r.summary ? `<p>${esc(r.summary)}</p>` : ""}</li>`), "plans"],
      aids: ["Teaching aids (ABM/BBM)", list(t.teachingAids, (a) => `<li><strong>${esc(a.title)}</strong><span>${esc(a.type || "")}${a.usedIn ? " · " + esc(a.usedIn) : ""}</span>${a.description ? `<p>${esc(a.description)}</p>` : ""}</li>`), "aids"],
      videos: ["Microteaching", list(t.videos, (v) => `<li><strong>${esc(v.title)}</strong><span>${esc([fmtDate(v.date), v.duration].filter(Boolean).join(" · "))}</span>${v.notes ? `<p>${esc(v.notes)}</p>` : ""}</li>`), "videos"],
      evidence: ["Practicum evidence", `<p>All evidence follows the Privacy &amp; Ethics Shield: no pupil faces or names, no school documents, and permission from my guru pembimbing first.</p>${list(t.evidence, (x) => `<li><strong>${esc(x.title)}</strong><span>${esc([x.type, fmtDate(x.date)].filter(Boolean).join(" · "))}</span></li>`)}`, "evidence"],
      reflections: ["Reflections", list(d.reflections, (r) => `<li><strong>${esc(r.title)}</strong><span>${esc(fmtDate(r.date))}</span><p>${esc(r.experience || "")}</p></li>`), null],
    };
    const [title, body, tab] = map[key];
    const href = tab ? "#/teaching" : "#/reflections";
    K.openModal({ title, body: body + `<p><a class="btn btn-primary" href="${href}" data-cl-goto="${tab || ""}">Open ${tab ? "Teaching Practice" : "Reflections"}</a></p>` });
  };

  document.addEventListener("click", (e) => {
    const t = e.target.closest ? e.target : null;
    if (!t) return;
    const dot = t.closest("[data-cl-slide]");
    if (dot) { CL.go(dot.closest("[data-cl-gallery-wrap]"), +dot.dataset.clSlide); return; }
    const play = t.closest("[data-cl-play]");
    if (play) { const w = play.closest("[data-cl-gallery-wrap]"); CL.setPlaying(w, !w.classList.contains("playing")); return; }
    const sc = t.closest("[data-cl-scroll]");
    if (sc) { const sh = document.getElementById(sc.dataset.clScroll); if (sh) sh.scrollBy({ left: +sc.dataset.dir * Math.max(300, sh.clientWidth * 0.75), behavior: motion() === "off" ? "auto" : "smooth" }); return; }
    const tile = t.closest("[data-cl-tile]");
    if (tile) { tileModal(tile.dataset.clTile); return; }
    const go = t.closest("[data-cl-goto]");
    if (go) { if (go.dataset.clGoto) K.ui.teachingTab = go.dataset.clGoto; K.closeModal(); return; }
    const ab = t.closest("[data-cl-acc]");
    if (ab) {
      const i = +ab.dataset.clAcc;
      K.ui.clAcc = i;
      const root = ab.closest("[data-cl-acc-root]");
      root.querySelectorAll("[data-cl-acc]").forEach((b) => b.setAttribute("aria-expanded", String(+b.dataset.clAcc === i)));
      root.querySelectorAll(".cl-acc-panel").forEach((p, j) => p.classList.toggle("open", j === i));
      root.querySelectorAll("[data-cl-acc-img]").forEach((m) => m.classList.toggle("on", +m.dataset.clAccImg === i));
    }
  });
  // Arrow keys move the gallery when a dot has focus
  document.addEventListener("keydown", (e) => {
    const dot = e.target.closest && e.target.closest("[data-cl-slide]");
    if (!dot || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    const wrap = dot.closest("[data-cl-gallery-wrap]");
    CL.go(wrap, (K.ui.clSlide || 0) + (e.key === "ArrowRight" ? 1 : -1));
    wrap.querySelector('[data-cl-slide][aria-current="true"]')?.focus();
  });

  /* ---------- Fade-up as things scroll into view ---------- */
  let obs = null, lastRoute = null;
  const REVEAL = ".cl-top, .cl-gallery-wrap, .cl-head, .cl-shelf > li, .cl-ess-card, .cl-acc, .page-head, .section, .filters, .carousel, .tabs, .shield, .grid > *, .timeline > li, .reflection, .kolb-legend, .unit, .cv-sheet, .set-group";
  CL.afterRender = (route) => {
    obs && obs.disconnect();
    const footerMap = document.getElementById("footer-map");
    if (!CL.active()) { if (footerMap) footerMap.hidden = true; lastRoute = null; return; }
    const d = K.store.data, p = d.profile;
    if (footerMap) {
      footerMap.hidden = false;
      footerMap.innerHTML = `
        <div><h2>${esc(p.name || "e-Portfolio")}</h2><p>${esc(p.title || "")}</p></div>
        <div><h3>Explore</h3><a href="#/home">About</a><a href="#/studio">Studio Artwork</a><a href="#/teaching">Teaching Practice</a><a href="#/reflections">Reflections</a></div>
        <div><h3>Portfolio</h3><a href="#/achievements">Achievements</a><a href="#/achievements/cv">Printable CV</a><a href="#/guide">User Guide</a></div>
        <div><h3>Contact</h3>${p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : ""}<span>${esc(p.location || "")}</span><span>${esc(p.institution || "")}</span></div>`;
    }
    // Gallery: restore position, start/stop autoplay
    const wrap = document.querySelector("[data-cl-gallery-wrap]");
    if (wrap) {
      CL.setPlaying(wrap, motion() !== "off" && wrap.classList.contains("playing"));
      requestAnimationFrame(() => CL.go(wrap, K.ui.clSlide || 0, false));
    }
    document.querySelectorAll(".cl-shelf").forEach(updateShelfNav);
    // Fade-ups only when arriving on a page (not after every small change)
    const fresh = route !== lastRoute;
    lastRoute = route;
    if (!fresh || route === "settings" || motion() === "off" || !("IntersectionObserver" in window)) return;
    const els = [...document.querySelectorAll("#view " + REVEAL.split(", ").join(", #view "))];
    obs = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add("in");
      obs.unobserve(el);
      setTimeout(() => el.classList.remove("cl-rv", "in"), 1100);
    }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.9 && r.bottom > 0) { // already on screen: quick stagger
        el.classList.add("cl-rv");
        el.style.transitionDelay = Math.min(i, 6) * 60 + "ms";
        requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.add("in"); setTimeout(() => { el.classList.remove("cl-rv", "in"); el.style.transitionDelay = ""; }, 1300); }));
      } else {
        el.classList.add("cl-rv");
        obs.observe(el);
      }
    });
  };
})();
