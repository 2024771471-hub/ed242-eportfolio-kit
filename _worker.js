/* =====================================================================
   ED242 e-Portfolio PLATFORM (Cloudflare Pages, advanced mode)
   ---------------------------------------------------------------------
   One site for the whole cohort:
     /                    home page: sign in, class directory
     /p/<name>/           a student's portfolio (the kit), public
     /auth/login          "Sign in with Google" (UiTM accounts only)
     /lecturer            lecturers' student list, by batch and semester
     /showcase            the home page's example button: goes straight to the site
                          owner's own portfolio (SHOWCASE_EMAIL, else the first
                          student in ADMIN_EMAILS); /p/demo/ if there is none
     /admin               list of all accounts (ADMIN_EMAILS only)
   Who can sign in (decided from the email every time someone signs in):
     STUDENT   matric number @student.uitm.edu.my, e.g. 2024123456@student.uitm.edu.my
               → gets their own portfolio and can edit it
     LECTURER  name @uitm.edu.my, e.g. aminah@uitm.edu.my
               → view-only: no portfolio, no Edit button, can't save anything,
                 plus the student list at /lecturer
     Anyone else can't sign in.
   Admins (ADMIN_EMAILS) can switch modes on the home page, /lecturer or /admin:
     Student mode   their own portfolio, editable (only if the admin is a student)
     Lecturer mode  view-only with the student list, exactly as a lecturer sees it
   Data:   D1 database  (binding name: DB)
   Photos: R2 bucket    (binding name: MEDIA)
   Settings (Cloudflare Pages → Settings → Variables and secrets):
     GOOGLE_CLIENT_ID       from Google Cloud Console (OAuth client)
     GOOGLE_CLIENT_SECRET   from Google Cloud Console (store as a Secret)
     ADMIN_EMAILS           e.g. you@student.uitm.edu.my,lecturer@uitm.edu.my
     STUDENT_DOMAINS        optional, default student.uitm.edu.my
     LECTURER_DOMAINS       optional, default uitm.edu.my
     SHOWCASE_EMAIL         optional, whose portfolio /showcase opens
     MEDIA_QUOTA_MB         optional, photo space per student (default 60)
   On GitHub Pages or a plain static host this file does nothing; the
   kit keeps working as a single static portfolio.
   ===================================================================== */

const RESERVED = new Set(["demo", "admin", "api", "auth", "media", "p", "assets", "images", "files", "hub", "www", "login", "logout", "settings", "new", "lecturer", "lecturers", "staff", "showcase"]);
const MATRIC_RE = /^\d{10}$/;        // UiTM matric numbers: 10 digits, starting with the intake year (2024123456)
const STAFF_SLUG = /^staff-/;          // lecturers get an internal placeholder address that never shows a portfolio
const ALLOWED_UPLOAD = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };
const MAX_CONTENT_BYTES = 700 * 1024;
const MAX_UPLOAD_BYTES = 6 * 1024 * 1024;
const SESSION_DAYS = 30;
const enc = new TextEncoder();

