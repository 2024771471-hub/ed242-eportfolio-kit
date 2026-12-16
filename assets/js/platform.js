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
  // Lecturers can view portfolios in a theme of their choice ("" = each student's own theme)
  const THEMES = window.ED242_THEMES || [];
  K.viewTheme = lecturer && !P.owner && THEMES.some((t) => t.id === P.me.viewTheme) ? P.me.viewTheme : "";
  if (inner && editBtn) {
    let html = "";
    if (!P.me) html = `<a class="btn btn-sm platform-auth" href="${esc(P.loginUrl)}">${P.demo ? "Get my portfolio" : "Sign in"}</a>`;
    else if (lecturer) {
      html = `<a class="btn btn-sm platform-auth" href="/lecturer">Student list</a>`;
      if (!P.owner && THEMES.length) html += `<label class="platform-view" title="View students' portfolios in a theme you choose. Their own theme isn't changed.">
          <svg class="pv-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11.5" r="1.2"/><circle cx="10.5" cy="7.5" r="1.2"/><circle cx="15" cy="8" r="1.2"/></svg>
          <span class="sr-only">View portfolios in</span>
          <select class="btn btn-sm" id="platform-view-theme">
            <option value="">Student's choice</option>
            ${THEMES.map((t) => `<option value="${esc(t.id)}"${t.id === K.viewTheme ? " selected" : ""}>${esc(t.name)}</option>`).join("")}
          </select>
          <svg class="pv-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
        </label>`;
    }
    else if (!P.owner) html = `<a class="btn btn-sm platform-auth" href="/p/${esc(P.me.slug)}/?edit#/home">My portfolio</a>`;
    // Admins can flip between their student account and the lecturer view
    if (P.me && P.me.canSwitch) html += `<button class="btn btn-sm platform-mode" type="button" data-mode="${lecturer ? "student" : "lecturer"}">${lecturer ? "Student mode" : "Lecturer mode"}</button>`;
    if (html) editBtn.insertAdjacentHTML("beforebegin", html);
  }
  const viewSel = document.getElementById("platform-view-theme");
  if (viewSel) viewSel.addEventListener("change", () => {
    const v = viewSel.value, t = THEMES.find((x) => x.id === v);
    K.viewTheme = v;
    if (K.render) K.render({ keepScroll: true });
    K.toast(t ? `Viewing portfolios in ${t.name}. Students' own themes aren't changed.` : "Showing each student's own theme.", "ok");
    api("/api/prefs", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ viewTheme: v }) })
      .catch((e) => K.toast(e.message || "Couldn't save your theme choice.", "error"));
  });
  const modeBtn = document.querySelector(".platform-mode");
  if (modeBtn) modeBtn.addEventListener("click", () => {
    modeBtn.disabled = true;
    api("/api/mode", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ mode: modeBtn.dataset.mode }) })
      .then((j) => { const go = (href) => { const u = new URL(href, location.href); if (u.pathname + u.search === location.pathname + location.search) { location.hash = u.hash; location.reload(); } else location.href = href; }; go(j.home); })
      .catch((e) => { modeBtn.disabled = false; K.toast(e.message, "error"); });
  });
  const homeLink = document.querySelector(".footer-inner span:last-child");
  if (homeLink) homeLink.innerHTML = `<a href="/">ED242 e-Portfolios</a> · UiTM Puncak Alam`;


  /* ---------- First sign-in: which semester are you in? (can't be skipped) ---------- */
  const SEM_CSS = `
  .sem-ov{position:fixed;inset:0;z-index:10000;display:grid;grid-template-columns:minmax(0,520px);justify-content:center;align-content:center;padding:20px;overflow-y:auto;background:rgb(18 10 38/.34);
    -webkit-backdrop-filter:blur(14px) brightness(.68) saturate(1.1);backdrop-filter:blur(14px) brightness(.68) saturate(1.1);
    font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;animation:semFade .45s ease both}
  .sem-ov.out{animation:semFadeOut .4s ease forwards}
  .sem-card{width:100%;min-width:0;max-width:520px;background:#fff;color:#1D1D1F;border-radius:28px;padding:34px 28px 26px;text-align:center;
    box-shadow:0 40px 90px -30px rgb(10 0 40/.55);animation:semIn .55s cubic-bezier(.2,.8,.2,1) both}
  .sem-ov.out .sem-card{animation:semOut .4s ease forwards}
  .sem-eyebrow{margin:0 0 6px;font-size:.78rem;font-weight:650;letter-spacing:.08em;text-transform:uppercase;color:#7A5A06}
  .sem-card h2{margin:0 0 8px;font:650 1.55rem/1.2 Inter,system-ui,sans-serif;letter-spacing:-.02em;color:#1D1D1F}
  .sem-sub{margin:0 auto 18px;max-width:38ch;color:#55515E;font-size:.95rem;line-height:1.5}
  .sem-pick{position:relative;min-width:0;display:flex;align-items:center;gap:6px;margin:0 -8px}
  .sem-ring{position:absolute;left:50%;top:50%;width:92px;height:118px;transform:translate(-50%,-50%);border-radius:24px;
    background:#F1ECFA;box-shadow:inset 0 0 0 2px #D9CDEE;transition:background .3s,box-shadow .3s;pointer-events:none}
  .sem-card.locked .sem-ring{background:#FBF3DC;box-shadow:inset 0 0 0 2px #E2BE68}
  .sem-track{position:relative;flex:1;min-width:0;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;
    padding:6px calc(50% - 44px);outline:none;cursor:grab;touch-action:pan-x;-webkit-mask-image:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent);
    mask-image:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)}
  .sem-track::-webkit-scrollbar{display:none}
  .sem-track.drag{scroll-snap-type:none;cursor:grabbing}
  .sem-track:focus-visible{box-shadow:0 0 0 3px #B9A6E0;border-radius:18px}
  .sem-n{flex:0 0 88px;height:118px;scroll-snap-align:center;border:0;background:none;padding:0;cursor:pointer;
    display:grid;place-items:center;font:700 64px/1 Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#3F2276;-webkit-tap-highlight-color:transparent}
  .sem-n span{display:block;will-change:transform,opacity;transform-origin:50% 55%}
  .sem-n:focus-visible{outline:none}
  .sem-arrow{flex:none;width:44px;height:44px;border-radius:50%;border:1px solid #E1DCEB;background:#fff;color:#3F2276;cursor:pointer;
    display:grid;place-items:center;position:relative;z-index:1;transition:background .2s,transform .15s}
  .sem-arrow:hover{background:#F4F0FA}.sem-arrow:active{transform:scale(.92)}
  .sem-arrow svg{width:20px;height:20px}
  .sem-label{margin:14px 0 18px;min-height:1.5em;color:#55515E;font-size:.95rem}
  .sem-label b{color:#3F2276}
  .sem-lock{width:100%;min-height:52px;border:0;border-radius:999px;background:#3F2276;color:#fff;font:650 1rem/1 Inter,system-ui,sans-serif;
    cursor:pointer;transition:background .25s,transform .15s,opacity .25s}
  .sem-lock:hover:not(:disabled){background:#2E1858}.sem-lock:active:not(:disabled){transform:scale(.98)}
  .sem-lock:disabled{background:#E6E3EC;color:#6E6A78;cursor:not-allowed}
  .sem-lock:focus-visible{outline:3px solid #B9A6E0;outline-offset:3px}
  .sem-card.locked .sem-lock{background:#E2BE68;color:#3B2A00}
  .sem-err{margin:10px 0 0;min-height:1.2em;color:#B3261E;font-size:.88rem}
  .sem-card.locked .sem-n.on span{animation:semPop .6s cubic-bezier(.2,.8,.2,1)}
  @keyframes semFade{from{opacity:0}to{opacity:1}}
  @keyframes semFadeOut{to{opacity:0}}
  @keyframes semIn{from{opacity:0;transform:translateY(18px) scale(.96)}to{opacity:1;transform:none}}
  @keyframes semOut{to{opacity:0;transform:translateY(-10px) scale(.97)}}
  @keyframes semPop{0%{transform:scale(1.25)}45%{transform:scale(1.55)}100%{transform:scale(1.25)}}
  @media (prefers-reduced-motion:reduce){.sem-ov,.sem-card,.sem-ov.out,.sem-ov.out .sem-card,.sem-card.locked .sem-n.on span{animation:none!important}}
  @media (max-width:420px){.sem-pick{margin:0}.sem-arrow{width:40px;height:40px}.sem-card{padding:28px 18px 22px}.sem-card h2{font-size:1.3rem}.sem-n{font-size:56px}}`;

  function semesterPicker() {
    return new Promise((resolve) => {
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!document.getElementById("sem-css")) {
        const st = document.createElement("style"); st.id = "sem-css"; st.textContent = SEM_CSS; document.head.appendChild(st);
      }
      const first = P.me && P.me.name ? P.me.name.split(" ")[0] : "";
      const chev = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
      const ov = document.createElement("div");
      ov.className = "sem-ov";
      ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "sem-h"); ov.setAttribute("aria-describedby", "sem-sub");
      ov.innerHTML = `<div class="sem-card">
          <p class="sem-eyebrow">Welcome${first ? ", " + esc(first) : ""}</p>
          <h2 id="sem-h">Which semester are you in right now?</h2>
          <p class="sem-sub" id="sem-sub">Your lecturers find your portfolio by semester. Slide or tap to choose, then lock it in. You can change it later in your profile.</p>
          <div class="sem-pick">
            <div class="sem-ring" aria-hidden="true"></div>
            <button class="sem-arrow" type="button" data-d="-1" aria-label="Previous semester">${chev("M15 18l-6-6 6-6")}</button>
            <div class="sem-track" role="radiogroup" aria-label="Semester" tabindex="0">
              ${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<button class="sem-n" type="button" role="radio" aria-checked="false" tabindex="-1" data-n="${n}" aria-label="Semester ${n}"><span>${n}</span></button>`).join("")}
            </div>
            <button class="sem-arrow" type="button" data-d="1" aria-label="Next semester">${chev("M9 18l6-6-6-6")}</button>
          </div>
          <p class="sem-label" aria-live="polite">Slide to your semester</p>
          <button class="sem-lock" type="button" disabled>Choose your semester</button>
          <p class="sem-err" role="alert"></p>
        </div>`;
      document.body.appendChild(ov);
      // Everything behind the pop-up is out of reach until a semester is locked in
      const behind = [...document.body.children].filter((el) => el !== ov);
      const wasInert = behind.map((el) => el.inert);
      behind.forEach((el) => { el.inert = true; });
      const html = document.documentElement, prevOverflow = html.style.overflow;
      html.style.overflow = "hidden";

      const card = ov.querySelector(".sem-card"), track = ov.querySelector(".sem-track");
      const items = [...ov.querySelectorAll(".sem-n")], label = ov.querySelector(".sem-label");
      const lock = ov.querySelector(".sem-lock"), err = ov.querySelector(".sem-err");
      let cur = 4, touched = false, busy = false, done = false, frame = 0;

      const centerOf = (n) => { const it = items[n - 1]; return it.offsetLeft + it.offsetWidth / 2 - track.clientWidth / 2; };
      const go = (n, smooth = true) => {
        n = Math.max(1, Math.min(8, n));
        track.scrollTo({ left: centerOf(n), behavior: smooth && !reduce ? "smooth" : "auto" });
      };
      const paint = () => {
        frame = 0;
        const mid = track.scrollLeft + track.clientWidth / 2;
        let best = 1, bestD = 1e9;
        items.forEach((it, i) => {
          const d = Math.abs(it.offsetLeft + it.offsetWidth / 2 - mid) / it.offsetWidth;
          if (d < bestD) { bestD = d; best = i + 1; }
          const k = Math.min(d, 2.4);
          it.firstChild.style.transform = `scale(${(1.25 - k * 0.27).toFixed(3)})`;
          it.firstChild.style.opacity = Math.max(0.16, 1 - k * 0.4).toFixed(3);
        });
        if (best !== cur || !label.dataset.init) {
          cur = best; label.dataset.init = "1";
          items.forEach((it, i) => { const on = i + 1 === cur; it.classList.toggle("on", on); it.setAttribute("aria-checked", String(on)); });
          if (touched) { label.innerHTML = `Semester <b>${cur}</b>`; lock.textContent = `Lock in Semester ${cur}`; }
        }
      };
      const queue = () => { if (!frame) frame = requestAnimationFrame(paint); };
      const touch = () => {
        if (touched || done) return;
        touched = true; lock.disabled = false;
        label.innerHTML = `Semester <b>${cur}</b>`; lock.textContent = `Lock in Semester ${cur}`;
      };
      track.addEventListener("scroll", queue, { passive: true });
      addEventListener("resize", queue);

      // tap a number, arrows, wheel, keys
      items.forEach((it) => it.addEventListener("click", () => { if (done || dragged) return; touch(); go(+it.dataset.n); }));
      ov.querySelectorAll(".sem-arrow").forEach((b) => b.addEventListener("click", () => { if (done) return; touch(); go(cur + +b.dataset.d); }));
      let wheelAt = 0;
      track.addEventListener("wheel", (e) => {
        e.preventDefault();
        if (done) return;
        const now = performance.now(), d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (Math.abs(d) < 4 || now - wheelAt < 170) return;
        wheelAt = now; touch(); go(cur + (d > 0 ? 1 : -1));
      }, { passive: false });
      track.addEventListener("keydown", (e) => {
        if (done) return;
        const map = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 };
        if (map[e.key]) { e.preventDefault(); touch(); go(cur + map[e.key]); }
        else if (e.key === "Home") { e.preventDefault(); touch(); go(1); }
        else if (e.key === "End") { e.preventDefault(); touch(); go(8); }
        else if (e.key === "Enter" && touched) { e.preventDefault(); lock.click(); }
      });
      track.addEventListener("touchstart", touch, { passive: true });
      // drag with a mouse
      let dragX = null, dragLeft = 0, dragged = false;
      track.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "mouse" || done) return;
        dragX = e.clientX; dragLeft = track.scrollLeft; dragged = false;
      });
      track.addEventListener("pointermove", (e) => {
        if (dragX === null) return;
        const dx = e.clientX - dragX;
        // capture the mouse only once it's really a drag, so a plain click still lands on the number
        if (!dragged && Math.abs(dx) > 4) { dragged = true; touch(); track.classList.add("drag"); try { track.setPointerCapture(e.pointerId); } catch (_) {} }
        if (dragged) track.scrollLeft = dragLeft - dx;
      });
      const endDrag = () => {
        if (dragX === null) return;
        dragX = null;
        if (dragged) { track.classList.remove("drag"); go(cur); setTimeout(() => { dragged = false; }, 0); }
      };
      track.addEventListener("pointerup", endDrag); track.addEventListener("pointercancel", endDrag);

      // no way out except locking in: Escape does nothing, Tab stays inside
      const keys = (e) => {
        if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); return; }
        if (e.key === "Tab") {
          const f = [track, ...ov.querySelectorAll(".sem-arrow, .sem-lock:not(:disabled)")].filter((el) => !el.disabled);
          const order = [ov.querySelector('.sem-arrow[data-d="-1"]'), track, ov.querySelector('.sem-arrow[data-d="1"]'), lock].filter((el) => !el.disabled);
          const i = order.indexOf(document.activeElement);
          e.preventDefault();
          order[(i + (e.shiftKey ? -1 : 1) + order.length) % order.length].focus();
          void f;
        }
      };
      document.addEventListener("keydown", keys, true);

      lock.addEventListener("click", () => {
        if (!touched || busy || done) return;
        busy = true; err.textContent = ""; lock.disabled = true; lock.textContent = "Locking in…";
        const n = cur;
        api("/api/semester", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ semester: n }) })
          .then(() => {
            done = true;
            card.classList.add("locked");
            lock.textContent = `Semester ${n} locked in`;
            label.innerHTML = `You're in <b>Semester ${n}</b>`;
            if (K.store && K.store.data && K.store.data.profile) K.store.data.profile.currentSemester = String(n);
            setTimeout(() => {
              ov.classList.add("out");
              setTimeout(() => {
                document.removeEventListener("keydown", keys, true);
                removeEventListener("resize", queue);
                behind.forEach((el, i) => { el.inert = wasInert[i]; });
                html.style.overflow = prevOverflow;
                ov.remove();
                try { K.render({ keepScroll: true }); } catch (_) {}
                resolve(n);
              }, reduce ? 0 : 380);
            }, reduce ? 300 : 900);
          })
          .catch((e) => {
            busy = false; lock.disabled = false; lock.textContent = `Lock in Semester ${n}`;
            err.textContent = (e && e.message) || "Couldn't save. Check your connection and try again.";
          });
      });

      requestAnimationFrame(() => { go(cur, false); paint(); track.focus({ preventScroll: true }); });
    });
  }

  /* ---------- After the first render ---------- */
  K.platformAfterStart = () => {
    const params = new URLSearchParams(location.search);
    // Lecturers see the portfolio exactly as visitors do; say so once per visit
    if (lecturer && !P.demo) {
      let seen = false;
      try { seen = sessionStorage.getItem("ed242-lecturer-note") === "1"; sessionStorage.setItem("ed242-lecturer-note", "1"); } catch (_) {}
      if (!seen) K.toast(P.me.canSwitch ? "Lecturer mode: read-only, even your own portfolio. Use Student mode (top right) to edit again." : "Lecturer view: read-only. Use Student list (top right) to open another student.");
    }
    const welcome = () => {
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
    // New students choose their semester first (required), then get the welcome
    if (P.owner && P.needsSemester && !P.demo) semesterPicker().then(welcome);
    else welcome();
  };
})();
