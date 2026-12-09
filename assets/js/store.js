/* ED242 e-Portfolio Kit: content loading & saving (no need to edit)
 *
 * Where content comes from:
 *   1. content.json (the file you upload with your site), unless...
 *   2. ...you have edited in this browser. Then your browser copy (localStorage) is shown
 *      until you click "Export content.json" and replace the file, or "Discard browser edits".
 */
(function () {
  "use strict";
  const K = window.ED242;
  // On the shared platform (window.ED242_PLATFORM is set by the server) each portfolio
  // gets its own storage keys, the owner's edits are saved to the server, and visitors
  // never see browser drafts. On a normal static host none of this applies.
  const P = window.ED242_PLATFORM || null;
  const NS = P && P.slug ? ":" + P.slug : "";
  const KEY = "ed242-kit:content:v1" + NS;
  const META = "ed242-kit:meta:v1" + NS;
  const CHECK = "ed242-kit:checklist:v1" + NS;
  const BACKUP = "ed242-kit:content-backup:v1" + NS;
  const PENDING = "ed242-kit:pending:v1" + NS;
  // Short fingerprint of a text, used to notice when content.json changed on the server
  const hash = (t) => { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };

  const S = (K.store = {
    data: null,          // current content object
    source: "file",      // "file" | "browser"
    fileData: null,      // last content.json loaded from the server
    listeners: [],
    remote: !!(P && P.owner),     // platform: signed-in owner, saves go to the server
    platform: !!P,
    sync: { state: "idle", at: null, message: "", listeners: [] },
  });

  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
    set(k, v) { localStorage.setItem(k, v); }, // may throw QuotaExceededError (caught by callers)
    del(k) { try { localStorage.removeItem(k); } catch (_) {} },
  };

  /** Fill in any missing sections so older/partial files still work. */
  S.normalise = (d) => {
    d = d && typeof d === "object" ? d : {};
    d.settings = Object.assign({ siteTitle: "", showEditButton: true, theme: "minimal", accent: "theme", accentCustom: "#4C2A85", font: "theme", corners: "theme", motion: "full", showcaseHeroLayers: [] }, d.settings);
    d.profile = Object.assign({}, d.profile);
    d.artworks = Array.isArray(d.artworks) ? d.artworks : [];
    d.teaching = Object.assign({ lessonPlans: [], teachingAids: [], videos: [], evidence: [] }, d.teaching);
    ["lessonPlans", "teachingAids", "videos", "evidence"].forEach((k) => { if (!Array.isArray(d.teaching[k])) d.teaching[k] = []; });
    d.reflections = Array.isArray(d.reflections) ? d.reflections : [];
    d.achievements = Array.isArray(d.achievements) ? d.achievements : [];
    d.cv = Object.assign({ education: [], experience: [], skills: [], languages: [], referees: "" }, d.cv);
    // Make sure every list item has an id (needed for editing)
    const ensureIds = (arr, p) => arr.forEach((x) => { if (x && !x.id) x.id = K.uid(p); });
    ensureIds(d.artworks, "art");
    ensureIds(d.teaching.lessonPlans, "rph");
    ensureIds(d.teaching.teachingAids, "abm");
    ensureIds(d.teaching.videos, "vid");
    ensureIds(d.teaching.evidence, "evd");
    ensureIds(d.reflections, "ref");
    ensureIds(d.achievements, "ach");
    return d;
  };

  /** Explain JSON mistakes in plain language, with a line number when possible. */
  S.explainJsonError = (text, err) => {
    let msg = err.message || String(err);
    const pos = msg.match(/position (\d+)/);
    const lineM = msg.match(/line (\d+)/);
    let line = lineM ? +lineM[1] : null;
    if (!line && pos) line = text.slice(0, +pos[1]).split("\n").length;
    let hint = "Look for a missing comma between items, an extra comma after the last item, or a missing \" quote.";
    if (/Unexpected token '?}'?|Unexpected token ]/i.test(msg) || /trailing comma/i.test(msg)) hint = "You probably have an extra comma just BEFORE this line (after the last item of a list).";
    else if (/Expected ',' or '}'|Expected ',' or ']'/i.test(msg)) hint = "You probably forgot a comma at the end of the line BEFORE this one.";
    let snippet = "";
    if (line) {
      const lines = text.split("\n");
      snippet = lines.slice(Math.max(0, line - 3), line + 1).map((l, i) => `${String(Math.max(1, line - 2) + i).padStart(4)} | ${l}`).join("\n");
    }
    return { line, hint, raw: msg, snippet };
  };

  S.loadFile = async () => {
    const res = await fetch("content.json", { cache: "no-cache" });
    if (!res.ok) throw Object.assign(new Error(`content.json could not be found (HTTP ${res.status}).`), { kind: "missing" });
    const text = await res.text();
    S.fileHash = hash(text);
    try { return JSON.parse(text); }
    catch (e) { throw Object.assign(new Error("content.json has a mistake"), { kind: "json", detail: S.explainJsonError(text, e) }); }
  };

  S.init = async () => {
    let fileErr = null;
    try { S.fileData = S.normalise(await S.loadFile()); }
    catch (e) { fileErr = e; }

    if (S.remote) {
      // Unsent changes from last time (e.g. the connection dropped)? Send them now.
      const pending = ls.get(PENDING);
      if (pending) {
        try { S.data = S.normalise(JSON.parse(pending)); S.source = "server"; S.pushSoon(300); return { ok: true, recovered: true }; }
        catch (_) { ls.del(PENDING); }
      }
      if (S.fileData) { S.data = structuredClone(S.fileData); S.source = "server"; S.setSync("saved"); return { ok: true }; }
      return { ok: false, error: fileErr };
    }
    if (S.platform) {
      if (S.fileData) { S.data = structuredClone(S.fileData); S.source = "file"; return { ok: true }; }
      return { ok: false, error: fileErr };
    }

    const saved = ls.get(KEY);
    if (saved) {
      let meta = {};
      try { meta = JSON.parse(ls.get(META) || "{}"); } catch (_) {}
      // content.json was updated online (e.g. saved from Pages CMS or re-uploaded) after
      // these browser edits began: show the newer file and keep the old edits as a backup.
      if (S.fileData && meta.baseHash && S.fileHash && meta.baseHash !== S.fileHash) {
        try { ls.set(BACKUP, saved); } catch (_) {}
        ls.del(KEY); ls.del(META);
        S.data = structuredClone(S.fileData); S.source = "file"; S.baseHash = S.fileHash;
        return { ok: true, serverNewer: true };
      }
      try {
        S.data = S.normalise(JSON.parse(saved));
        S.source = "browser";
        S.baseHash = meta.baseHash || S.fileHash || null;
        return { ok: true, fileErr };
      } catch (_) { ls.del(KEY); }
    }
    S.baseHash = S.fileHash || null;
    if (S.fileData) { S.data = structuredClone(S.fileData); S.source = "file"; return { ok: true }; }
    return { ok: false, error: fileErr };
  };

  /** Save current content to this browser. Returns false if storage is full. */
  S.save = () => {
    if (S.remote) {
      try { ls.set(PENDING, JSON.stringify(S.data)); } catch (_) {}
      S.source = "server";
      S.emit();
      S.pushSoon();
      return true;
    }
    try {
      ls.set(KEY, JSON.stringify(S.data));
      ls.set(META, JSON.stringify({ savedAt: new Date().toISOString(), baseHash: S.baseHash || S.fileHash || null }));
      S.source = "browser";
      S.emit();
      return true;
    } catch (e) {
      K.toast("Browser storage is full. Export content.json now, then use smaller photos or put them in the images/ folder.", "error");
      return false;
    }
  };

  /* ---------- Platform: save to the server ---------- */
  let pushTimer = 0, retries = 0;
  S.onSync = (fn) => S.sync.listeners.push(fn);
  S.setSync = (state, extra = {}) => {
    S.sync.state = state;
    if (extra.at) S.sync.at = extra.at;
    S.sync.message = extra.message || "";
    S.sync.listeners.forEach((fn) => fn(S.sync));
  };
  S.pushSoon = (delay = 700) => {
    clearTimeout(pushTimer);
    S.setSync("saving");
    pushTimer = setTimeout(push, delay);
  };
  async function push() {
    const body = JSON.stringify(S.data);
    try {
      const r = await fetch("/api/portfolio", { method: "PUT", credentials: "same-origin", headers: { "content-type": "application/json", "x-ed242": "1" }, body });
      const j = await r.json().catch(() => ({}));
      if (r.ok) {
        retries = 0;
        if (JSON.stringify(S.data) === body) ls.del(PENDING);
        S.setSync("saved", { at: j.updatedAt || Date.now() });
        return;
      }
      if (r.status === 401) { S.setSync("signedout", { message: j.message }); return; }
      if (r.status === 400 || r.status === 413) { S.setSync("error", { message: j.message || "This change couldn't be saved." }); K.toast(j.message || "This change couldn't be saved.", "error"); return; }
      throw new Error("HTTP " + r.status);
    } catch (_) {
      retries++;
      S.setSync("retrying");
      clearTimeout(pushTimer);
      pushTimer = setTimeout(push, Math.min(30000, 3000 * retries));
    }
  }
  S.hasPending = () => !!ls.get(PENDING);
  window.addEventListener("beforeunload", (e) => {
    if (S.remote && ["saving", "retrying", "signedout"].includes(S.sync.state)) { e.preventDefault(); e.returnValue = ""; }
  });

  S.hasBackup = () => !!ls.get(BACKUP);
  S.restoreBackup = () => {
    const b = ls.get(BACKUP);
    if (!b) return false;
    try { S.data = S.normalise(JSON.parse(b)); } catch (_) { ls.del(BACKUP); return false; }
    S.baseHash = S.fileHash || null;
    ls.del(BACKUP);
    const ok = S.save();
    if (!ok) { try { ls.set(BACKUP, b); } catch (_) {} }
    return ok;
  };
  S.dropBackup = () => { ls.del(BACKUP); S.emit(); };

  S.savedAt = () => { try { return JSON.parse(ls.get(META) || "{}").savedAt || null; } catch (_) { return null; } };

  S.storageBytes = () => (ls.get(KEY) || "").length * 2; // UTF-16 ≈ 2 bytes per char

  S.discardBrowserEdits = () => {
    ls.del(KEY); ls.del(META);
    if (S.fileData) { S.data = structuredClone(S.fileData); S.source = "file"; }
    S.emit();
  };

  S.exportJson = () => {
    const out = structuredClone(S.data);
    // Keep the friendly instructions at the top of the exported file
    if (S.fileData && S.fileData._README && !out._README) out._README = S.fileData._README;
    const ordered = { _README: out._README, settings: out.settings, profile: out.profile, artworks: out.artworks, teaching: out.teaching, reflections: out.reflections, achievements: out.achievements, cv: out.cv };
    Object.keys(out).forEach((k) => { if (!(k in ordered)) ordered[k] = out[k]; });
    if (!ordered._README) delete ordered._README;
    const text = JSON.stringify(ordered, null, 2) + "\n";
    K.download("content.json", text);
    return text.length;
  };

  S.importText = (text) => {
    let obj;
    try { obj = JSON.parse(text); }
    catch (e) { const d = S.explainJsonError(text, e); throw new Error(`That file has a JSON mistake${d.line ? " near line " + d.line : ""}. ${d.hint}`); }
    if (!obj || typeof obj !== "object" || !obj.profile) throw new Error("That doesn't look like an e-Portfolio content.json (no 'profile' section found).");
    S.data = S.normalise(obj);
    return S.save();
  };

  /* ---------- Checklist progress (kept separately) ---------- */
  S.getChecks = () => { try { return JSON.parse(ls.get(CHECK) || "{}"); } catch (_) { return {}; } };
  S.setCheck = (id, val) => {
    const c = S.getChecks();
    if (val) c[id] = true; else delete c[id];
    try { ls.set(CHECK, JSON.stringify(c)); } catch (_) { K.toast("Could not save checklist progress in this browser.", "error"); }
  };

  /* ---------- Change listeners ---------- */
  S.on = (fn) => S.listeners.push(fn);
  S.emit = () => S.listeners.forEach((fn) => fn());

  /* ---------- Small CRUD helpers ---------- */
  /** path like "artworks" or "teaching.videos" */
  S.list = (path) => path.split(".").reduce((o, k) => o[k], S.data);
  S.upsert = (path, item) => {
    const arr = S.list(path);
    const i = arr.findIndex((x) => x.id === item.id);
    if (i >= 0) arr[i] = item; else arr.push(item);
    return S.save();
  };
  S.remove = (path, id) => {
    const arr = S.list(path);
    const i = arr.findIndex((x) => x.id === id);
    if (i >= 0) arr.splice(i, 1);
    return S.save();
  };
})();