/* ---------------- small helpers ---------------- */
const now = () => Date.now();
const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64url = (s) => atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
const randomToken = (n = 32) => b64url(crypto.getRandomValues(new Uint8Array(n)));
const sha256 = async (s) => b64url(await crypto.subtle.digest("SHA-256", enc.encode(s)));
const isLocal = (url) => url.hostname === "localhost" || url.hostname === "127.0.0.1";

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra } });
}
function escHtml(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function page(title, bodyHtml, status = 200) {
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escHtml(title)}</title><link rel="icon" type="image/svg+xml" href="/assets/brand/favicon.svg">
<style>body{margin:0;font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#F5F5F7;color:#1D1D1F;display:grid;place-items:center;min-height:100vh;padding:24px;box-sizing:border-box}
main{max-width:520px;background:#fff;border-radius:20px;padding:36px;box-shadow:0 20px 50px -30px rgba(0,0,0,.35)}h1{font-size:1.6rem;margin:0 0 .5em}a.btn{display:inline-block;margin-top:12px;background:#4C2A85;color:#fff;text-decoration:none;padding:10px 20px;border-radius:999px}p{color:#424245}</style></head>
<body><main><img src="/assets/brand/logo-full-colour.svg" alt="ED242 e-Portfolio" width="48" height="48" style="display:block;margin:0 0 16px">${bodyHtml}</main></body></html>`;
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}
function parseCookies(req) {
  const out = {};
  (req.headers.get("cookie") || "").split(/;\s*/).forEach((p) => {
    const i = p.indexOf("=");
    if (i > 0) { try { out[p.slice(0, i)] = decodeURIComponent(p.slice(i + 1)); } catch (_) {} }
  });
  return out;
}
function setCookie(name, value, maxAge, url) {
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${url.protocol === "https:" ? "; Secure" : ""}`;
}
function cfg(env) {
  const list = (v, d) => String(v || d || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  return {
    studentDomains: list(env.STUDENT_DOMAINS, "student.uitm.edu.my"),
    lecturerDomains: list(env.LECTURER_DOMAINS, "uitm.edu.my"),
    admins: list(env.ADMIN_EMAILS, ""),
    showcase: list(env.SHOWCASE_EMAIL, ""),
    quota: Math.max(5, Number(env.MEDIA_QUOTA_MB) || 60) * 1024 * 1024,
  };
}
/** Student or lecturer, from the email alone. */
function roleFor(email, env) {
  const c = cfg(env);
  const at = email.lastIndexOf("@");
  const local = email.slice(0, at), domain = email.slice(at + 1);
  if (c.studentDomains.includes(domain)) return MATRIC_RE.test(local) ? { role: "student", matric: local } : { error: "student" };
  if (c.lecturerDomains.includes(domain)) return /^[a-z][a-z0-9._-]*$/.test(local) ? { role: "lecturer", matric: null } : { error: "lecturer" };
  return { error: "domain" };
}
/** Intake year from the matric number (2024123456 → "2024"). */
function batchOf(matric) {
  const y = String(matric || "").slice(0, 4);
  return /^20\d\d$/.test(y) ? y : null;
}
const isLecturer = (u) => !!u && u.role === "lecturer";
const canViewStudents = (u, env) => !!u && (u.role === "lecturer" || cfg(env).admins.includes(u.email));

/** Only redirect inside this site after sign-in. */
function safeNext(n) {
  return typeof n === "string" && /^\/(?!\/)[A-Za-z0-9\-._~/?=&%#]*$/.test(n) ? n : "";
}
/** Requests that change data must come from this site's own pages. */
function sameOrigin(req) {
  const url = new URL(req.url);
  const origin = req.headers.get("origin");
  if (origin) return origin === url.origin;
  return (req.headers.get("sec-fetch-site") || "same-origin") === "same-origin";
}
async function assetFetch(env, origin, path) {
  let res = await env.ASSETS.fetch(new URL(path, origin));
  for (let i = 0; i < 3 && res.status >= 300 && res.status < 400 && res.headers.get("location"); i++) {
    res = await env.ASSETS.fetch(new URL(res.headers.get("location"), origin));
  }
  return res;
}

/* ---------------- database ---------------- */
let schemaReady = null;
function ensureSchema(env) {
  if (!env.DB) throw new Error("NO_DB");
  if (!schemaReady) {
    schemaReady = env.DB.batch([
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT, slug TEXT UNIQUE NOT NULL,
        created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, listed INTEGER NOT NULL DEFAULT 0, disabled INTEGER NOT NULL DEFAULT 0)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS portfolios (user_id TEXT PRIMARY KEY, content TEXT NOT NULL, updated_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS media (key TEXT PRIMARY KEY, user_id TEXT NOT NULL, bytes INTEGER NOT NULL, type TEXT, created_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_media_user ON media(user_id)`),
      env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)`),
    ]).then(async () => {
      // Added for lecturer accounts: older databases get the new columns once
      const { results } = await env.DB.prepare("PRAGMA table_info(users)").all();
      const have = new Set(results.map((r) => r.name));
      const add = [];
      if (!have.has("role")) add.push(env.DB.prepare("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'student'"));
      if (!have.has("matric")) add.push(env.DB.prepare("ALTER TABLE users ADD COLUMN matric TEXT"));
      if (!have.has("google_picture")) add.push(env.DB.prepare("ALTER TABLE users ADD COLUMN google_picture TEXT"));
      if (!have.has("prefs")) add.push(env.DB.prepare("ALTER TABLE users ADD COLUMN prefs TEXT"));
      const ses = await env.DB.prepare("PRAGMA table_info(sessions)").all();
      if (!ses.results.some((r) => r.name === "act_as")) add.push(env.DB.prepare("ALTER TABLE sessions ADD COLUMN act_as TEXT"));
      if (add.length) await env.DB.batch(add);
      // Semester check-in (Dec 2026). The first time this column is added:
      //  - every student who had signed up by then is counted as confirmed (no pop-up for them)
      //  - the starter default left everyone on Semester 1; that class is really in Semester 6
      if (!have.has("semester_confirmed")) {
        let added = true;
        try { await env.DB.prepare("ALTER TABLE users ADD COLUMN semester_confirmed INTEGER NOT NULL DEFAULT 0").run(); }
        catch (e) { if (/duplicate column/i.test(String(e && e.message))) added = false; else throw e; }
        if (added) {
          await env.DB.batch([
            env.DB.prepare(`UPDATE portfolios SET content = json_set(content, '$.profile.currentSemester',
                 CASE json_type(content, '$.profile.currentSemester') WHEN 'text' THEN '6' ELSE 6 END)
               WHERE json_valid(content) AND CAST(json_extract(content, '$.profile.currentSemester') AS INTEGER) = 1
                 AND user_id IN (SELECT id FROM users WHERE role = 'student')`),
            env.DB.prepare("UPDATE users SET semester_confirmed = 1 WHERE role = 'student'"),
          ]);
        }
      }
    }).catch((e) => { schemaReady = null; throw e; });
  }
  return schemaReady;
}
async function currentUser(req, env) {
  const sid = parseCookies(req).sid;
  if (!sid) return null;
  const tokenHash = await sha256(sid);
  const row = await env.DB.prepare(
    "SELECT u.*, s.act_as AS act_as FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ? AND u.disabled = 0"
  ).bind(tokenHash, now()).first();
  if (!row) return null;
  // Admins can choose to use the site as a student or as a lecturer (per sign-in).
  // The chosen mode is the role everything else checks, so Lecturer mode is truly view-only.
  row.tokenHash = tokenHash;
  row.realRole = row.role || "student";
  row.isAdmin = cfg(env).admins.includes(row.email);
  row.canSwitch = row.isAdmin && row.realRole === "student";
  row.role = row.canSwitch && (row.act_as === "lecturer" || row.act_as === "student") ? row.act_as : row.realRole;
  return row;
}
function slugify(s) {
  return String(s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, " ").trim().split(/\s+/)
    .filter((w) => w && !["bin", "binti", "bt", "bte", "b", "al", "ap", "a", "l", "p", "anak", "ak"].includes(w))
    .slice(0, 2).join("-").slice(0, 30).replace(/-+$/, "");
}
/** UiTM Google accounts often show names in CAPITALS; turn them into Title Case. */
function niceName(n) {
  n = String(n || "").replace(/\s+/g, " ").trim().slice(0, 80);
  if (n && n === n.toUpperCase() && /[A-Z]/.test(n)) {
    n = n.toLowerCase()
      .replace(/(^|[\s\-'‘’(/.])([a-z])/g, (m, a, b) => a + b.toUpperCase())
      .replace(/\b(Bin|Binti|Bt|Bte|Anak|Ak)\b/g, (w) => w.toLowerCase())
      .replace(/\bA\/(L|P)\b/g, (w) => w.toLowerCase());
  }
  return n;
}
async function uniqueSlug(env, name, email) {
  let base = slugify(name) || slugify(email.split("@")[0].replace(/\d+/g, "")) || "student";
  if (base.length < 3) base = `${base}-portfolio`;
  for (let i = 1; i < 200; i++) {
    const s = i === 1 ? base : `${base}-${i}`;
    if (RESERVED.has(s)) continue;
    const hit = await env.DB.prepare("SELECT 1 FROM users WHERE slug = ?").bind(s).first();
    if (!hit) return s;
  }
  return `${base}-${randomToken(4).toLowerCase().replace(/[^a-z0-9]/g, "")}`;
}
/** The Google account photo from the sign-in, sized for tiles. Only Google's own image host is accepted. */
function googlePicture(pic, url, env) {
  pic = String(pic || "");
  if (/^https:\/\/[a-z0-9-]+\.googleusercontent\.com\/[^\s"'<>\\]+$/i.test(pic)) return pic.replace(/=s\d+(-[a-z0-9-]+)?$/i, "=s256-c");
  if (isLocal(url) && env.DEV_GOOGLE_TOKEN_URL && /^http:\/\/127\.0\.0\.1:\d+\/[\w./-]+$/.test(pic)) return pic; // local testing only
  return null;
}

/** Viewing preferences kept per account (e.g. a lecturer's theme picks). Theme ids are checked loosely so
 *  themes added later need no server change; the page ignores ids it doesn't know. */
const PREF_KEYS = { viewTheme: /^[a-z0-9-]{0,30}$/, listTheme: /^[a-z0-9-]{0,30}$/ };
function prefsOf(user) {
  let p = {};
  try { p = JSON.parse((user && user.prefs) || "{}") || {}; } catch (_) {}
  const out = {};
  for (const k of Object.keys(PREF_KEYS)) out[k] = typeof p[k] === "string" && PREF_KEYS[k].test(p[k]) ? p[k] : "";
  return out;
}
async function apiPrefs(req, env, user) {
  let body = {};
  try { body = await req.json(); } catch (_) { return json({ error: "bad_json" }, 400); }
  const prefs = prefsOf(user);
  for (const [k, re] of Object.entries(PREF_KEYS)) {
    if (!(k in body)) continue;
    if (typeof body[k] !== "string" || !re.test(body[k])) return json({ error: "bad_value", message: "That choice isn't valid." }, 400);
    prefs[k] = body[k];
  }
  await env.DB.prepare("UPDATE users SET prefs = ? WHERE id = ?").bind(JSON.stringify(prefs), user.id).run();
  return json({ ok: true, prefs });
}

async function starterContent(env, origin, name, email) {
  let data = {};
  try { data = await (await assetFetch(env, origin, "/starter.json")).json(); } catch (_) {}
  data.settings = Object.assign({ theme: "clean" }, data.settings, { siteTitle: `${name} · ED242 e-Portfolio` });
  // Semester stays blank until the student picks it in the first-sign-in check-in
  data.profile = Object.assign({}, data.profile, { name, email, currentSemester: "" });
  return JSON.stringify(data);
}

/* ---------------- Google sign-in ---------------- */
async function authLogin(req, env, url) {
  if (!env.GOOGLE_CLIENT_ID) return page("Sign-in not set up", "<h1>Sign-in isn't set up yet</h1><p>The site owner still needs to add <code>GOOGLE_CLIENT_ID</code> in Cloudflare.</p>", 500);
  const state = randomToken(16);
  const verifier = randomToken(32);
  const next = safeNext(url.searchParams.get("next") || "");
  const p = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: `${url.origin}/auth/callback`,
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: await sha256(verifier),
    code_challenge_method: "S256",
    prompt: "select_account",
  });
  const domains = cfg(env).studentDomains.concat(cfg(env).lecturerDomains);
  if (domains.length === 1) p.set("hd", domains[0]);
  const authUrl = (isLocal(url) && env.DEV_GOOGLE_AUTH_URL) || "https://accounts.google.com/o/oauth2/v2/auth";
  const h = new Headers({ location: `${authUrl}?${p}` });
  h.append("set-cookie", setCookie("oauth", JSON.stringify({ state, verifier, next }), 600, url));
  return new Response(null, { status: 302, headers: h });
}

async function authCallback(req, env, url) {
  const c = cfg(env);
  const fail = (msg) => page("Sign-in problem", `<h1>Couldn't sign you in</h1><p>${msg}</p><a class="btn" href="/">Back to the home page</a>`, 400);
  let ck = null;
  try { ck = JSON.parse(parseCookies(req).oauth || "null"); } catch (_) {}
  if (url.searchParams.get("error")) return fail("Sign-in was cancelled.");
  if (!ck || !url.searchParams.get("code") || url.searchParams.get("state") !== ck.state) return fail("The sign-in link expired. Please try again.");

  const tokenUrl = (isLocal(url) && env.DEV_GOOGLE_TOKEN_URL) || "https://oauth2.googleapis.com/token";
  const tr = await fetch(tokenUrl, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code: url.searchParams.get("code"),
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET || "",
      redirect_uri: `${url.origin}/auth/callback`,
      grant_type: "authorization_code",
      code_verifier: ck.verifier,
    }),
  });
  const tok = await tr.json().catch(() => ({}));
  if (!tr.ok || !tok.id_token) return fail("Google didn't confirm the sign-in. Please try again.");

  // The ID token came straight from Google's token endpoint over HTTPS, so its contents
  // can be trusted without a signature check (OpenID Connect Core 3.1.3.7). We still
  // check who it was issued to, when it expires, and the email domain.
  let claims;
  try { claims = JSON.parse(fromB64url(tok.id_token.split(".")[1])); } catch (_) { return fail("Google's reply couldn't be read."); }
  const issuerOk = ["https://accounts.google.com", "accounts.google.com"].includes(claims.iss) || (isLocal(url) && env.DEV_GOOGLE_TOKEN_URL);
  if (!issuerOk || claims.aud !== env.GOOGLE_CLIENT_ID || !(claims.exp * 1000 > now())) return fail("This sign-in wasn't valid. Please try again.");
  const email = String(claims.email || "").toLowerCase();
  const allDomains = c.studentDomains.concat(c.lecturerDomains);
  const who = roleFor(email, env);
  if (!claims.email_verified || who.error || (claims.hd && !allDomains.includes(String(claims.hd).toLowerCase()))) {
    const sd = escHtml(c.studentDomains[0] || "student.uitm.edu.my"), ld = escHtml(c.lecturerDomains[0] || "uitm.edu.my");
    if (who.error === "student") return fail(`Students sign in with their <strong>matric number</strong> email, for example <strong>2024123456@${sd}</strong>.`);
    if (who.error === "lecturer") return fail(`Lecturers sign in with their staff email, for example <strong>name@${ld}</strong>.`);
    return fail(`Please sign in with your UiTM email: <strong>matric number@${sd}</strong> for students, or <strong>name@${ld}</strong> for lecturers.`);
  }

  await ensureSchema(env);
  let user = await env.DB.prepare("SELECT * FROM users WHERE email = ?").bind(email).first();
  let isNew = false;
  if (user && user.disabled) return fail("This account has been switched off. Please contact your lecturer.");
  const name = niceName(claims.name || email.split("@")[0]);
  const t = now();
  if (!user) {
    isNew = true;
    const id = crypto.randomUUID();
    if (who.role === "student") {
      const slug = await uniqueSlug(env, name, email);
      await env.DB.batch([
        env.DB.prepare("INSERT INTO users (id, email, name, slug, role, matric, created_at, updated_at) VALUES (?, ?, ?, ?, 'student', ?, ?, ?)").bind(id, email, name, slug, who.matric, t, t),
        env.DB.prepare("INSERT INTO portfolios (user_id, content, updated_at) VALUES (?, ?, ?)").bind(id, await starterContent(env, url.origin, name, email), t),
      ]);
      user = { id, email, name, slug, role: "student" };
    } else {
      // Lecturers: an account to sign in with, but no portfolio of their own
      const slug = `staff-${id.replace(/-/g, "").slice(0, 12)}`;
      await env.DB.prepare("INSERT INTO users (id, email, name, slug, role, matric, created_at, updated_at) VALUES (?, ?, ?, ?, 'lecturer', NULL, ?, ?)").bind(id, email, name, slug, t, t).run();
      user = { id, email, name, slug, role: "lecturer" };
    }
  } else if (user.role !== who.role || (user.matric || null) !== who.matric) {
    // The email decides the role every time (e.g. an older account made before lecturer accounts existed)
    const ups = [env.DB.prepare("UPDATE users SET role = ?, matric = ? WHERE id = ?").bind(who.role, who.matric, user.id)];
    if (who.role === "student") {
      const has = await env.DB.prepare("SELECT 1 FROM portfolios WHERE user_id = ?").bind(user.id).first();
      if (!has) ups.push(
        env.DB.prepare("INSERT INTO portfolios (user_id, content, updated_at) VALUES (?, ?, ?)").bind(user.id, await starterContent(env, url.origin, user.name || name, email), t),
        env.DB.prepare("UPDATE users SET semester_confirmed = 0 WHERE id = ?").bind(user.id));
      if (STAFF_SLUG.test(user.slug)) {
        user.slug = await uniqueSlug(env, user.name || name, email);
        ups.push(env.DB.prepare("UPDATE users SET slug = ? WHERE id = ?").bind(user.slug, user.id));
      }
    } else if (user.listed) {
      ups.push(env.DB.prepare("UPDATE users SET listed = 0 WHERE id = ?").bind(user.id));
    }
    await env.DB.batch(ups);
    user.role = who.role;
  }
  const sid = randomToken(32);
  await env.DB.batch([
    // Keep the Google account photo current: lecturers' student tiles use it when there's no profile photo
    env.DB.prepare("UPDATE users SET google_picture = ? WHERE id = ?").bind(googlePicture(claims.picture, url, env), user.id),
    env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(now()),
    env.DB.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").bind(await sha256(sid), user.id, now() + SESSION_DAYS * 86400e3),
  ]);
  // Lecturers go to their student list (or back to the page they came from);
  // new students land in their fresh portfolio with a welcome.
  const next = ck.next || "";
  let dest;
  if (user.role === "lecturer") dest = /^\/(p\/|lecturer\/?$|admin\/?$)/.test(next) ? next : "/lecturer";
  else if (isNew && !/^\/admin\/?$/.test(next)) dest = `/p/${user.slug}/?edit&welcome=1#/home`;
  else dest = next && !/^\/lecturer/.test(next) ? next : `/p/${user.slug}/?edit#/home`;
  const h = new Headers({ location: dest });
  h.append("set-cookie", setCookie("sid", sid, SESSION_DAYS * 86400, url));
  h.append("set-cookie", setCookie("oauth", "", 0, url));
  return new Response(null, { status: 302, headers: h });
}

async function authLogout(req, env, url) {
  const sid = parseCookies(req).sid;
  if (sid && env.DB) await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(sid)).run();
  const h = new Headers({ location: "/" });
  h.append("set-cookie", setCookie("sid", "", 0, url));
  return new Response(null, { status: 303, headers: h });
}

/* ---------------- portfolio pages ---------------- */
async function portfolioPage(req, env, url, slug) {
  let owner = false, me = null, needsSemester = false;
  if (slug !== "demo") {
    const exists = await env.DB.prepare("SELECT slug FROM users WHERE slug = ? AND disabled = 0 AND role = 'student'").bind(slug).first();
    if (!exists) return page("Portfolio not found", `<h1>No portfolio here</h1><p>There's no ED242 e-Portfolio at <strong>/p/${escHtml(slug)}/</strong>. The address may have changed.</p><a class="btn" href="/">Browse the class directory</a>`, 404);
  }
  const user = await currentUser(req, env);
  if (user) {
    me = { name: user.name, email: user.email, slug: user.slug, role: user.role || "student", canSwitch: !!user.canSwitch, admin: !!user.isAdmin, listed: !!user.listed, viewTheme: prefsOf(user).viewTheme };
    owner = !isLecturer(user) && user.slug === slug;
    needsSemester = owner && !user.semester_confirmed;
  }
  const boot = JSON.stringify({ slug, owner, me, needsSemester, demo: slug === "demo", loginUrl: `/auth/login?next=${encodeURIComponent(`/p/${slug}/`)}` }).replace(/</g, "\\u003c");
  const base = await assetFetch(env, url.origin, "/");
  const res = new HTMLRewriter()
    .on("head", { element(el) { el.prepend(`<script>window.ED242_PLATFORM=${boot};</script>`, { html: true }); } })
    .transform(base);
  const headers = new Headers(res.headers);
  headers.set("cache-control", "no-store");
  headers.set("x-robots-tag", "noindex");
  return new Response(res.body, { status: 200, headers });
}

async function portfolioContent(req, env, url, slug) {
  if (slug === "demo") return assetFetch(env, url.origin, "/content.json");
  const row = await env.DB.prepare("SELECT p.content FROM portfolios p JOIN users u ON u.id = p.user_id WHERE u.slug = ? AND u.disabled = 0 AND u.role = 'student'").bind(slug).first();
  if (!row) return json({ error: "not found" }, 404);
  return new Response(row.content, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}

/** The home page's example portfolio: the site owner's own, live. */
async function showcaseRedirect(env, url) {
  const c = cfg(env);
  for (const email of c.showcase.concat(c.admins)) {
    const row = await env.DB.prepare("SELECT slug FROM users WHERE email = ? AND role = 'student' AND disabled = 0").bind(email).first();
    if (row) return new Response(null, { status: 302, headers: { location: `${url.origin}/p/${row.slug}/`, "cache-control": "no-store" } });
  }
  return new Response(null, { status: 302, headers: { location: `${url.origin}/p/demo/`, "cache-control": "no-store" } });
}

/* ---------------- API ---------------- */
async function apiSave(req, env, user) {
  const text = await req.text();
  if (text.length > MAX_CONTENT_BYTES) return json({ error: "too_large", message: "Your portfolio text is too large. Upload photos instead of pasting them." }, 413);
  let data;
  try { data = JSON.parse(text); } catch (_) { return json({ error: "bad_json" }, 400); }
  if (!data || typeof data !== "object" || Array.isArray(data) || typeof data.profile !== "object") return json({ error: "bad_shape" }, 400);
  const t = now();
  await env.DB.batch([
    env.DB.prepare("UPDATE portfolios SET content = ?, updated_at = ? WHERE user_id = ?").bind(JSON.stringify(data), t, user.id),
    env.DB.prepare("UPDATE users SET updated_at = ? WHERE id = ?").bind(t, user.id),
  ]);
  return json({ ok: true, updatedAt: t });
}

/** The first-sign-in semester check-in: sets profile.currentSemester and marks it confirmed. */
async function apiSemester(req, env, user) {
  let body = {};
  try { body = await req.json(); } catch (_) { return json({ error: "bad_json" }, 400); }
  const n = Number(body.semester);
  if (!Number.isInteger(n) || n < 1 || n > 8) return json({ error: "bad_semester", message: "Pick a semester from 1 to 8." }, 400);
  const row = await env.DB.prepare("SELECT content FROM portfolios WHERE user_id = ?").bind(user.id).first();
  if (!row) return json({ error: "no_portfolio" }, 404);
  let data;
  try { data = JSON.parse(row.content); } catch (_) { return json({ error: "bad_json" }, 500); }
  data.profile = data.profile && typeof data.profile === "object" ? data.profile : {};
  data.profile.currentSemester = String(n);
  const t = now();
  await env.DB.batch([
    env.DB.prepare("UPDATE portfolios SET content = ?, updated_at = ? WHERE user_id = ?").bind(JSON.stringify(data), t, user.id),
    env.DB.prepare("UPDATE users SET semester_confirmed = 1, updated_at = ? WHERE id = ?").bind(t, user.id),
  ]);
  return json({ ok: true, semester: n });
}

async function apiAccount(req, env, user) {
  let body = {};
  try { body = await req.json(); } catch (_) { return json({ error: "bad_json" }, 400); }
  const updates = [];
  if (typeof body.listed === "boolean") updates.push(env.DB.prepare("UPDATE users SET listed = ? WHERE id = ?").bind(body.listed ? 1 : 0, user.id));
  let slug = user.slug;
  if (typeof body.slug === "string" && body.slug !== user.slug) {
    slug = body.slug.trim().toLowerCase();
    if (!/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/.test(slug) || slug.includes("--")) return json({ error: "bad_slug", message: "Use 3–40 lowercase letters, numbers and single hyphens." }, 400);
    if (RESERVED.has(slug) || STAFF_SLUG.test(slug)) return json({ error: "taken", message: "That address is reserved. Try another." }, 409);
    const hit = await env.DB.prepare("SELECT 1 FROM users WHERE slug = ?").bind(slug).first();
    if (hit) return json({ error: "taken", message: "Someone already has that address. Try another." }, 409);
    updates.push(env.DB.prepare("UPDATE users SET slug = ? WHERE id = ?").bind(slug, user.id));
  }
  if (updates.length) await env.DB.batch(updates);
  const u = await env.DB.prepare("SELECT slug, listed FROM users WHERE id = ?").bind(user.id).first();
  return json({ ok: true, slug: u.slug, listed: !!u.listed });
}

async function apiUpload(req, env, user) {
  if (!env.MEDIA) return json({ error: "no_storage", message: "Photo storage (R2) isn't connected yet." }, 503);
  const type = (req.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  const ext = ALLOWED_UPLOAD[type];
  if (!ext) return json({ error: "bad_type", message: "Please upload a JPG, PNG, WEBP or GIF image." }, 415);
  const buf = await req.arrayBuffer();
  if (!buf.byteLength) return json({ error: "empty" }, 400);
  if (buf.byteLength > MAX_UPLOAD_BYTES) return json({ error: "too_large", message: "That photo is too large (max 6 MB)." }, 413);
  const used = await env.DB.prepare("SELECT COALESCE(SUM(bytes), 0) AS b FROM media WHERE user_id = ?").bind(user.id).first();
  if (used.b + buf.byteLength > cfg(env).quota) return json({ error: "quota", message: `Your photo space is full (${Math.round(cfg(env).quota / 1048576)} MB). Ask your lecturer for more.` }, 413);
  const key = `u/${user.id.slice(0, 8)}/${randomToken(12)}.${ext}`;
  await env.MEDIA.put(key, buf, { httpMetadata: { contentType: type, cacheControl: "public, max-age=31536000, immutable" } });
  await env.DB.prepare("INSERT INTO media (key, user_id, bytes, type, created_at) VALUES (?, ?, ?, ?, ?)").bind(key, user.id, buf.byteLength, type, now()).run();
  return json({ ok: true, url: `/media/${key}`, bytes: buf.byteLength, usedBytes: used.b + buf.byteLength });
}

async function serveMedia(env, key) {
  if (!env.MEDIA || !/^u\/[a-f0-9]{8}\/[A-Za-z0-9_-]{8,}\.(jpg|png|webp|gif)$/.test(key)) return new Response("Not found", { status: 404 });
  const obj = await env.MEDIA.get(key);
  if (!obj) return new Response("Not found", { status: 404 });
  const type = (obj.httpMetadata && obj.httpMetadata.contentType) || "application/octet-stream";
  if (!ALLOWED_UPLOAD[type]) return new Response("Not found", { status: 404 });
  return new Response(obj.body, {
    headers: {
      "content-type": type,
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; sandbox",
      etag: obj.httpEtag,
    },
  });
}

function summary(contentText) {
  try {
    const d = JSON.parse(contentText);
    const arts = Array.isArray(d.artworks) ? d.artworks : [];
    const feat = arts.find((a) => a && a.featured && a.image) || arts.find((a) => a && a.image);
    return {
      tagline: (d.profile && d.profile.tagline) || "",
      photo: (d.profile && d.profile.photo) || "",
      cover: feat ? feat.image : "",
      semester: (d.profile && d.profile.currentSemester) || null,
      works: arts.length,
      reflections: Array.isArray(d.reflections) ? d.reflections.length : 0,
      teaching: d.teaching && typeof d.teaching === "object"
        ? ["lessonPlans", "teachingAids", "videos", "evidence"].reduce((n, k) => n + (Array.isArray(d.teaching[k]) ? d.teaching[k].length : 0), 0) : 0,
    };
  } catch (_) { return {}; }
}

async function apiDirectory(env) {
  const { results } = await env.DB.prepare(
    "SELECT u.name, u.slug, u.updated_at, p.content FROM users u JOIN portfolios p ON p.user_id = u.id WHERE u.listed = 1 AND u.disabled = 0 AND u.role = 'student' ORDER BY u.updated_at DESC LIMIT 1000"
  ).all();
  const list = results.map((r) => Object.assign({ name: r.name, slug: r.slug, updatedAt: r.updated_at }, summary(r.content)));
  return json({ portfolios: list });
}

async function apiAdminUsers(env) {
  const { results } = await env.DB.prepare(
    `SELECT u.name, u.email, u.slug, u.role, u.matric, u.listed, u.disabled, u.created_at, u.updated_at,
            (SELECT COALESCE(SUM(bytes),0) FROM media m WHERE m.user_id = u.id) AS media_bytes,
            p.content
       FROM users u LEFT JOIN portfolios p ON p.user_id = u.id ORDER BY u.created_at DESC`
  ).all();
  return json({
    users: results.map((r) => {
      const s = summary(r.content || "{}");
      return { name: r.name, email: r.email, slug: r.slug, role: r.role || "student", batch: batchOf(r.matric), semester: s.semester || null, listed: !!r.listed, disabled: !!r.disabled, createdAt: r.created_at, updatedAt: r.updated_at, mediaBytes: r.media_bytes, works: s.works || 0 };
    }),
  });
}

/** Every student who has signed in, for lecturers (and admins). Unlisted portfolios too:
 *  they are public by link anyway; the directory flag only controls the home page. */
async function apiLecturerStudents(env) {
  const { results } = await env.DB.prepare(
    `SELECT u.name, u.email, u.slug, u.matric, u.listed, u.created_at, u.updated_at, u.google_picture, p.content
       FROM users u JOIN portfolios p ON p.user_id = u.id
      WHERE u.role = 'student' AND u.disabled = 0 ORDER BY u.name COLLATE NOCASE`
  ).all();
  return json({
    students: results.map((r) => {
      const s = summary(r.content || "{}");
      const sem = Math.round(Number(s.semester));
      return {
        name: r.name, email: r.email, slug: r.slug, matric: r.matric || "", batch: batchOf(r.matric),
        semester: sem >= 1 && sem <= 8 ? sem : null, tagline: s.tagline || "", photo: s.photo || "", googlePhoto: r.google_picture || "", cover: s.cover || "",
        works: s.works || 0, reflections: s.reflections || 0, teaching: s.teaching || 0,
        listed: !!r.listed, createdAt: r.created_at, updatedAt: r.updated_at,
      };
    }),
  });
}

/* ---------------- router ---------------- */
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const path = url.pathname;
    const method = req.method;
    try {
      // Static files that are not part of the platform
      if (!/^\/($|p\/|auth\/|api\/|media\/|admin\/?$|lecturer\/?$|showcase\/?$)/.test(path)) return env.ASSETS.fetch(req);

      if (path.startsWith("/media/")) return serveMedia(env, decodeURIComponent(path.slice(7)));

      await ensureSchema(env);

      if (path === "/") return assetFetch(env, url.origin, "/hub.html");
      if (path === "/admin" || path === "/admin/") return assetFetch(env, url.origin, "/admin.html");
      if (path === "/lecturer" || path === "/lecturer/") return assetFetch(env, url.origin, "/lecturer.html");
      if (path === "/showcase" || path === "/showcase/") return showcaseRedirect(env, url);

      if (path === "/auth/login" && method === "GET") return authLogin(req, env, url);
      if (path === "/auth/callback" && method === "GET") return authCallback(req, env, url);
      if (path === "/auth/logout" && (method === "POST" || method === "GET")) {
        if (method === "POST" && !sameOrigin(req)) return json({ error: "forbidden" }, 403);
        return authLogout(req, env, url);
      }

      const pm = path.match(/^\/p\/([a-z0-9-]{2,40})(\/.*)?$/);
      if (pm) {
        const slug = pm[1], rest = pm[2];
        if (rest === undefined) return Response.redirect(`${url.origin}/p/${slug}/${url.search}`, 301);
        if (rest === "/" || rest === "/index.html") return portfolioPage(req, env, url, slug);
        if (rest === "/content.json") return portfolioContent(req, env, url, slug);
        if (/^\/(assets|images|files)\//.test(rest)) return env.ASSETS.fetch(new URL(rest, url.origin));
        return new Response("Not found", { status: 404 });
      }

      if (path.startsWith("/api/")) {
        if (path === "/api/directory" && method === "GET") return apiDirectory(env);
        const user = await currentUser(req, env);
        if (path === "/api/me") {
          if (!user) return json({ signedIn: false });
          const role = user.role || "student";
          return json({ signedIn: true, name: user.name, email: user.email, role, realRole: user.realRole, canSwitch: !!user.canSwitch,
            slug: user.realRole === "student" ? user.slug : null, batch: batchOf(user.matric), listed: !!user.listed, admin: !!user.isAdmin, prefs: prefsOf(user) });
        }
        if (method !== "GET" && (!sameOrigin(req) || req.headers.get("x-ed242") !== "1")) return json({ error: "forbidden" }, 403);
        if (!user) return json({ error: "signed_out", message: "Please sign in again." }, 401);
        if (path === "/api/lecturer/students" && method === "GET") {
          if (!canViewStudents(user, env)) return json({ error: "forbidden", message: "This list is for lecturers." }, 403);
          return apiLecturerStudents(env);
        }
        if (path === "/api/mode" && method === "POST") {
          if (!user.canSwitch) return json({ error: "forbidden", message: "Only admins with a student account can switch modes." }, 403);
          let body = {};
          try { body = await req.json(); } catch (_) {}
          if (body.mode !== "student" && body.mode !== "lecturer") return json({ error: "bad_mode" }, 400);
          await env.DB.prepare("UPDATE sessions SET act_as = ? WHERE token_hash = ?").bind(body.mode, user.tokenHash).run();
          return json({ ok: true, mode: body.mode, home: body.mode === "lecturer" ? "/lecturer" : `/p/${user.slug}/?edit#/home` });
        }
        // Viewing preferences only (never anyone's portfolio), so lecturers may save them too
        if (path === "/api/prefs" && method === "POST") return apiPrefs(req, env, user);
        // Everything below changes data: students only. Lecturer accounts are view-only.
        if (method !== "GET" && isLecturer(user)) return json({ error: "read_only", message: "Lecturer accounts are view-only." }, 403);
        if (path === "/api/portfolio" && method === "PUT") return apiSave(req, env, user);
        if (path === "/api/semester" && method === "POST") return apiSemester(req, env, user);
        if (path === "/api/account" && method === "PATCH") return apiAccount(req, env, user);
        if (path === "/api/upload" && method === "POST") return apiUpload(req, env, user);
        if (path === "/api/admin/users" && method === "GET") {
          if (!cfg(env).admins.includes(user.email)) return json({ error: "forbidden" }, 403);
          return apiAdminUsers(env);
        }
        return json({ error: "not_found" }, 404);
      }
      return new Response("Not found", { status: 404 });
    } catch (e) {
      if (e && e.message === "NO_DB") return page("Setup needed", "<h1>Almost there</h1><p>The database isn't connected yet. In Cloudflare, add a D1 binding called <code>DB</code> to this Pages project, then redeploy.</p>", 503);
      return page("Something went wrong", `<h1>Something went wrong</h1><p>Please try again in a moment.</p><p style="font-size:.8rem;color:#888">${escHtml(e && e.message)}</p>`, 500);
    }
  },
};
