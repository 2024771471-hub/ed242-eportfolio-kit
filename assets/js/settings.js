/* ED242 e-Portfolio Kit: Customise page (no need to edit)
 * Theme, accent colour, typeface, corners and motion. Every change applies
 * instantly across the site and is saved with your other browser edits,
 * so remember to Export content.json afterwards.
 */
(function () {
  "use strict";
  const K = window.ED242;
  const { esc, icon } = K;
  const D = () => K.store.data;

  const radio = (name, value, checked, label, extraClass = "", inner = "") => `
    <label class="set-option ${extraClass}">
      <input class="sr-only" type="radio" name="${name}" value="${esc(value)}" data-set="${name}" ${checked ? "checked" : ""}>
      ${inner}<span class="set-label">${label}</span>
    </label>`;

  const preview = (id) => {
    if (id === "showcase") {
      return `<span class="pv pv-showcase" aria-hidden="true">
        <span class="pv-sc-top"><i class="pv-serif">Aa</i><b class="pv-gold"></b></span>
        <span class="pv-sc-edge">${K.showcase ? K.showcase.inkEdge(9, { flip: true }) : ""}</span>
        <span class="pv-sc-paper"><b></b><b></b><b></b></span></span>`;
    }
    if (id === "clean") {
      return `<span class="pv pv-clean" aria-hidden="true">
        <span class="pv-cl-nav"></span><i class="pv-sans">Aa</i>
        <span class="pv-cl-card"><b></b><em></em></span>
        <span class="pv-cl-dots"><b></b><i></i><i></i></span></span>`;
    }
    return `<span class="pv pv-minimal" aria-hidden="true">
      <i class="pv-serif dark">Aa</i><span class="pv-rule"></span>
      <span class="pv-row"><b></b><b></b><b></b></span></span>`;
  };

  /* Platform only: web address, class directory, sign out */
  function platformSection() {
    const P = K.platform, me = P.me || {};
    return `
      <section class="set-group" aria-labelledby="set-web-h">
        <div class="set-head"><h2 id="set-web-h">Web address &amp; directory</h2><p class="muted">Signed in as ${esc(me.email || "")}</p></div>
        <div class="grid grid-2" style="align-items:end">
          <label class="field"><span>Your web address</span>
            <span style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><code style="white-space:nowrap">${esc(location.origin)}/p/</code>
            <input class="input" style="flex:1;min-width:140px" type="text" id="set-slug" value="${esc(P.slug)}" autocomplete="off" spellcheck="false" aria-describedby="set-slug-help"></span>
            <small id="set-slug-help">3–40 lowercase letters, numbers and hyphens. Old links stop working if you change it.</small></label>
          <div class="btn-row"><button class="btn" type="button" data-plat="slug">Save address</button>
            <button class="btn" type="button" data-plat="copy">${icon("copy")}Copy my link</button></div>
        </div>
        <label class="check" style="margin-top:18px"><input type="checkbox" data-plat="listed" ${me.listed ? "checked" : ""}>
          <span>List my portfolio in the class directory on the home page. Anyone with your link can see your portfolio either way.</span></label>
        <div class="btn-row" style="margin-top:18px"><button class="btn btn-danger" type="button" data-plat="signout">Sign out</button></div>
      </section>`;
  }
  document.addEventListener("click", async (e) => {
    const b = e.target.closest && e.target.closest("button[data-plat]");
    if (!b || !K.platform) return;
    const what = b.dataset.plat;
    if (what === "copy") { const ok = await K.copyText(K.platformUrl()); K.toast(ok ? "Link copied." : "Couldn't copy. Select the address and copy it.", ok ? "ok" : "error"); return; }
    if (what === "signout") { K.platformSignOut(); return; }
    if (what === "slug") {
      const slug = document.getElementById("set-slug").value.trim().toLowerCase();
      if (slug === K.platform.slug) { K.toast("That's already your address."); return; }
      if (K.store.sync.state !== "saved") { K.toast("Please wait until your changes say \"All changes saved\", then try again.", "error"); return; }
      b.disabled = true;
      try {
        const j = await K.platformAccount({ slug });
        K.toast("Address changed. Taking you there…", "ok");
        setTimeout(() => { location.href = `/p/${j.slug}/?edit#/settings`; }, 700);
      } catch (err) { K.toast(err.message, "error"); b.disabled = false; }
    }
  });
  document.addEventListener("change", async (e) => {
    const el = e.target;
    if (!el.matches || !el.matches('input[data-plat="listed"]') || !K.platform) return;
    el.disabled = true;
    try {
      const j = await K.platformAccount({ listed: el.checked });
      if (K.platform.me) K.platform.me.listed = j.listed;
      K.toast(j.listed ? "You're now listed in the class directory." : "Removed from the class directory.", "ok");
    } catch (err) { el.checked = !el.checked; K.toast(err.message, "error"); }
    el.disabled = false;
  });

  K.views.settings = () => {
    const s = D().settings;
    const r = K.theme.resolve(s);
    const params = new URLSearchParams(location.search);
    const canEdit = K.store.platform ? K.store.remote : s.showEditButton !== false || params.has("edit");
    const head = `
      <header class="page-head">
        <p class="eyebrow">Your portfolio, your look</p>
        <h1 id="page-title" tabindex="-1">Customise</h1>
        <p class="lead">Choose a theme, colour, typeface and motion level. Changes apply instantly across your whole site. ${K.store.remote ? "They save automatically." : "Click <strong>Export content.json</strong> in the editor bar to keep them."}</p>
      </header>`;
    if (!K.editing) {
      return `${head}<div class="notice info" style="margin:0"><h2>For the portfolio owner</h2>
        <p>${K.store.platform && !K.store.remote ? "This is where the portfolio's owner chooses its theme, colours and fonts." : K.store.remote ? "Choose how your portfolio looks to everyone. Turn on Edit mode to use it." : "Customisation changes how this portfolio looks for everyone after you export and re-publish it. Turn on Edit mode to use it."}</p>
        ${canEdit ? `<button class="btn btn-primary" type="button" data-cust-edit>${icon("edit")}Turn on Edit mode</button>` : `<p class="muted">${K.store.platform ? "Only the student who owns this portfolio can change it." : "Editing is switched off for this site."}</p>`}</div>`;
    }
    const def = K.theme.DEFAULTS[r.theme];
    const swatch = (id, hex) => `<span class="sw" style="--sw:${esc(hex)}"></span>`;
    return `${head}
    <div class="set-layout">
      <section class="set-group" aria-labelledby="set-theme-h">
        <div class="set-head"><h2 id="set-theme-h">Theme</h2><p class="muted">The overall look and motion style of every page.</p></div>
        <div class="set-themes" role="radiogroup" aria-labelledby="set-theme-h">
          ${K.theme.THEMES.map((t) => radio("theme", t.id, r.theme === t.id,
            `<strong>${esc(t.name)}</strong><small>${esc(t.desc)}</small>`, "set-theme-card", preview(t.id))).join("")}
        </div>
      </section>

      <section class="set-group" aria-labelledby="set-accent-h">
        <div class="set-head"><h2 id="set-accent-h">Accent colour</h2><p class="muted">Buttons, links, active tabs and highlights.</p></div>
        <div class="set-swatches" role="radiogroup" aria-labelledby="set-accent-h">
          ${K.theme.ACCENTS.map(([id, label, hex]) => radio("accent", id, (s.accent || "theme") === id, esc(label), "set-swatch",
            id === "custom" ? `<span class="sw sw-custom" style="--sw:${esc(s.accentCustom || "#4C2A85")}"></span>` : swatch(id, hex || def.accent))).join("")}
        </div>
        <div class="set-custom" ${s.accent === "custom" ? "" : "hidden"}>
          <label class="field" style="max-width:260px"><span>Pick your colour</span>
            <input class="input set-color" type="color" value="${esc(s.accentCustom || "#4C2A85")}" data-set="accentCustom"></label>
        </div>
        ${r.accentAdjusted ? `<p class="set-note">${icon("check")} We darkened this colour slightly so white text on buttons stays easy to read (WCAG AA).</p>` : ""}
        <div class="set-sample" role="group" aria-label="Colour preview">
          <span class="btn btn-primary" aria-hidden="true">Primary button</span>
          <span class="btn" aria-hidden="true">Secondary</span>
          <span class="set-link" aria-hidden="true">A text link</span>
          <span class="tag" aria-hidden="true">Tag</span>
        </div>
      </section>

      <section class="set-group" aria-labelledby="set-font-h">
        <div class="set-head"><h2 id="set-font-h">Typeface</h2><p class="muted">Free fonts that work on every device.</p></div>
        <div class="set-fonts" role="radiogroup" aria-labelledby="set-font-h">
          ${radio("font", "theme", !s.font || s.font === "theme", `<strong>Theme default</strong><small>${esc(K.theme.FONTS[def.font].label)} for ${esc(K.theme.THEMES.find((t) => t.id === r.theme).name)}</small>`, "set-font-card",
            `<span class="set-font-sample" style="font-family:${esc(K.theme.FONTS[def.font].serif)}" aria-hidden="true">Aa</span>`)}
          ${Object.entries(K.theme.FONTS).map(([id, f]) => radio("font", id, s.font === id, `<strong>${esc(f.label)}</strong><small>${esc(f.desc)}</small>`, "set-font-card",
            `<span class="set-font-sample" style="font-family:${esc(f.serif)};font-weight:${id === "gallery" || id === "classic" ? 400 : 650}" aria-hidden="true">Aa</span>`)).join("")}
        </div>
      </section>

      <section class="set-group" aria-labelledby="set-corner-h">
        <div class="set-head"><h2 id="set-corner-h">Corners</h2><p class="muted">Cards, images and buttons.</p></div>
        <div class="set-corners" role="radiogroup" aria-labelledby="set-corner-h">
          ${radio("corners", "theme", !s.corners || s.corners === "theme", `<strong>Theme default</strong><small>${esc(K.theme.CORNERS[def.corners].label)}</small>`, "set-corner-card",
            `<span class="set-corner-sample" style="--r:${K.theme.CORNERS[def.corners].card}" aria-hidden="true"></span>`)}
          ${Object.entries(K.theme.CORNERS).map(([id, c]) => radio("corners", id, s.corners === id, `<strong>${esc(c.label)}</strong>`, "set-corner-card",
            `<span class="set-corner-sample" style="--r:${c.card}" aria-hidden="true"></span>`)).join("")}
        </div>
      </section>

      <section class="set-group" aria-labelledby="set-motion-h">
        <div class="set-head"><h2 id="set-motion-h">Motion</h2><p class="muted">Visitors whose device is set to reduce motion always get "Off".</p></div>
        <div class="set-motion" role="radiogroup" aria-labelledby="set-motion-h">
          ${K.theme.MOTION.map(([id, label, desc]) => radio("motion", id, (s.motion || "full") === id, `<strong>${esc(label)}</strong><small>${esc(desc)}</small>`, "set-motion-card",
            `<span class="set-motion-sample m-${id}" aria-hidden="true"><b></b></span>`)).join("")}
        </div>
      </section>

      ${K.store.remote ? platformSection() : ""}
      <section class="set-group" aria-labelledby="set-site-h">
        <div class="set-head"><h2 id="set-site-h">Site</h2></div>
        <div class="grid grid-2" style="align-items:start">
          <label class="field"><span>Browser tab title</span>
            <input class="input" type="text" value="${esc(s.siteTitle || "")}" data-set="siteTitle" placeholder="${esc((D().profile.name || "Your Name") + " · ED242 e-Portfolio")}"></label>
          ${K.store.platform ? "" : `<label class="check" style="margin-top:28px"><input type="checkbox" data-set="showEditButton" ${s.showEditButton !== false ? "checked" : ""}>
            <span>Show the Edit button to visitors. Turn this off before you share your link; you can still edit by adding <code>?edit</code> to your web address.</span></label>`}
        </div>
        <div class="btn-row" style="margin-top:24px">
          <button class="btn" type="button" data-set-reset>${icon("reset")}Reset colour, font, corners & motion</button>
          <a class="btn btn-primary" href="#/home">Preview my site</a>
        </div>
      </section>
    </div>`;
  };

  /* ---------- Live changes ---------- */
  function setValue(key, value) {
    const s = D().settings;
    if (s[key] === value) return;
    s[key] = value;
    if (key === "theme" && K.showcase) K.ui.spot = 0;
    if (K.store.save()) {
      if (key === "theme") {
        const t = K.theme.THEMES.find((x) => x.id === value);
        K.toast(`${t ? t.name : "Theme"} applied.${K.store.remote ? "" : " Export content.json to keep it."}`, "ok");
      }
    }
  }
  function refocus(key, value) {
    const sel = value != null ? `[data-set="${key}"][value="${CSS.escape(String(value))}"]` : `[data-set="${key}"]`;
    const el = document.querySelector(sel) || document.querySelector(`[data-set="${key}"]`);
    if (el) el.focus({ preventScroll: true });
  }

  document.addEventListener("change", (e) => {
    const el = e.target;
    if (!el.matches || !el.matches("[data-set]")) return;
    const key = el.dataset.set;
    if (el.type === "checkbox") { setValue(key, el.checked); refocus(key); }
    else if (el.type === "radio") { setValue(key, el.value); refocus(key, el.value); }
    else if (el.type === "color") { setValue(key, el.value.toUpperCase()); }
    else { setValue(key, el.value.trim()); }
  });
  // Colour picker: preview live while dragging, save when released ("change")
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (!el.matches || !el.matches('[data-set="accentCustom"]')) return;
    K.theme.apply(Object.assign({}, D().settings, { accent: "custom", accentCustom: el.value }));
    const sw = document.querySelector(".sw-custom");
    if (sw) sw.style.setProperty("--sw", el.value);
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest && e.target.closest("[data-set-reset]")) {
      const s = D().settings;
      s.accent = "theme"; s.font = "theme"; s.corners = "theme"; s.motion = "full";
      if (K.store.save()) K.toast("Colour, font, corners and motion reset to the theme's defaults.", "ok");
      return;
    }
    if (e.target.closest && e.target.closest("[data-cust-edit]")) {
      K.editor.setEditing(true);
      K.render({ keepScroll: true });
    }
  });
})();
