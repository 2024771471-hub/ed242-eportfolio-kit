/* ED242 e-Portfolio Kit: shared helpers (no need to edit) */
(function () {
  "use strict";
  const K = (window.ED242 = window.ED242 || {});

  /** Escape text before putting it into HTML. */
  K.esc = (v) =>
    String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /** Allow only safe links: relative paths, http(s), mailto and image data URLs. */
  K.safeUrl = (u, { image = false } = {}) => {
    const s = String(u || "").trim();
    if (!s) return "";
    if (image && /^data:image\/(png|jpe?g|gif|webp|svg\+xml);/i.test(s)) return s;
    if (/^(https?:|mailto:)/i.test(s)) return s;
    if (/^[a-z][a-z0-9+.-]*:/i.test(s)) return ""; // block javascript:, data: (non-image) etc.
    return s; // relative path like images/artworks/x.jpg
  };

  K.uid = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

  K.fmtDate = (d) => {
    if (!d) return "";
    const dt = new Date(d + (String(d).length === 10 ? "T00:00:00" : ""));
    if (isNaN(dt)) return String(d);
    return dt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  };

  K.slug = (s) =>
    String(s || "")
      .normalize("NFKD").replace(/[̀-ͯ]/g, "")
      .replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
      .split("-").filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join("-");

  /* ---------- Icons (inline SVG, decorative) ---------- */
  const P = {
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    left: '<path d="M15 5l-7 7 7 7"/>',
    right: '<path d="M9 5l7 7-7 7"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    print: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    upload: '<path d="M12 20V9M7 13l5-5 5 5M5 4h14"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="1"/><path d="M5 15V5a1 1 0 011-1h9"/>',
    play: '<path d="M8 5v14l11-7z" fill="currentColor"/>',
    pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
    file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    reset: '<path d="M4 12a8 8 0 108-8 8 8 0 00-6 2.7L4 9"/><path d="M4 4v5h5"/>',
    link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
  };
  K.icon = (name, cls = "") =>
    `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[name] || ""}</svg>`;

  /* ---------- Toasts ---------- */
  K.toast = (msg, type = "") => {
    const wrap = document.getElementById("toasts");
    const t = document.createElement("div");
    t.className = "toast " + type;
    t.textContent = msg;
    wrap.appendChild(t);
    setTimeout(() => t.remove(), type === "error" ? 7000 : 3500);
  };

  /* ---------- Accessible modal ---------- */
  let lastFocus = null;
  K.closeModal = () => {
    const root = document.getElementById("modal-root");
    if (!root.firstChild) return;
    root.innerHTML = "";
    document.body.classList.remove("modal-open");
    document.removeEventListener("keydown", trap, true);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  };
  function trap(e) {
    const dlg = document.querySelector("#modal-root .modal-dialog");
    if (!dlg) return;
    if (e.key === "Escape") { e.preventDefault(); K.closeModal(); return; }
    if (e.key !== "Tab") return;
    const f = [...dlg.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select,textarea,iframe,[tabindex]:not([tabindex="-1"])')].filter((n) => n.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  /**
   * openModal({ title, body (HTML), foot (HTML), wide })
   * Returns the dialog element so callers can attach listeners.
   */
  K.openModal = ({ title, body, foot = "", wide = false }) => {
    K.closeModal();
    lastFocus = document.activeElement;
    const root = document.getElementById("modal-root");
    root.innerHTML = `
      <div class="modal">
        <div class="modal-backdrop" data-close></div>
        <div class="modal-dialog ${wide ? "wide" : ""}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div class="modal-head">
            <h2 id="modal-title">${K.esc(title)}</h2>
            <button class="btn btn-icon btn-ghost" type="button" data-close aria-label="Close">${K.icon("close")}</button>
          </div>
          <div class="modal-body">${body}</div>
          ${foot ? `<div class="modal-foot">${foot}</div>` : ""}
        </div>
      </div>`;
    document.body.classList.add("modal-open");
    document.addEventListener("keydown", trap, true);
    root.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", K.closeModal));
    const dlg = root.querySelector(".modal-dialog");
    const firstField = dlg.querySelector(".modal-body input:not([type=file]), .modal-body textarea, .modal-body select");
    (firstField || dlg.querySelector("[data-close].btn")).focus();
    return dlg;
  };

  /** Promise-based confirm dialog (avoids browser pop-ups). */
  K.confirm = (title, message, okLabel = "Confirm", danger = true) =>
    new Promise((resolve) => {
      const dlg = K.openModal({
        title,
        body: `<p>${K.esc(message)}</p>`,
        foot: `<div class="right"><button class="btn" type="button" data-no>Cancel</button><button class="btn ${danger ? "btn-danger" : "btn-primary"}" type="button" data-yes>${K.esc(okLabel)}</button></div>`,
      });
      let done = false;
      const finish = (v) => { if (done) return; done = true; K.closeModal(); resolve(v); };
      dlg.querySelector("[data-yes]").addEventListener("click", () => finish(true));
      dlg.querySelector("[data-no]").addEventListener("click", () => finish(false));
      dlg.querySelector("[data-yes]").focus();
      const obs = new MutationObserver(() => { if (!document.body.contains(dlg)) { obs.disconnect(); finish(false); } });
      obs.observe(document.getElementById("modal-root"), { childList: true });
    });

  /* ---------- Images ---------- */
  /**
   * Shrinks an uploaded photo so it fits in browser storage.
   * Max 1600px on the long side, saved as JPEG ~80% quality.
   */
  K.compressImage = (file, maxSide = 1600, quality = 0.8) =>
    new Promise((resolve, reject) => {
      if (!/^image\//.test(file.type)) return reject(new Error("Please choose an image file (JPG, PNG, WEBP)."));
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read that file."));
      reader.onload = () => {
        if (file.type === "image/svg+xml" || file.type === "image/gif") return resolve(reader.result);
        const img = new Image();
        img.onerror = () => reject(new Error("That image could not be opened. Try saving it as JPG first."));
        img.onload = () => {
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * scale);
          c.height = Math.round(img.height * scale);
          const ctx = c.getContext("2d");
          ctx.fillStyle = "#fff";
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL("image/jpeg", quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

  /* ---------- Video links → embeddable URLs ---------- */
  K.videoInfo = (url) => {
    const u = String(url || "").trim();
    if (!u) return null;
    let m;
    if ((m = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/)))
      return { kind: "YouTube", embed: `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0`, thumb: `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` };
    if ((m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([A-Za-z0-9_-]+)/)))
      return { kind: "Google Drive", embed: `https://drive.google.com/file/d/${m[1]}/preview`, thumb: "" };
    if ((m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/)))
      return { kind: "Vimeo", embed: `https://player.vimeo.com/video/${m[1]}?dnt=1`, thumb: "" };
    if (/^https:\/\/.+\.(mp4|webm)(\?.*)?$/i.test(u)) return { kind: "Video file", embed: u, thumb: "", file: true };
    return { kind: "Link", embed: "", thumb: "", link: K.safeUrl(u) };
  };

  K.download = (filename, text, type = "application/json") => {
    const blob = new Blob([text], { type });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };

  K.copyText = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (_) { ok = false; }
      ta.remove();
      return ok;
    }
  };
})();
