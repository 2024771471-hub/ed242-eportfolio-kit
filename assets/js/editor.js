/* ED242 e-Portfolio Kit: in-browser editor (no need to edit)
 * Forms for every content type, plus Export / Import / Discard.
 */
(function () {
  "use strict";
  const K = window.ED242;
  const { esc, icon, safeUrl } = K;
  const E = (K.editor = {});
  const D = () => K.store.data;
  const SEMS = [1, 2, 3, 4, 5, 6, 7, 8].map((s) => [String(s), "Semester " + s]);

  /* ---------- Form schemas ----------
     type: text | textarea | number | date | select | image | checkbox | url | lines | rows */
  const SCHEMA = {
    settings: { title: "Site settings", single: true, fields: [
      { k: "theme", label: "Theme", type: "select", options: [["minimal", "Minimal: calm gallery look (fastest)"], ["showcase", "Showcase: ink transitions, full-screen sections, spotlight, parallax"]] },
      { k: "siteTitle", label: "Browser tab title", type: "text", help: "Shown in the browser tab, e.g. Your Name · ED242 e-Portfolio" },
      { k: "showEditButton", label: "Show the Edit button to visitors (turn off before sharing; you can still use ?edit)", type: "checkbox" },
    ]},
    profile: { title: "Edit profile", single: true, fields: [
      { k: "name", label: "Full name", type: "text", required: true },
      { k: "title", label: "Title / role", type: "text", help: "e.g. Art & Design Education Trainee Teacher" },
      { k: "tagline", label: "Tagline", type: "text", help: "One sentence that sums up your practice." },
      { k: "photo", label: "Profile photo", type: "image" },
      { k: "photoAlt", label: "Photo description (alt text)", type: "text" },
      { k: "programme", label: "Programme", type: "text" },
      { k: "institution", label: "Faculty / campus", type: "text" },
      { k: "currentSemester", label: "Current semester", type: "select", options: SEMS },
      { k: "location", label: "Location", type: "text" },
      { k: "email", label: "Email", type: "text" },
      { k: "website", label: "Website (optional)", type: "url" },
      { k: "instagram", label: "Instagram handle or link (optional)", type: "text" },
      { k: "linkedin", label: "LinkedIn link (optional)", type: "url" },
      { k: "bio", label: "About me", type: "textarea", rows: 6, help: "80–120 words. Press Enter twice for a new paragraph." },
      { k: "artistPhilosophy", label: "Artist philosophy", type: "textarea", rows: 5 },
      { k: "teachingPhilosophy", label: "Teaching philosophy", type: "textarea", rows: 5 },
    ]},
    artwork: { title: "Artwork", path: "artworks", prefix: "art", fields: [
      { k: "title", label: "Title", type: "text", required: true },
      { k: "image", label: "Image", type: "image", required: true },
      { k: "alt", label: "Image description (alt text)", type: "text", help: "Describe what a visitor sees, for screen-reader users." },
      { k: "semester", label: "Semester", type: "select", options: SEMS, num: true },
      { k: "year", label: "Year", type: "number" },
      { k: "course", label: "Course", type: "text", list: () => [...new Set(D().artworks.map((a) => a.course).filter(Boolean))], help: "Course code or name. Becomes a filter option." },
      { k: "dimension", label: "Type", type: "select", options: [["2D", "2D (flat work)"], ["3D", "3D (sculpture, ceramics, installation)"]] },
      { k: "medium", label: "Medium", type: "text", help: "e.g. Acrylic on canvas" },
      { k: "size", label: "Size", type: "text", help: "e.g. 60 × 45 cm" },
      { k: "description", label: "Short description", type: "textarea", rows: 3 },
      { k: "featured", label: "Featured work (also appears on your CV)", type: "checkbox" },
    ]},
    lessonPlan: { title: "Lesson plan (RPH)", path: "teaching.lessonPlans", prefix: "rph", fields: [
      { k: "title", label: "Lesson title", type: "text", required: true },
      { k: "context", label: "Context", type: "select", options: [["Microteaching", "Microteaching"], ["Practicum", "Practicum"], ["Coursework", "Coursework"]] },
      { k: "form", label: "Form / level", type: "text", help: "e.g. Form 2" },
      { k: "subject", label: "Subject", type: "text" },
      { k: "topic", label: "Topic", type: "text" },
      { k: "date", label: "Date", type: "date" },
      { k: "duration", label: "Duration", type: "text", help: "e.g. 60 minutes" },
      { k: "file", label: "Link to RPH (PDF)", type: "url", help: "Google Drive / OneDrive link set to 'Anyone with the link can view', or a path like files/RPH-01.pdf" },
      { k: "summary", label: "Summary", type: "textarea", rows: 3 },
    ]},
    teachingAid: { title: "Teaching aid (ABM/BBM)", path: "teaching.teachingAids", prefix: "abm", fields: [
      { k: "title", label: "Name", type: "text", required: true },
      { k: "type", label: "Type", type: "select", options: [["ABM", "ABM: Alat Bantu Mengajar"], ["BBM", "BBM: Bahan Bantu Mengajar"]] },
      { k: "image", label: "Photo", type: "image" },
      { k: "alt", label: "Photo description (alt text)", type: "text" },
      { k: "description", label: "How it works", type: "textarea", rows: 3 },
      { k: "usedIn", label: "Used in (lesson)", type: "text" },
    ]},
    video: { title: "Microteaching video", path: "teaching.videos", prefix: "vid", fields: [
      { k: "title", label: "Title", type: "text", required: true },
      { k: "url", label: "Video link", type: "url", help: "YouTube (set to Unlisted), Google Drive (link-only) or Vimeo. It is converted to a player automatically." },
      { k: "date", label: "Date", type: "date" },
      { k: "duration", label: "Duration", type: "text" },
      { k: "notes", label: "Focus / notes", type: "textarea", rows: 3 },
    ]},
    evidence: { title: "Practicum evidence", path: "teaching.evidence", prefix: "evd", fields: [
      { k: "title", label: "Title", type: "text", required: true },
      { k: "type", label: "Type", type: "select", options: [["Pupil work sample", "Pupil work sample"], ["Classroom display", "Classroom display"], ["My teaching material", "My teaching material"], ["Other", "Other"]] },
      { k: "date", label: "Date", type: "date" },
      { k: "image", label: "Photo", type: "image", help: "No faces, names, school logos or documents." },
      { k: "alt", label: "Photo description (alt text)", type: "text" },
      { k: "description", label: "Description", type: "textarea", rows: 3 },
      { k: "anonymised", label: "I confirm: no pupil faces, names or school documents are visible, and my guru pembimbing gave permission.", type: "checkbox", required: true },
    ]},
    reflection: { title: "Reflection (Kolb's cycle)", path: "reflections", prefix: "ref", fields: [
      { k: "title", label: "Title", type: "text", required: true },
      { k: "date", label: "Date", type: "date" },
      { k: "link", label: "Linked artwork or lesson", type: "text" },
      { k: "experience", label: "1. Concrete Experience: What happened?", type: "textarea", rows: 4, kolb: "k-ce" },
      { k: "observation", label: "2. Reflective Observation: What did I notice?", type: "textarea", rows: 4, kolb: "k-ro" },
      { k: "conceptualisation", label: "3. Abstract Conceptualisation: What does it mean?", type: "textarea", rows: 4, kolb: "k-ac" },
      { k: "experimentation", label: "4. Active Experimentation: What will I do next?", type: "textarea", rows: 4, kolb: "k-ae" },
    ]},
    achievement: { title: "Achievement", path: "achievements", prefix: "ach", fields: [
      { k: "title", label: "Title", type: "text", required: true },
      { k: "year", label: "Year", type: "number" },
      { k: "category", label: "Category", type: "text", list: () => ["Exhibition", "Award", "Workshop", "Leadership", "Certificate", "Community", "Competition"] },
      { k: "organiser", label: "Organiser / venue", type: "text" },
      { k: "description", label: "Description", type: "textarea", rows: 3 },
      { k: "showOnCV", label: "Show on printable CV", type: "checkbox" },
    ]},
    cv: { title: "Edit CV details", single: true, fields: [
      { k: "education", label: "Education", type: "rows", cols: ["years", "qualification", "institution"], help: "One per line: Years | Qualification | Institution" },
      { k: "experience", label: "Teaching experience", type: "rows", cols: ["years", "role", "place", "details"], help: "One per line: Years | Role | Place | Details" },
      { k: "skills", label: "Skills", type: "lines", help: "One skill per line." },
      { k: "languages", label: "Languages", type: "lines", help: "One per line." },
      { k: "referees", label: "Referees", type: "text" },
    ]},
  };
  const NEW_DEFAULTS = {
    artwork: () => ({ semester: +D().profile.currentSemester || 1, year: new Date().getFullYear(), dimension: "2D", featured: false }),
    achievement: () => ({ year: new Date().getFullYear(), showOnCV: true }),
    reflection: () => ({ date: new Date().toISOString().slice(0, 10) }),
    lessonPlan: () => ({ context: "Microteaching", subject: "Pendidikan Seni Visual" }),
    teachingAid: () => ({ type: "ABM" }),
    evidence: () => ({ anonymised: false, type: "Pupil work sample" }),
  };

  /* ---------- Field rendering ---------- */
  const fieldHtml = (f, v) => {
    const id = "f-" + f.k;
    const req = f.required ? " required" : "";
    const help = f.help ? `<small id="${id}-help">${esc(f.help)}</small>` : "";
    const desc = f.help ? ` aria-describedby="${id}-help"` : "";
    const label = `<span>${esc(f.label)}${f.required && f.type !== "checkbox" ? ' <span aria-hidden="true" style="color:var(--danger)">*</span>' : ""}</span>`;
    switch (f.type) {
      case "textarea":
        return `<label class="field ${f.kolb || ""}" ${f.kolb ? 'style="border-left:4px solid var(--k);padding-left:12px"' : ""}>${label}<textarea class="textarea" id="${id}" name="${f.k}" rows="${f.rows || 4}"${req}${desc}>${esc(v)}</textarea>${help}</label>`;
      case "select":
        return `<label class="field">${label}<select id="${id}" name="${f.k}"${desc}>${f.options.map(([val, l]) => `<option value="${esc(val)}" ${String(v) === String(val) ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>${help}</label>`;
      case "checkbox":
        return `<label class="check"><input type="checkbox" id="${id}" name="${f.k}" ${v ? "checked" : ""}${req}><span>${esc(f.label)}</span></label>`;
      case "image": {
        const src = safeUrl(v, { image: true });
        const isData = /^data:/.test(v || "");
        return `<fieldset class="field" style="border:0;padding:0;margin:0"><legend>${esc(f.label)}${f.required ? ' <span aria-hidden="true" style="color:var(--danger)">*</span>' : ""}</legend>
          <input type="hidden" name="${f.k}" value="${esc(v || "")}" data-image-value>
          <div class="img-preview">
            <img alt="" data-image-preview ${src ? `src="${esc(src)}"` : 'hidden'}>
            <div class="btn-row">
              <label class="btn btn-sm">${icon("upload")}Upload photo<input type="file" accept="image/*" data-image-file class="sr-only"></label>
              <button class="btn btn-sm btn-ghost" type="button" data-image-clear>Remove</button>
            </div>
          </div>
          <label class="field" style="margin-top:8px"><small>…or type an image path / link</small>
            <input class="input" type="text" data-image-path placeholder="${isData ? "(uploaded photo stored in content.json)" : "images/artworks/S3_ADE111_ART_Title_v01.jpg"}" value="${isData ? "" : esc(v || "")}"></label>
          ${help}</fieldset>`;
      }
      case "lines":
        return `<label class="field">${label}<textarea class="textarea" id="${id}" name="${f.k}" rows="5"${desc}>${esc((v || []).join("\n"))}</textarea>${help}</label>`;
      case "rows":
        return `<label class="field">${label}<textarea class="textarea" id="${id}" name="${f.k}" rows="4"${desc} style="font-family:ui-monospace,Consolas,monospace;font-size:.85rem">${esc((v || []).map((r) => f.cols.map((c) => r[c] || "").join(" | ")).join("\n"))}</textarea>${help}</label>`;
      default: {
        const t = f.type === "number" ? "number" : f.type === "date" ? "date" : f.type === "url" ? "url" : "text";
        const list = f.list ? f.list() : null;
        return `<label class="field">${label}<input class="input" type="${t === "url" ? "text" : t}" ${t === "url" ? 'inputmode="url"' : ""} id="${id}" name="${f.k}" value="${esc(v == null ? "" : v)}"${req}${desc}${list ? ` list="${id}-list"` : ""} autocomplete="off">${list ? `<datalist id="${id}-list">${list.map((o) => `<option value="${esc(o)}">`).join("")}</datalist>` : ""}${help}</label>`;
      }
    }
  };

  const collect = (form, schema, base) => {
    const out = Object.assign({}, base);
    schema.fields.forEach((f) => {
      const el = form.elements[f.k];
      if (!el) return;
      if (f.type === "checkbox") out[f.k] = el.checked;
      else if (f.type === "number" || f.num) out[f.k] = el.value === "" ? "" : Number(el.value);
      else if (f.type === "lines") out[f.k] = el.value.split("\n").map((s) => s.trim()).filter(Boolean);
      else if (f.type === "rows") out[f.k] = el.value.split("\n").map((s) => s.trim()).filter(Boolean).map((line) => {
        const parts = line.split("|").map((s) => s.trim());
        return Object.fromEntries(f.cols.map((c, i) => [c, i === f.cols.length - 1 ? parts.slice(i).join(" | ") : parts[i] || ""]));
      });
      else out[f.k] = el.value.trim();
    });
    return out;
  };

  /* ---------- Open a form ---------- */
  E.open = (kind, id) => {
    const schema = SCHEMA[kind];
    if (!schema) return;
    let value, isNew = false;
    if (kind === "profile") value = D().profile;
    else if (kind === "settings") value = D().settings;
    else if (kind === "cv") value = D().cv;
    else {
      value = K.store.list(schema.path).find((x) => x.id === id);
      if (!value) { isNew = true; value = Object.assign({ id: K.uid(schema.prefix) }, (NEW_DEFAULTS[kind] || (() => ({})))()); }
    }
    const title = schema.single ? schema.title : (isNew ? "Add " : "Edit ") + schema.title.toLowerCase();
    const dlg = K.openModal({
      title,
      body: `<form id="edit-form" novalidate class="grid" style="gap:16px">${schema.fields.map((f) => fieldHtml(f, value[f.k])).join("")}
        <p class="muted" style="font-size:.82rem;margin:0">${K.store.remote ? "Saves to your online portfolio as soon as you click Save." : "Saved in this browser. Click <strong>Export content.json</strong> in the editor bar to keep it permanently."}</p></form>`,
      foot: `${!schema.single && !isNew ? `<button class="btn btn-danger" type="button" data-delete>${icon("trash")}Delete</button>` : ""}
        <div class="right"><button class="btn" type="button" data-close-btn>Cancel</button><button class="btn btn-primary" type="submit" form="edit-form">Save</button></div>`,
    });
    const form = dlg.querySelector("#edit-form");
    dlg.querySelector("[data-close-btn]").addEventListener("click", K.closeModal);
    wireImageFields(form);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      // Validation with friendly messages
      for (const f of schema.fields.filter((x) => x.required)) {
        const el = form.elements[f.k];
        const ok = f.type === "checkbox" ? el.checked : String(el.value || "").trim() !== "";
        if (!ok) {
          K.toast(f.type === "checkbox" ? "Please confirm the privacy check before saving." : `Please fill in "${f.label}".`, "error");
          const focusEl = f.type === "image" ? form.querySelector("[data-image-path]") : el;
          focusEl.focus();
          return;
        }
      }
      const item = collect(form, schema, value);
      let ok;
      if (kind === "profile") { D().profile = item; ok = K.store.save(); }
      else if (kind === "settings") { D().settings = item; ok = K.store.save(); }
      else if (kind === "cv") { D().cv = item; ok = K.store.save(); }
      else ok = K.store.upsert(schema.path, item);
      if (ok) { K.closeModal(); K.toast(isNew ? (K.store.remote ? "Added to your portfolio." : "Added. Remember to export when you're done.") : "Saved.", "ok"); }
    });

    dlg.querySelector("[data-delete]")?.addEventListener("click", async () => {
      const yes = await K.confirm("Delete this item?", K.store.remote
        ? `"${value.title || "This item"}" will be removed from your portfolio. This can't be undone (unless you have a downloaded backup).`
        : `"${value.title || "This item"}" will be removed from your portfolio in this browser. You can undo by clicking "Discard browser edits" if you haven't exported yet.`, "Delete");
      if (yes) { K.store.remove(schema.path, value.id); K.toast("Deleted.", "ok"); }
    });
  };

  function wireImageFields(form) {
    form.querySelectorAll("fieldset").forEach((fs) => {
      const hidden = fs.querySelector("[data-image-value]");
      if (!hidden) return;
      const prev = fs.querySelector("[data-image-preview]");
      const path = fs.querySelector("[data-image-path]");
      const show = (v) => { const s = safeUrl(v, { image: true }); if (s) { prev.src = s; prev.hidden = false; } else { prev.removeAttribute("src"); prev.hidden = true; } };
      fs.querySelector("[data-image-file]").addEventListener("change", async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
          const data = await K.compressImage(file);
          if (K.store.remote) {
            // Platform: send the photo to the server's photo storage, keep only its address
            if (/^data:image\/svg/i.test(data)) throw new Error("SVG files can't be uploaded here. Please use JPG, PNG or WEBP.");
            const submit = fs.closest("form") && fs.closest(".modal-dialog").querySelector('button[form="edit-form"]');
            if (submit) submit.disabled = true;
            K.toast("Uploading photo…");
            try {
              const url = await K.platformUpload(data);
              hidden.value = url; path.value = url;
              show(url);
              K.toast("Photo uploaded.", "ok");
            } finally { if (submit) submit.disabled = false; }
            return;
          }
          hidden.value = data; path.value = ""; path.placeholder = "(uploaded photo stored in content.json)";
          show(data);
          K.toast(`Photo ready (${Math.round((data.length * 0.75) / 1024)} KB).`);
        } catch (err) { K.toast(err.message, "error"); }
      });
      path.addEventListener("input", () => { hidden.value = path.value.trim(); show(hidden.value); });
      fs.querySelector("[data-image-clear]").addEventListener("click", () => { hidden.value = ""; path.value = ""; show(""); });
    });
  }

  /* ---------- Edit mode & editor bar ---------- */
  K.editing = false;
  E.setEditing = (on) => {
    if (on && !E.allowed) return;            // visitors and lecturers can't switch Edit mode on
    K.editing = on;
    document.body.classList.toggle("editing", on);
    const t = document.getElementById("edit-toggle");
    t.setAttribute("aria-pressed", String(on));
    t.querySelector(".label").textContent = on ? "Done" : "Edit";
    try { sessionStorage.setItem("ed242-kit:editing", on ? "1" : ""); } catch (_) {}
    E.renderBar();
    if (document.body.dataset.route === "settings" && K.render && K.store.data) K.render({ keepScroll: true });
  };

  E.renderBar = () => {
    const bar = document.getElementById("editor-bar");
    if (!K.editing) { bar.hidden = true; bar.innerHTML = ""; return; }
    bar.hidden = false;
    if (K.store.remote) { renderPlatformBar(bar); return; }
    const browser = K.store.source === "browser";
    const kb = Math.round(K.store.storageBytes() / 1024);
    bar.innerHTML = `
      <span class="status">${browser ? `<b>Unsaved browser edits</b> · ${kb > 1024 ? (kb / 1024).toFixed(1) + " MB" : kb + " KB"} of ~5 MB` : "Showing content.json · no browser edits"}</span>
      <button class="btn btn-primary" type="button" data-act="export">${icon("download")}Export content.json</button>
      <button class="btn" type="button" data-act="import">${icon("upload")}Import</button>
      <a class="btn" href="#/settings">${icon("edit")}Customise</a>
      ${browser ? `<button class="btn" type="button" data-act="discard">${icon("reset")}Discard browser edits</button>` : ""}
      ${K.store.hasBackup() ? `<button class="btn" type="button" data-act="restore">${icon("reset")}Restore older browser edits</button>` : ""}`;
    bar.querySelector('[data-act="export"]').addEventListener("click", () => {
      K.store.exportJson();
      K.toast("content.json downloaded. Replace the old file in your website folder, then re-upload your site.", "ok");
    });
    bar.querySelector('[data-act="import"]').addEventListener("click", () => document.getElementById("import-input").click());
    bar.querySelector('[data-act="restore"]')?.addEventListener("click", async () => {
      const yes = await K.confirm("Restore older browser edits?", "These edits were made before your content.json was last updated online (for example from Pages CMS). Restoring them replaces what you see now in this browser. Export afterwards only if they are the version you want to keep.", "Restore", false);
      if (yes && K.store.restoreBackup()) K.toast("Older browser edits restored.", "ok");
    });
    bar.querySelector('[data-act="discard"]')?.addEventListener("click", async () => {
      const yes = await K.confirm("Discard browser edits?", "This removes all changes saved in this browser and shows your content.json file again. Export first if you want to keep them.", "Discard edits");
      if (yes) {
        if (!K.store.fileData) { K.toast("content.json could not be loaded, so browser edits were kept.", "error"); return; }
        K.store.discardBrowserEdits(); K.toast("Now showing content.json.", "ok");
      }
    });
  };

  /* Platform editor bar: save status instead of export reminders */
  function renderPlatformBar(bar) {
    const s = K.store.sync;
    const time = s.at ? new Date(s.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "";
    const status = {
      saving: "Saving…",
      saved: `<b>All changes saved</b>${time ? " · " + time : ""}`,
      retrying: "<b>Offline?</b> Retrying save…",
      signedout: `<b>Signed out.</b> <a href="${K.platform ? K.esc(K.platform.loginUrl) : "/auth/login"}" style="color:#F0D98C">Sign in again</a> to save`,
      error: `<b>Not saved:</b> ${K.esc(s.message || "please try again")}`,
      idle: "Your portfolio",
    }[s.state] || "";
    bar.innerHTML = `
      <span class="status" role="status">${status}</span>
      <a class="btn" href="#/settings">${icon("edit")}Customise</a>
      <button class="btn" type="button" data-act="view">${icon("link")}View as visitor</button>
      <button class="btn" type="button" data-act="export">${icon("download")}Download backup</button>
      <button class="btn" type="button" data-act="import">${icon("upload")}Import</button>`;
    bar.querySelector('[data-act="view"]').addEventListener("click", () => E.setEditing(false));
    bar.querySelector('[data-act="export"]').addEventListener("click", () => { K.store.exportJson(); K.toast("Backup downloaded (content.json). Keep it somewhere safe.", "ok"); });
    bar.querySelector('[data-act="import"]').addEventListener("click", () => document.getElementById("import-input").click());
  }

  E.init = () => {
    const params = new URLSearchParams(location.search);
    const toggle = document.getElementById("edit-toggle");
    const settings = (D() && D().settings) || {};
    // On the platform only the signed-in owner can edit; elsewhere the content.json setting decides
    const allowed = !D() ? false : K.store.platform ? K.store.remote : settings.showEditButton !== false || params.has("edit");
    if (K.store.remote) K.store.onSync(() => E.renderBar());
    E.allowed = allowed;
    toggle.hidden = !allowed;
    toggle.addEventListener("click", () => E.setEditing(!K.editing));
    let resume = false;
    try { resume = sessionStorage.getItem("ed242-kit:editing") === "1"; } catch (_) {}
    if (allowed && (params.has("edit") || resume)) E.setEditing(true);

    document.getElementById("import-input").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      e.target.value = "";
      if (!file) return;
      try {
        const ok = K.store.importText(await file.text());
        if (ok) K.toast("Imported. Your site now shows the imported content.", "ok");
      } catch (err) { K.toast(err.message, "error"); }
    });

    // Delegated clicks for edit / add buttons anywhere on the page
    document.addEventListener("click", (e) => {
      const ed = e.target.closest("[data-edit]");
      if (ed && !ed.closest(".modal")) { e.preventDefault(); E.open(ed.dataset.edit, ed.dataset.id); return; }
      const add = e.target.closest("[data-add]");
      if (add) { e.preventDefault(); E.open(add.dataset.add, null); }
    });
  };
})();
