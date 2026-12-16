/* ED242 e-Portfolio Kit: shared-platform helpers (no need to edit)
 * Only active when the page is served by the ED242 platform (_worker.js),
 * which sets window.ED242_PLATFORM. On GitHub Pages or any static host
 * this file does nothing.
 */
(function () {
  "use strict";
  const K = window.ED242;
  const P = window.ED242_PLATFORM;
  if (!P) return;
  const { esc, icon } = K;
  K.platform = P;

  const api = async (path, opts = {}) => {
    const r = await fetch(path, Object.assign({ credentials: "same-origin" }, opts, { headers: Object.assign({ "x-ed242": "1" }, opts.headers || {}) }));
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.message || "Something went wrong. Please try again."), { status: r.status });
    return j;
  };

  /** Upload a photo (data URL from the editor) to the platform's photo storage. */
  K.platformUpload = async (dataUrl) => {
    const blob = await (await fetch(dataUrl)).blob();
    const j = await api("/api/upload", { method: "POST", headers: { "content-type": blob.type || "image/jpeg" }, body: blob });
    return j.url;
  };

  /** Change web address and/or directory listing. */
  K.platformAccount = (patch) => api("/api/account", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(patch) });

  K.platformSignOut = () => {
    const f = document.createElement("form");
    f.method = "POST"; f.action = "/auth/logout";
    document.body.appendChild(f);
    f.submit();
  };

  K.platformUrl = (slug) => `${location.origin}/p/${slug || P.slug}/`;

  /* ---------- Header: sign in / my portfolio ---------- */
  const inner = document.querySelector(".header-inner");
  const editBtn = document.getElementById("edit-toggle");
  const lecturer = !!(P.me && P.me.role === "lecturer");
  K.platformLecturer = lecturer;
  if (inner && editBtn) {
    let html = "";
    if (!P.me) html = `<a class="btn btn-sm platform-auth" href="${esc(P.loginUrl)}">${P.demo ? "Get my portfolio" : "Sign in"}</a>`;
    else if (lecturer) html = `<a class="btn btn-sm platform-auth" href="/lecturer">Student list</a>`;
    else if (!P.owner) html = `<a class="btn btn-sm platform-auth" href="/p/${esc(P.me.slug)}/?edit#/home">My portfolio</a>`;
    // Admins can flip between their student account and the lecturer view
    if (P.me && P.me.canSwitch) html += `<button class="btn btn-sm platform-mode" type="button" data-mode="${lecturer ? "student" : "lecturer"}">${lecturer ? "Student mode" : "Lecturer mode"}</button>`;
    if (html) editBtn.insertAdjacentHTML("beforebegin", html);
  }
  const modeBtn = document.querySelector(".platform-mode");
  if (modeBtn) modeBtn.addEventListener("click", () => {
    modeBtn.disabled = true;
    api("/api/mode", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ mode: modeBtn.dataset.mode }) })
      .then((j) => { const go = (href) => { const u = new URL(href, location.href); if (u.pathname + u.search === location.pathname + location.search) { location.hash = u.hash; location.reload(); } else location.href = href; }; go(j.home); })
      .catch((e) => { modeBtn.disabled = false; K.toast(e.message, "error"); });
  });
  const homeLink = document.querySelector(".footer-inner span:last-child");
  if (homeLink) homeLink.innerHTML = `<a href="/">ED242 e-Portfolios</a> · UiTM Puncak Alam`;

  /* ---------- After the first render ---------- */
  K.platformAfterStart = () => {
    const params = new URLSearchParams(location.search);
    // Lecturers see the portfolio exactly as visitors do; say so once per visit
    if (lecturer && !P.demo) {
      let seen = false;
      try { seen = sessionStorage.getItem("ed242-lecturer-note") === "1"; sessionStorage.setItem("ed242-lecturer-note", "1"); } catch (_) {}
      if (!seen) K.toast(P.me.canSwitch ? "Lecturer mode: read-only, even your own portfolio. Use Student mode (top right) to edit again." : "Lecturer view: read-only. Use Student list (top right) to open another student.");
    }
    if (P.owner && params.has("welcome")) {
      params.delete("welcome");
      const qs = params.toString().replace(/=(?=&|$)/g, "");
      history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
      const first = (P.me && P.me.name ? P.me.name.split(" ")[0] : "");
      const dlg = K.openModal({
        title: `Welcome${first ? ", " + first : ""}!`,
        body: `<p>Your ED242 e-Portfolio has been created. You're in <strong>Edit mode</strong>: every change saves automatically.</p>
          <p class="muted" style="font-size:.9rem">Your address: <code>${esc(K.platformUrl())}</code><br>It isn't listed in the class directory until you choose to (Customise → Web address &amp; directory).</p>
          <div class="btn-row" style="margin-top:8px">
            <button class="btn btn-primary" type="button" data-w="profile">${icon("edit")}Fill in my profile</button>
            <a class="btn" href="#/settings" data-w="look">Choose my look</a>
            <a class="btn" href="#/guide" data-w="guide">Read the quick guide</a>
          </div>`,
      });
      dlg.querySelector('[data-w="profile"]').addEventListener("click", () => { K.closeModal(); K.editor.open("profile"); });
      dlg.querySelectorAll('a[data-w]').forEach((a) => a.addEventListener("click", K.closeModal));
    }
  };
})();
