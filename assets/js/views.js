/* ED242 e-Portfolio Kit: page views (no need to edit) */
(function () {
  "use strict";
  const K = window.ED242;
  const { esc, icon, safeUrl, fmtDate } = K;
  const V = (K.views = {});
  const D = () => K.store.data;

  const ui = (K.ui = { studio: { sem: "all", course: "all", dim: "all" }, teachingTab: "plans", checklistSem: null });

  const img = (src, alt, cls = "", extra = "") => {
    const s = safeUrl(src, { image: true });
    return s ? `<img class="${cls}" src="${esc(s)}" alt="${esc(alt || "")}" loading="lazy" decoding="async" ${extra}>` : "";
  };
  const editBtn = (kind, id, label = "Edit") =>
    `<button class="btn btn-sm edit-only" type="button" data-edit="${kind}" data-id="${esc(id)}">${icon("edit")}${esc(label)}</button>`;
  const addBtn = (kind, label) =>
    `<button class="btn btn-sm btn-gold edit-only" type="button" data-add="${kind}">${icon("plus")}${esc(label)}</button>`;
  const head = (eyebrow, title, lead, actions = "") => `
    <header class="page-head">
      <p class="eyebrow">${esc(eyebrow)}</p>
      <h1 id="page-title" tabindex="-1">${esc(title)}</h1>
      ${lead ? `<p class="lead">${lead}</p>` : ""}
      ${actions ? `<div class="btn-row">${actions}</div>` : ""}
    </header>`;
  const empty = (msg, kind, label) => `<div class="empty"><p>${esc(msg)}</p>${kind ? addBtn(kind, label) : ""}</div>`;

  /* =================== HOME =================== */
  V.home = () => {
    if (K.showcase && K.showcase.active()) return K.showcase.home();
    if (K.clean && K.clean.active()) return K.clean.home();
    const p = D().profile, d = D();
    const counts = [
      ["studio", d.artworks.length, "Artworks"],
      ["teaching", d.teaching.lessonPlans.length + d.teaching.teachingAids.length + d.teaching.videos.length, "Teaching items"],
      ["reflections", d.reflections.length, "Reflections"],
      ["achievements", d.achievements.length, "Achievements"],
    ];
    const links = [
      p.email && `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>`,
      p.website && `<a href="${esc(safeUrl(p.website))}" rel="noopener" target="_blank">Website</a>`,
      p.instagram && `<a href="${esc(safeUrl(p.instagram.startsWith("http") ? p.instagram : "https://instagram.com/" + p.instagram.replace(/^@/, "")))}" rel="noopener" target="_blank">Instagram</a>`,
      p.linkedin && `<a href="${esc(safeUrl(p.linkedin))}" rel="noopener" target="_blank">LinkedIn</a>`,
    ].filter(Boolean).join(" · ");
    return `
    <section class="hero" aria-labelledby="page-title">
      <div>
        <p class="eyebrow">${esc(p.title || "ED242 Trainee Teacher")}</p>
        <h1 id="page-title" tabindex="-1">${esc(p.name || "Your Name")}</h1>
        ${p.tagline ? `<p class="tagline">${esc(p.tagline)}</p>` : ""}
        <div class="hero-meta">
          ${p.programme ? `<span>${esc(p.programme)}</span>` : ""}
          ${p.institution ? `<span>${esc(p.institution)}${p.currentSemester ? ` · Semester ${esc(p.currentSemester)}` : ""}</span>` : ""}
          ${p.location ? `<span>${esc(p.location)}</span>` : ""}
          ${links ? `<span>${links}</span>` : ""}
        </div>
        <div class="btn-row">
          <a class="btn btn-primary" href="#/studio">View studio work</a>
          <a class="btn" href="#/teaching">Teaching practice</a>
          ${editBtn("profile", "profile", "Edit profile")}
        </div>
      </div>
      <figure class="hero-photo" style="margin:0">${img(p.photo, p.photoAlt || `Portrait of ${p.name || "the student"}`, "", 'fetchpriority="high" loading="eager"')}</figure>
    </section>

    <section class="section" aria-labelledby="about-h">
      <div class="section-head"><h2 id="about-h">About me</h2></div>
      <div class="prose"><p>${esc(p.bio || "Add a short bio in your profile.")}</p></div>
    </section>

    <section class="section" aria-label="Philosophies">
      <div class="philosophy">
        <div><p class="eyebrow">Artist philosophy</p><p>${esc(p.artistPhilosophy || "Describe what you make and why.")}</p></div>
        <div><p class="eyebrow">Teaching philosophy</p><p>${esc(p.teachingPhilosophy || "Describe how you believe pupils learn art.")}</p></div>
      </div>
    </section>

    <section class="section" aria-label="Portfolio at a glance">
      <div class="stats">${counts.map(([r, n, l]) => `<a href="#/${r}"><strong>${n}</strong><span>${l}</span></a>`).join("")}</div>
    </section>

    <section class="section" aria-labelledby="qs-h">
      <div class="section-head"><div><p class="eyebrow">For ED242 students</p><h2 id="qs-h">Quick start in 3 steps</h2></div><a class="btn btn-sm" href="#/guide">Full user guide</a></div>
      <ol class="quickstart">${K.guide.quickStart.map((s) => `<li><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join("")}</ol>
    </section>`;
  };

  /* =================== STUDIO =================== */
  const semesters = [1, 2, 3, 4, 5, 6, 7, 8];
  V.filteredArtworks = () => {
    const f = ui.studio;
    return D().artworks
      .filter((a) => f.sem === "all" || String(a.semester) === String(f.sem))
      .filter((a) => f.course === "all" || (a.course || "") === f.course)
      .filter((a) => f.dim === "all" || (a.dimension || "2D").toUpperCase() === f.dim)
      .sort((a, b) => (+a.semester || 0) - (+b.semester || 0) || (+a.year || 0) - (+b.year || 0));
  };
  const artCard = (a) => `
    <li>
      <button class="art-card" type="button" data-open-art="${esc(a.id)}" aria-label="${esc(`${a.title || "Untitled"}, ${a.medium || ""}, Semester ${a.semester || "?"}. Open details`)}">
        ${img(a.image, a.alt || a.title) || `<span style="display:grid;place-items:center;height:100%;width:260px;color:var(--muted)">No image</span>`}
        <span class="art-meta" aria-hidden="true">
          <strong>${esc(a.title || "Untitled")}</strong>
          <span>${esc([a.medium, a.size].filter(Boolean).join(" · "))}</span>
          <span>${esc(a.year || "")}${a.course ? " · " + esc(a.course) : ""}</span>
          <span class="tag">Sem ${esc(a.semester || "?")} · ${esc((a.dimension || "2D").toUpperCase())}</span>
          ${a.featured ? `<span class="tag tag-gold">Featured</span>` : ""}
        </span>
      </button>
      <p class="art-caption"><em>${esc(a.title || "Untitled")}</em><br>${esc([a.year, a.medium].filter(Boolean).join(", "))} · Sem ${esc(a.semester || "?")}</p>
    </li>`;
  const carousel = (id, title, items) => `
    <section class="carousel" aria-labelledby="${id}-h">
      <div class="carousel-head">
        <h2 id="${id}-h">${esc(title)} <small>${items.length} work${items.length === 1 ? "" : "s"}</small></h2>
        <div class="carousel-nav">
          <button class="btn btn-icon btn-sm" type="button" data-scroll="${id}" data-dir="-1" aria-label="Scroll ${esc(title)} left">${icon("left")}</button>
          <button class="btn btn-icon btn-sm" type="button" data-scroll="${id}" data-dir="1" aria-label="Scroll ${esc(title)} right">${icon("right")}</button>
        </div>
      </div>
      ${items.length ? `<ul class="carousel-track" id="${id}" tabindex="0" aria-label="${esc(title)} (scrollable)">${items.map(artCard).join("")}</ul>` : `<div class="empty">No ${esc(title.toLowerCase())} match these filters.</div>`}
    </section>`;

  V.studio = () => {
    const f = ui.studio;
    const courses = [...new Set(D().artworks.map((a) => a.course).filter(Boolean))].sort();
    if (f.course !== "all" && !courses.includes(f.course)) f.course = "all";
    const list = V.filteredArtworks();
    const two = list.filter((a) => (a.dimension || "2D").toUpperCase() === "2D");
    const three = list.filter((a) => (a.dimension || "").toUpperCase() === "3D");
    const chip = (group, val, label) => `<button class="chip" type="button" data-filter="${group}" data-value="${val}" aria-pressed="${String(f[group]) === String(val)}">${esc(label)}</button>`;
    return `
    ${head("Studio practice", "Studio Artwork", "Selected work from Semester 1 to 8. Hover or focus an artwork for details; click to view it larger.", addBtn("artwork", "Add artwork"))}
    ${K.showcase && K.showcase.active() && D().artworks.length ? `<section class="sc-spot-panel" aria-label="Spotlight">${K.showcase.spot(2)}</section>` : ""}
    <div class="filters" role="group" aria-label="Filter artworks">
      <div class="filter-row"><span class="filter-label" id="fl-sem">Semester</span>
        <div class="btn-row" role="group" aria-labelledby="fl-sem">${chip("sem", "all", "All")}${semesters.map((s) => chip("sem", s, "Sem " + s)).join("")}</div></div>
      <div class="filter-row"><span class="filter-label" id="fl-dim">Type</span>
        <div class="btn-row" role="group" aria-labelledby="fl-dim">${chip("dim", "all", "All")}${chip("dim", "2D", "2D")}${chip("dim", "3D", "3D")}</div></div>
      <div class="filter-row"><label class="filter-label" for="course-filter">Course</label>
        <select class="select" id="course-filter"><option value="all">All courses</option>${courses.map((c) => `<option value="${esc(c)}" ${c === f.course ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>
        <button class="btn btn-sm btn-ghost" type="button" data-filter-reset>Clear filters</button></div>
      <p class="result-count" role="status">Showing ${list.length} of ${D().artworks.length} artworks</p>
    </div>
    ${D().artworks.length === 0 ? empty(K.editor && K.editor.allowed ? "No artworks yet. Turn on Edit mode to add your first one." : "No artworks yet.", "artwork", "Add artwork") : ""}
    ${D().artworks.length && (f.dim === "all" || f.dim === "2D") ? carousel("track-2d", "2D Works", two) : ""}
    ${D().artworks.length && (f.dim === "all" || f.dim === "3D") ? carousel("track-3d", "3D Works", three) : ""}`;
  };

  V.artLightbox = (id) => {
    const a = D().artworks.find((x) => x.id === id);
    if (!a) return;
    const rows = [["Year", a.year], ["Semester", a.semester && "Semester " + a.semester], ["Course", a.course], ["Type", (a.dimension || "").toUpperCase()], ["Medium", a.medium], ["Size", a.size]].filter((r) => r[1]);
    const dlg = K.openModal({
      title: a.title || "Untitled",
      wide: true,
      body: `<div class="lightbox">
        ${img(a.image, a.alt || a.title) || `<div class="empty">No image</div>`}
        <div>
          ${a.featured ? `<span class="tag tag-gold">Featured</span>` : ""}
          <dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
          ${a.description ? `<p class="prose">${esc(a.description)}</p>` : ""}
          <div class="btn-row">${editBtn("artwork", a.id, "Edit artwork")}</div>
        </div></div>`,
    });
    dlg.querySelector("[data-edit]")?.addEventListener("click", () => K.editor.open("artwork", a.id));
  };

  /* =================== TEACHING =================== */
  const tabs = [
    ["plans", "RPH Lesson Plans", "lessonPlans"],
    ["aids", "ABM / BBM Teaching Aids", "teachingAids"],
    ["videos", "Microteaching Videos", "videos"],
    ["evidence", "Practicum Evidence", "evidence"],
  ];
  const shield = () => `
    <aside class="shield" aria-labelledby="shield-h">
      ${icon("shield", "shield-icon")}
      <div>
        <h2 id="shield-h">Privacy &amp; Ethics Shield</h2>
        <p><strong>Read before you upload anything from a school.</strong> Pupils are minors. Their privacy comes before your portfolio.</p>
        <ul>
          <li><strong>No faces, no names.</strong> Photograph pupils' work or hands only. Crop or blur name tags, uniforms with names, and anything that identifies a pupil.</li>
          <li><strong>Ask first.</strong> Get permission from your <em>guru pembimbing</em> (mentor teacher) and the school before taking or sharing any photo or video. Follow your school's and UiTM's practicum rules.</li>
          <li><strong>No school documents.</strong> Do not upload class lists, marks, reports, timetables, letters or anything with the school logo or address.</li>
          <li><strong>Strip location data.</strong> Phone photos can carry GPS details. Re-save or screenshot photos before uploading.</li>
          <li><strong>Keep videos private.</strong> Microteaching videos should be <em>Unlisted</em> (YouTube) or link-only (Google Drive), never public.</li>
          <li><strong>Know the law.</strong> Malaysia's Personal Data Protection Act 2010 (PDPA) covers personal data. If in doubt, leave it out.</li>
        </ul>
      </div>
    </aside>`;

  V.teaching = () => {
    const t = D().teaching;
    const cur = ui.teachingTab;
    const panel = {
      plans: () => t.lessonPlans.length ? `<div class="grid grid-2">${t.lessonPlans.map((r) => `
        <article class="card lp-card">
          <p class="meta-line"><span class="tag">${esc(r.context || "RPH")}</span>${r.form ? `<span>${esc(r.form)}</span>` : ""}${r.date ? `<span>${esc(fmtDate(r.date))}</span>` : ""}${r.duration ? `<span>${esc(r.duration)}</span>` : ""}</p>
          <h3>${esc(r.title)}</h3>
          ${r.topic ? `<p class="muted" style="margin:0 0 .5em">${esc([r.subject, r.topic].filter(Boolean).join(" · "))}</p>` : ""}
          ${r.summary ? `<p>${esc(r.summary)}</p>` : ""}
          <div class="card-actions">
            ${safeUrl(r.file) ? `<a class="btn btn-sm" href="${esc(safeUrl(r.file))}" target="_blank" rel="noopener">${icon("file")}Open RPH<span class="sr-only"> for ${esc(r.title)} (opens in new tab)</span></a>` : `<span class="muted" style="font-size:.85rem">No file linked yet</span>`}
            ${editBtn("lessonPlan", r.id)}
          </div>
        </article>`).join("")}</div>` : empty("No lesson plans yet.", "lessonPlan", "Add RPH"),
      aids: () => t.teachingAids.length ? `<div class="grid grid-3">${t.teachingAids.map((a) => `
        <article class="card">
          ${img(a.image, a.alt || a.title, "thumb")}
          <p class="meta-line"><span class="tag">${esc(a.type || "ABM")}</span></p>
          <h3>${esc(a.title)}</h3>
          ${a.description ? `<p>${esc(a.description)}</p>` : ""}
          ${a.usedIn ? `<p class="muted" style="font-size:.85rem;margin:0">Used in: ${esc(a.usedIn)}</p>` : ""}
          <div class="card-actions">${editBtn("teachingAid", a.id)}</div>
        </article>`).join("")}</div>` : empty("No teaching aids yet.", "teachingAid", "Add teaching aid"),
      videos: () => t.videos.length ? `<div class="grid grid-2">${t.videos.map((v) => {
          const info = K.videoInfo(v.url);
          let frame;
          if (!info) frame = `<div class="video-empty">No video link yet${K.editing ? ". Click Edit to paste one" : ""}.</div>`;
          else if (info.embed) frame = `<button class="video-facade" type="button" data-play="${esc(v.id)}" aria-label="Play video: ${esc(v.title)} (${esc(info.kind)})">${info.thumb ? `<img src="${esc(info.thumb)}" alt="" loading="lazy">` : ""}<span class="play">${icon("play")} Play · ${esc(info.kind)}</span></button>`;
          else frame = `<div class="video-empty"><a class="btn btn-sm" href="${esc(info.link)}" target="_blank" rel="noopener">${icon("link")}Open video link</a></div>`;
          return `<article class="card">
            <div class="video-frame" id="vf-${esc(v.id)}">${frame}</div>
            <p class="meta-line">${v.date ? `<span>${esc(fmtDate(v.date))}</span>` : ""}${v.duration ? `<span>${esc(v.duration)}</span>` : ""}</p>
            <h3>${esc(v.title)}</h3>
            ${v.notes ? `<p>${esc(v.notes)}</p>` : ""}
            <div class="card-actions">${editBtn("video", v.id)}</div>
          </article>`;
        }).join("")}</div>` : empty("No microteaching videos yet.", "video", "Add video"),
      evidence: () => shield() + (t.evidence.length ? `<div class="grid grid-3">${t.evidence.map((e) => `
        <article class="card">
          ${img(e.image, e.alt || e.title, "thumb")}
          <p class="meta-line">${e.type ? `<span class="tag">${esc(e.type)}</span>` : ""}${e.date ? `<span>${esc(fmtDate(e.date))}</span>` : ""}</p>
          <h3>${esc(e.title)}</h3>
          ${e.description ? `<p>${esc(e.description)}</p>` : ""}
          ${e.anonymised ? `<span class="anon-ok">${icon("check")} Anonymised &amp; permission checked</span>` : `<span class="anon-warn">⚠ Not yet confirmed as anonymised. Check before sharing.</span>`}
          <div class="card-actions">${editBtn("evidence", e.id)}</div>
        </article>`).join("")}</div>` : empty("No practicum evidence yet.", "evidence", "Add evidence")),
    };
    const addKinds = { plans: ["lessonPlan", "Add RPH"], aids: ["teachingAid", "Add teaching aid"], videos: ["video", "Add video"], evidence: ["evidence", "Add evidence"] };
    return `
    ${head("Teaching practice", "Teaching Practice", "Lesson plans, teaching aids, microteaching and practicum evidence, from microteaching to Latihan Mengajar.", addBtn(addKinds[cur][0], addKinds[cur][1]))}
    <div class="tabs" role="tablist" aria-label="Teaching practice sections">
      ${tabs.map(([k, label, key]) => `<button class="tab" role="tab" type="button" id="tab-${k}" aria-controls="panel-${k}" aria-selected="${k === cur}" tabindex="${k === cur ? 0 : -1}" data-tab="${k}">${esc(label)}<span class="count">${t[key].length}</span></button>`).join("")}
    </div>
    <div role="tabpanel" id="panel-${cur}" aria-labelledby="tab-${cur}" tabindex="0">${panel[cur]()}</div>`;
  };

  /* =================== REFLECTIONS =================== */
  const reflectionBlock = (r, isExample) => `
    <details class="reflection" ${isExample ? "" : ""} data-ref="${esc(r.id)}">
      <summary>
        <h3>${esc(r.title || "Untitled reflection")}</h3>
        <span class="meta-line">
          ${isExample ? `<span class="tag example-badge">Worked example</span>` : ""}
          ${r.date ? `<span>${esc(isExample ? r.date : fmtDate(r.date))}</span>` : ""}
          ${r.link ? `<span>${esc(r.link)}</span>` : ""}
          <span class="stage-dots" aria-hidden="true">${K.guide.kolb.map((s) => `<i class="${s.cls}"></i>`).join("")}</span>
        </span>
        ${icon("down", "chev")}
      </summary>
      <div class="stages">
        ${K.guide.kolb.map((s, i) => `<section class="stage ${s.cls}" aria-label="Stage ${i + 1}: ${esc(s.name)}">
          <h4>${i + 1}. ${esc(s.name)} <small>${esc(s.bm)} · ${esc(s.q)}</small></h4>
          <p>${esc(r[s.key] || "(not written yet)")}</p>
        </section>`).join("")}
      </div>
      ${isExample ? "" : `<div class="card-actions">${editBtn("reflection", r.id)}</div>`}
    </details>`;

  V.reflections = () => `
    ${head("Reflective practice", "Reflections", "Each reflection follows Kolb's (1984) Experiential Learning Cycle. Open a reflection to read all four colour-coded stages.", addBtn("reflection", "Add reflection"))}
    <ul class="kolb-legend" aria-label="Kolb's four stages">
      ${K.guide.kolb.map((s, i) => `<li class="${s.cls}"><b>${i + 1}. ${esc(s.name)}</b>${esc(s.q)} ${esc(s.prompt)}</li>`).join("")}
    </ul>
    <section aria-labelledby="my-ref-h">
      <div class="section-head"><h2 id="my-ref-h">My reflections</h2><span class="muted">${D().reflections.length} entr${D().reflections.length === 1 ? "y" : "ies"}</span></div>
      ${D().reflections.length ? D().reflections.slice().sort((a, b) => String(b.date || "").localeCompare(String(a.date || ""))).map((r) => reflectionBlock(r, false)).join("") : empty("No reflections yet.", "reflection", "Add reflection")}
    </section>
    <section class="section" aria-labelledby="ex-h">
      <div class="section-head"><div><p class="eyebrow">Learn by example</p><h2 id="ex-h">Two worked ED242 examples</h2></div></div>
      <p class="muted prose">Use these as models for depth and structure: one from teaching practice, one from the studio.</p>
      ${K.guide.workedExamples.map((r) => reflectionBlock(r, true)).join("")}
    </section>`;

  /* =================== ACHIEVEMENTS & CV =================== */
  V.cvSheet = () => {
    const p = D().profile, cv = D().cv;
    const ach = D().achievements.filter((a) => a.showOnCV !== false).sort((a, b) => (+b.year || 0) - (+a.year || 0));
    const block = (title, inner) => (inner ? `<section class="cv-block"><h3>${esc(title)}</h3>${inner}</section>` : "");
    const rows = (arr, fn) => (arr && arr.length ? arr.map(fn).join("") : "");
    const works = D().artworks.filter((a) => a.featured).slice(0, 5);
    return `
    <article class="cv-sheet" aria-label="Printable CV">
      <header class="cv-header">
        <div><h2>${esc(p.name || "Your Name")}</h2><p class="role">${esc(p.title || "")}</p></div>
        <div class="cv-contact">
          ${p.email ? `<div>${esc(p.email)}</div>` : ""}
          ${p.location ? `<div>${esc(p.location)}</div>` : ""}
          <div>${esc(location.href.split("#")[0].replace(/\?.*$/, "").replace(/^https?:\/\//, "").replace(/index\.html$/, ""))}</div>
        </div>
      </header>
      ${block("Profile", p.teachingPhilosophy ? `<p style="margin:0">${esc(p.teachingPhilosophy.split("\n")[0])}</p>` : "")}
      ${block("Education", rows(cv.education, (e) => `<div class="cv-row"><span class="when">${esc(e.years)}</span><span><strong>${esc(e.qualification)}</strong><br>${esc(e.institution)}</span></div>`))}
      ${block("Teaching experience", rows(cv.experience, (e) => `<div class="cv-row"><span class="when">${esc(e.years)}</span><span><strong>${esc(e.role)}</strong>${e.place ? `, ${esc(e.place)}` : ""}${e.details ? `<br>${esc(e.details)}` : ""}</span></div>`))}
      ${block("Achievements & exhibitions", rows(ach, (a) => `<div class="cv-row"><span class="when">${esc(a.year)}</span><span><strong>${esc(a.title)}</strong>${a.organiser ? `, ${esc(a.organiser)}` : ""}</span></div>`))}
      ${block("Selected works", works.length ? `<ul class="cv-list">${works.map((w) => `<li><em>${esc(w.title)}</em> (${esc(w.year || "")}), ${esc(w.medium || "")}</li>`).join("")}</ul>` : "")}
      ${block("Skills", cv.skills && cv.skills.length ? `<ul class="cv-list">${cv.skills.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : "")}
      ${block("Languages", cv.languages && cv.languages.length ? `<p style="margin:0">${cv.languages.map(esc).join(" · ")}</p>` : "")}
      ${block("Referees", cv.referees ? `<p style="margin:0">${esc(cv.referees)}</p>` : "")}
    </article>`;
  };

  V.achievements = () => {
    const list = D().achievements.slice().sort((a, b) => (+b.year || 0) - (+a.year || 0));
    return `
    ${head("Milestones", "Achievements & CV", "Exhibitions, awards, workshops and service, plus a one-page CV you can print or save as PDF.", `<a class="btn btn-primary" href="#/achievements/cv">Jump to CV</a>${addBtn("achievement", "Add achievement")}`)}
    <section aria-labelledby="ach-h">
      <h2 id="ach-h" class="sr-only">Achievements timeline</h2>
      ${list.length ? `<ol class="timeline">${list.map((a) => `<li>
        <span class="year">${esc(a.year)}</span>
        <h3>${esc(a.title)}</h3>
        <p class="meta-line">${a.category ? `<span class="tag">${esc(a.category)}</span>` : ""}${a.organiser ? `<span>${esc(a.organiser)}</span>` : ""}</p>
        ${a.description ? `<p style="margin:0">${esc(a.description)}</p>` : ""}
        <div class="card-actions">${editBtn("achievement", a.id)}</div>
      </li>`).join("")}</ol>` : empty("No achievements yet.", "achievement", "Add achievement")}
    </section>
    <section class="section cv-wrap" id="cv" aria-labelledby="cv-h">
      <div class="section-head">
        <div><p class="eyebrow">Printable</p><h2 id="cv-h">Short CV</h2></div>
        <div class="btn-row">
          <button class="btn edit-only" type="button" data-edit="cv" data-id="cv">${icon("edit")}Edit CV details</button>
          <button class="btn btn-primary" type="button" data-print>${icon("print")}Print / Save as PDF</button>
        </div>
      </div>
      <p class="muted no-print" style="font-size:.88rem">Tip: in the print window choose <strong>A4</strong>, turn off "Headers and footers", and pick <strong>Save as PDF</strong> as the destination.</p>
      ${V.cvSheet()}
    </section>`;
  };

  /* =================== GUIDE =================== */
  const fileTool = () => {
    const courses = [...new Set(D().artworks.map((a) => a.course).filter(Boolean))];
    return `
    <div class="tool" id="fn-tool">
      <h3>${icon("file")} File Name Generator</h3>
      <div class="form-grid">
        <label class="field"><span>Semester</span><select id="fn-sem">${semesters.map((s) => `<option value="${s}" ${s === +(D().profile.currentSemester || 1) ? "selected" : ""}>Semester ${s}</option>`).join("")}</select></label>
        <label class="field"><span>Course code</span><input class="input" id="fn-course" value="ADE612" list="fn-courses" autocomplete="off" placeholder="e.g. ADE612"><datalist id="fn-courses">${courses.map((c) => `<option value="${esc(c)}">`).join("")}</datalist></label>
        <label class="field"><span>Type</span><select id="fn-type">${K.guide.fileTypes.map((t) => `<option value="${t.code}">${t.code}: ${esc(t.label)}</option>`).join("")}</select></label>
        <label class="field"><span>Short title</span><input class="input" id="fn-title" value="Batik Wave Study" placeholder="2–4 words"></label>
        <label class="field"><span>Date</span><input class="input" type="date" id="fn-date"></label>
        <label class="field"><span>Version</span><input class="input" type="number" id="fn-ver" min="1" max="99" value="1"></label>
        <label class="field"><span>File type</span><select id="fn-ext">${["jpg", "png", "pdf", "mp4", "docx", "pptx", "psd", "ai"].map((e) => `<option>${e}</option>`).join("")}</select></label>
      </div>
      <div class="fn-output">
        <output id="fn-out" for="fn-sem fn-course fn-type fn-title fn-date fn-ver fn-ext" aria-live="polite"></output>
        <button class="btn btn-primary" type="button" id="fn-copy">${icon("copy")}Copy</button>
      </div>
    </div>`;
  };
  const checklistTool = () => {
    const checks = K.store.getChecks();
    const total = K.guide.checklist.reduce((n, s) => n + s.items.length, 0);
    const done = K.guide.checklist.reduce((n, s) => n + s.items.filter((i) => checks[i.id]).length, 0);
    if (ui.checklistSem == null) ui.checklistSem = Math.min(8, Math.max(1, +D().profile.currentSemester || 1));
    const cur = K.guide.checklist.find((s) => s.sem === ui.checklistSem) || K.guide.checklist[0];
    return `
    <div class="tool" id="checklist-tool">
      <h3>${icon("check")} Semester 1–8 Checklist</h3>
      <p class="muted" style="margin-bottom:8px"><span id="cl-total">${done} of ${total}</span> tasks complete across the programme. Progress is saved in this browser.</p>
      <div class="progress" role="progressbar" aria-label="Overall checklist progress" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}" style="margin-bottom:20px"><span style="width:${total ? (done / total) * 100 : 0}%"></span></div>
      <div class="sem-grid" role="group" aria-label="Choose semester">
        ${K.guide.checklist.map((s) => {
          const d = s.items.filter((i) => checks[i.id]).length;
          return `<button class="sem-btn" type="button" data-sem="${s.sem}" aria-pressed="${s.sem === cur.sem}">
            <b>Sem ${s.sem}${d === s.items.length ? " ✓" : ""}</b><small>${esc(s.focus)} · ${d}/${s.items.length}</small>
            <span class="progress" aria-hidden="true"><span style="width:${(d / s.items.length) * 100}%"></span></span></button>`;
        }).join("")}
      </div>
      <h4>Semester ${cur.sem}: ${esc(cur.focus)}</h4>
      <ul class="checklist">${cur.items.map((i) => `<li><label><input type="checkbox" data-check="${esc(i.id)}" ${checks[i.id] ? "checked" : ""}><span>${esc(i.text)}</span></label></li>`).join("")}</ul>
    </div>`;
  };
  V.checklistTool = checklistTool;

  V.guide = () => `
    ${head("ED242 e-Portfolio Kit", "User Guide", "Seven short units that take you from an empty template to a finished, published portfolio. Includes a file name generator and a semester-by-semester checklist.")}
    <div class="guide-layout">
      <nav class="guide-toc" aria-label="Guide units"><ol>${K.guide.units.map((u) => `<li><a href="#/guide/unit-${u.n}"><span>Unit ${u.n}</span>${esc(u.title)}</a></li>`).join("")}</ol></nav>
      <div>${K.guide.units.map((u) => `<section class="unit" id="unit-${u.n}" aria-labelledby="unit-${u.n}-h">
          <p class="eyebrow">Unit ${u.n}</p><h2 id="unit-${u.n}-h">${esc(u.title)}</h2>
          ${u.body.replace("{{FILENAME_TOOL}}", fileTool()).replace("{{CHECKLIST_TOOL}}", checklistTool())}
        </section>`).join("")}</div>
    </div>`;
})();
