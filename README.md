# ED242 e-Portfolio Kit

A free, ready-to-publish e-portfolio website for **Art & Design Education (ED242)** students at **UiTM Puncak Alam**.
Document your studio artwork, teaching practice, reflections and achievements from Semester 1 to 8, then publish it for free.

- **No coding needed.** Edit with forms in your browser, or change one text file (`content.json`).
- **Free hosting.** Works on Cloudflare Pages and GitHub Pages. No build step, no database, no monthly fees.
- **Or one shared site for the whole class** (section 10): students open one link, sign in with their UiTM Google account and their portfolio is created for them.
- **Phone & laptop friendly**, with a one-page **printable CV**.

---

## Contents

1. [What's inside](#1-whats-inside)
2. [Preview it on your computer](#2-preview-it-on-your-computer)
3. [Make it yours: two ways to edit](#3-make-it-yours-two-ways-to-edit)
4. [Adding your own photos](#4-adding-your-own-photos)
5. [Publish your portfolio (GitHub + Pages CMS)](#5-publish-your-portfolio-recommended-github--pages-cms)
6. [Quick alternative: Cloudflare Pages](#6-quick-alternative-cloudflare-pages-no-github)
7. [Before you share your link](#7-before-you-share-your-link)
8. [Troubleshooting](#8-troubleshooting)
9. [For lecturers & maintainers](#9-for-lecturers--maintainers)
10. [One shared site for the whole cohort (UiTM sign-in)](#10-one-shared-site-for-the-whole-cohort-uitm-sign-in)

---

## 1. What's inside

```
ed242-eportfolio-kit/
├─ index.html          ← the website (don't need to edit)
├─ content.json        ← ★ YOUR CONTENT: the only file you edit
├─ images/
│  ├─ profile/         ← your profile photo
│  ├─ artworks/        ← put your artwork photos here
│  ├─ teaching/        ← photos of teaching aids & evidence
│  └─ samples/         ← placeholder pictures (delete when you're done)
├─ assets/
│  ├─ css/style.css    ← colours & layout (optional to edit)
│  ├─ css/showcase.css ← Ink Showcase theme
│  ├─ css/clean.css    ← Clean Studio theme
│  ├─ css/customise.css← fonts, corners, motion + Customise page
│  ├─ js/              ← how the site works (don't need to edit)
│  └─ fonts/           ← Fraunces + Inter (self-hosted, free licence)
├─ .pages.yml          ← Pages CMS editing forms (leave as is)
├─ _headers            ← Cloudflare settings (leave as is)
├─ .nojekyll           ← GitHub Pages setting (leave as is)
└─ README.md           ← this guide
```

**The six pages**

| Page | What it shows |
|---|---|
| **About** | Profile photo, bio, artist & teaching philosophies, portfolio stats, 3-step quick start |
| **Studio Artwork** | Filter by Semester 1–8, course and 2D/3D; scrolling galleries; hover cards; large view |
| **Teaching Practice** | RPH lesson plans, ABM/BBM teaching aids, microteaching videos, practicum evidence + Privacy & Ethics Shield |
| **Reflections** | Kolb's 4-stage colour-coded reflections + 2 worked ED242 examples |
| **Achievements & CV** | Timeline + a printable A4 CV (Print → Save as PDF) |
| **User Guide** | 7 units, the File Name Generator and the Semester 1–8 checklist |

---

## 2. Preview it on your computer

> ⚠️ **Double-clicking `index.html` will not fully work.** Browsers block a page opened from your files from reading `content.json`. You'll see a message with a **Choose content.json…** button for a quick look, but use one of these for real work:

**Option A: VS Code (recommended, free)**
1. Install [Visual Studio Code](https://code.visualstudio.com/).
2. In VS Code, open the Extensions panel and install **Live Server** (by Ritwick Dey).
3. *File → Open Folder…* and choose the `ed242-eportfolio-kit` folder.
4. Right-click `index.html` → **Open with Live Server**. Your site opens in the browser and refreshes every time you save.

**Option B: Just publish it** (section 5 or 6) and edit on your live site.

---

## 3. Make it yours: two ways to edit

All your content lives in **one file: `content.json`**. You can change it in either of these ways.

### Way 1: Edit in the browser (easiest)

1. Open your site and click **Edit** (top right). Edit buttons appear on every page and a dark **editor bar** appears at the bottom.
2. Use **Edit profile**, **Add artwork**, **Add RPH**, **Add reflection** and the other buttons. Fill in the form and click **Save**.
3. Your changes are saved **in this browser only** for now. The editor bar shows **"Unsaved browser edits"** as a reminder.
4. When you're done, click **Export content.json**. A file downloads.
5. Replace the old `content.json` in your website folder with the new one, then re-publish (section 5 or 6).

> 💡 Browser edits stay on **that device and browser**. Editing on your phone won't appear on your laptop until you export and re-publish.
> 🔁 **Import** loads a `content.json` into the editor (e.g. to continue on another computer). **Discard browser edits** goes back to the published file.

### Way 2: Edit the file directly

Open `content.json` in VS Code, Notepad or GitHub's editor. Rules:

- Only change text **inside "double quotes"** on the right side of a colon: `"title": "Change this"`.
- Keep every comma, `[ ]` and `{ }` where it is. **The last item in a list has no comma after it.**
- To add an artwork, copy a whole `{ ... }` block, paste it after a comma, change the text and give it a new `"id"` (e.g. `"art-09"`).
- Lines starting with `"_help"` or `"_README"` are notes for you. The site ignores them.
- New paragraph inside a text? Type `\n\n`.

**Quick reference: one artwork**

```json
{
  "id": "art-09",
  "title": "Your artwork title",
  "year": 2026,
  "semester": 6,
  "course": "ADE612",
  "dimension": "2D",
  "medium": "Acrylic on canvas",
  "size": "60 × 45 cm",
  "image": "images/artworks/S6_ADE612_ART_Your-Title_2026-12-02_v01.jpg",
  "alt": "One sentence describing what the picture shows",
  "description": "A short paragraph about the work.",
  "featured": false
}
```

- `semester` is a number 1–8. `dimension` is `"2D"` or `"3D"`.
- `course` can be anything. Each new value automatically becomes a filter option.
- `featured: true` also lists the work under *Selected works* on your CV.

If you make a mistake, the site shows a box saying **"content.json has a mistake"** with the **line number** and a hint (usually a missing or extra comma). You can also paste the file into [jsonlint.com](https://jsonlint.com).

---

### Customise your look (themes, colour, font, motion)

Turn on **Edit**, then click **Customise** in the menu (or in the editor bar). Every change applies instantly across your whole site; click **Export content.json** to keep it.

| Setting | Options |
|---|---|
| **Theme** | **Gallery Minimal**: warm off-white, serif titles, a different subtle hover feel per page. **Ink Showcase**: dark ink and paper, torn-edge page transitions, full-screen sections, artwork spotlight, parallax cover. **Clean Studio**: bright product-page look with rounded cards, swipeable rows, an autoplay gallery with pause button and fade-ins as you scroll. |
| **Accent colour** | Theme default, UiTM purple, Ocean blue, Teal, Crimson, Forest, Charcoal, or any custom colour. Colours too light for white button text are darkened automatically so they stay readable (WCAG AA). |
| **Typeface** | Gallery (serif + sans), Modern (bold sans), Native (your device's own font), Classic (Georgia). |
| **Corners** | Sharp, Soft or Round. |
| **Motion** | Full, Subtle (moving shadows only) or Off. Visitors whose device asks for reduced motion always get Off. |

The same settings live in `content.json` under `"settings"` if you prefer editing the file (the `_help` line lists every allowed value).
**Ink Showcase** and **Clean Studio** feature your best works, so mark 3 to 5 artworks as `"featured": true`.
Want your own layered cover in Ink Showcase? Cut your artwork into transparent PNG layers, put them in `images/hero/`, and list them in `"showcaseHeroLayers"` (bigger `depth` = moves more).

## 4. Adding your own photos

You have two choices:

| | Upload in the Edit form | Put files in `images/` |
|---|---|---|
| How | Click **Upload photo** in any form | Copy photos into `images/artworks/` or `images/teaching/`, type the path in the form or in `content.json` |
| Pros | Fastest; photo is auto-resized (max 1600 px, JPG) | Keeps `content.json` small; best for many photos |
| Limit | Browser storage is about **5 MB** (roughly 20–40 photos) | Up to 1,000 files on Cloudflare drag-and-drop; 25 MB per file |

**Tips**
- Resize photos to about **1600–2000 px** on the long side before copying them into `images/`.
- Name files with the **File Name Generator** (User Guide → Unit 3), e.g. `S3_ADE111_ART_Daun-Sireh-Repeat_2025-04-12_v01.jpg`.
- Paths are **case-sensitive** online: `Photo.JPG` ≠ `photo.jpg`.
- When you're ready, delete the `images/samples/` folder and remove any sample entries from `content.json`.

**Videos**: upload to YouTube as **Unlisted** (or Google Drive, "Anyone with the link"), then paste the link into *Add video*. The player only loads when a visitor clicks Play.
**RPH PDFs**: upload to Google Drive/OneDrive, set sharing to "Anyone with the link can view", paste the link. Or put PDFs in a `files/` folder and link `files/your-rph.pdf`.

---

## 5. Publish your portfolio (recommended: GitHub + Pages CMS)

This gives you a free website **and** a proper editing screen: you sign in, fill in forms, upload photos, click Save, and your site updates by itself about a minute later. It works from any laptop or phone, and nothing is stored only in one browser.

**You need:** a free GitHub account (sign up at [github.com/signup](https://github.com/signup); a personal email is best, so you keep it after graduating).

**A. Get your own copy (once, about 5 minutes)**
1. Open the kit's GitHub page (link from your lecturer or course group) and click the green **Use this template** → **Create a new repository**.
2. Name it, for example `ed242-portfolio`. Choose **Public** (free GitHub Pages needs a public repository, so everything in it can be seen by anyone). Click **Create repository**.
3. In your new repository: **Settings** → **Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, **Branch** to `main` and the folder to `/ (root)`. Click **Save**.
4. Wait 1–2 minutes and refresh. Your address appears at the top, e.g. `https://your-username.github.io/ed242-portfolio/`.

**B. Edit with Pages CMS (every time)**
1. Go to [app.pagescms.org](https://app.pagescms.org) and **Sign in with GitHub**. Allow it to access your portfolio repository when asked.
2. Pick your repository. You'll see **My e-Portfolio** with sections for Look & settings, Profile, Studio artworks, Teaching practice, Reflections, Achievements and CV.
3. Change things in the forms. To add an artwork, open **Studio artworks** → **Add an entry**, fill it in and upload the photo (choose the `artworks` folder inside the image library to keep things tidy).
4. Click **Save**. Your site updates on its own about a minute later. Press **Ctrl + Shift + R** on your site if you still see the old version.

> 💡 You can still use the **Edit** button on your live site to try things out (for example on the Customise page). Those changes stay in that browser until you export. If you save something in Pages CMS later, your site shows the Pages CMS version and keeps the browser edits aside; Edit mode offers **Restore older browser edits** if you need them.
> 💡 Prefer not to use Pages CMS? Edit `content.json` directly on github.com (open it → ✏️ → **Commit changes**), or upload an exported `content.json` with **Add file → Upload files**.

## 6. Quick alternative: Cloudflare Pages (no GitHub)

Fastest way to get online. The trade-off: every update means exporting `content.json` and uploading your folder again.

**First time**
1. Create a free account at [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up).
2. Open **Workers & Pages** → **Create application** → **Get started** → **Drag and drop your files**.
3. Enter a project name (it becomes `your-name.pages.dev`), drag in your **whole site folder** (the one containing `index.html`), then click **Deploy site**.

**Updating later**
1. On your live site: **Edit** → make changes → **Export content.json**, and replace the old file in your folder.
2. In Cloudflare: **Workers & Pages** → your project → **Create a new deployment** → **Production** → drag the folder in again → **Save and Deploy**.

> Limits for drag-and-drop: **1,000 files** and **25 MiB per file**. Drag-and-drop projects can't be connected to GitHub later.

## 7. Before you share your link

- [ ] Replace **all** sample content (name, photo, artworks, CV) and delete `images/samples/`.
- [ ] Check the **Privacy & Ethics Shield** on the Teaching Practice page. No pupil faces, names or school documents.
- [ ] Use an email address you're happy to make public (or leave `"email": ""`).
- [ ] In `content.json`, set `"showEditButton": false` so visitors don't see the Edit button.
      You can still edit by adding `?edit` to your address, e.g. `https://aina-ed242.pages.dev/?edit`.
- [ ] Open your site on a phone and a laptop. Print your CV (**Achievements & CV → Print / Save as PDF**, choose A4, turn off "Headers and footers").

> Visitors **cannot** change your published site. The Edit button only changes things in *their own* browser, and nothing is sent anywhere.

---

## 8. Troubleshooting

| Problem | Fix |
|---|---|
| "Open this site through a web address" | You double-clicked `index.html`. Use Live Server (section 2) or publish. |
| "content.json has a mistake" | Go to the line number shown. Usually a missing comma at the end of the line before it, or an extra comma after the last item. |
| My changes disappeared | Browser edits are per-device. Did you **Export** and replace `content.json`? Check you're on the same browser. |
| "Browser storage is full" | Export now. Then move photos into `images/` and type their paths instead of uploading. |
| Image doesn't show online | Check the path spelling and capital letters exactly match the file name. |
| Old content still showing after re-publishing | Hard refresh: **Ctrl + Shift + R** (Windows) or **Cmd + Shift + R** (Mac). Or click **Discard browser edits** if you have old edits in this browser. |
| Video says unavailable | Set YouTube video to **Unlisted** (not Private), or Drive sharing to "Anyone with the link". |
| CV prints on 2 pages | Shorten long entries, or set fewer achievements to `"showOnCV": true`. |

---

## 9. For lecturers & maintainers

**Set up the kit for your cohort (one-time)**
1. Create a GitHub repository called `ed242-eportfolio-kit` and upload every file from this folder, **including the hidden files** `.pages.yml` and `.nojekyll` (on github.com: **Add file → Upload files**; check afterwards that `.pages.yml` is listed. If it isn't, use **Add file → Create new file**, name it `.pages.yml` and paste its contents).
2. Repository **Settings** → **General** → tick **Template repository**. The green **Use this template** button now appears.
3. Turn on GitHub Pages for the kit repository too (section 5, step A3). That page is your live demo; keep the sample student in it so people can see every feature.
4. Share two links with students: the **demo site** and the **kit repository** (for "Use this template"). Point them to sections 5 and 7 of this README.
5. Collect students' portfolio links (e.g. a Google Form) to build a class showcase page.

**Customising**
- **Semester checklist, guide units, worked examples:** `assets/js/guide-data.js` (plain text inside quotes; each checklist item needs a unique `id`).
- **Colours & fonts:** the variables at the top of `assets/css/style.css` (`--canvas`, `--purple`, `--gold`, Kolb colours).
- **Content structure:** `content.json` (missing sections are filled in automatically, so older files keep working).

**Technical notes**
- Plain HTML/CSS/JavaScript, no build step and no dependencies. Fonts are self-hosted (SIL Open Font Licence), so the site makes no third-party requests except for video embeds/thumbnails when a visitor chooses to play a video.
- Hash routing (`#/studio`), so it works on any static host without redirect rules.
- Browser edits are stored in `localStorage` under `ed242-kit:content:v1`; checklist progress under `ed242-kit:checklist:v1`.
- All content is HTML-escaped before display, and links are limited to `http(s)`, `mailto`, relative paths and image data URLs.
- Tested in Chrome at 1366 px and 390 px: no console errors, axe-core WCAG 2.1 AA checks pass on every page, keyboard-accessible modals/tabs/accordions, prints a one-page A4 CV.

**Licence**: Code MIT (see `LICENSE`). Fonts: Fraunces and Inter, SIL Open Font Licence 1.1 (`assets/fonts/LICENSE-OFL.txt`). Sample artworks are generated placeholders, free to reuse.

---

## 10. One shared site for the whole cohort (UiTM sign-in)

Instead of every student publishing their own copy, you can run **one site** on Cloudflare (free tier):

- Students open one link (e.g. `https://ed242-portfolios.pages.dev`), click **Sign in with your UiTM Google account**, and their portfolio is created at `/p/their-name/`, already in Edit mode.
- Every change saves automatically to Cloudflare. Photos are uploaded to Cloudflare R2 (10 GB free; ~60 MB per student by default).
- Who can sign in is decided from the email, every time someone signs in:

  | Email | Role | What they can do |
  |---|---|---|
  | matric number `@student.uitm.edu.my` (e.g. `2024123456@student.uitm.edu.my`) | **Student** | Gets their own portfolio, edits it, chooses whether it's listed in the class directory |
  | name `@uitm.edu.my` (e.g. `aminah@uitm.edu.my`) | **Lecturer** | View-only: no portfolio of their own, no Edit button, can't save or upload anything. Gets the **student list** at `/lecturer` |
  | anything else (including `@student.uitm.edu.my` emails that aren't a matric number) | — | Can't sign in |

- Everyone can view any portfolio by its link. Only its student can change it.
- The home page has a **class directory** (students choose whether to be listed). Lecturers get a **student list** (`/lecturer`) of every student who has signed in, sorted into Semester 1–8 and filterable by batch, with search and a CSV download. Admins also get `/admin`, a list of every account.
- The same files still work on GitHub Pages as a single static portfolio; the platform parts simply switch off.

**Files that make up the platform:** `_worker.js` (server), `hub.html` (home page), `lecturer.html` (lecturers' student list), `admin.html`, `starter.json` (what a new portfolio starts with) and `assets/js/platform.js`.

### One-time setup (about 30 minutes)

**A. Put the files on GitHub.** Upload this folder to a GitHub repository (section 9, step 1).

**B. Cloudflare: database and photo storage.** In the Cloudflare dashboard:
1. **Storage & Databases → D1 → Create database**, name it `ed242-portfolios-db`.
2. **R2 Object Storage**: enable R2 (Cloudflare asks for a card even on the free plan; you're not charged under 10 GB), then **Create bucket** `ed242-portfolios-media`.

**C. Cloudflare: the site.** **Workers & Pages → Create → Pages → Connect to Git**, pick the repository, leave the build command empty and the output directory as `/`, then **Save and Deploy**. After it deploys, open the project's **Settings**:
1. **Bindings → Add**: a *D1 database* binding named `DB` → `ed242-portfolios-db`, and an *R2 bucket* binding named `MEDIA` → `ed242-portfolios-media`.
2. **Variables and secrets → Add** (Production):

| Name | Type | Value |
|---|---|---|
| `GOOGLE_CLIENT_ID` | Text | from step D |
| `GOOGLE_CLIENT_SECRET` | **Secret** | from step D |
| `ADMIN_EMAILS` | Text | your email(s), comma-separated |
| `STUDENT_DOMAINS` | Text | optional, default `student.uitm.edu.my` |
| `LECTURER_DOMAINS` | Text | optional, default `uitm.edu.my` |
| `SHOWCASE_EMAIL` | Text | optional: whose portfolio the home page's *See an example portfolio* button opens (default: the first student in `ADMIN_EMAILS`) |
| `MEDIA_QUOTA_MB` | Text | optional, photo space per student (default `60`) |

3. **Deployments → ⋯ → Retry deployment** so the new settings take effect.

**D. Google sign-in.** At [console.cloud.google.com](https://console.cloud.google.com):
1. Create a project (e.g. *ED242 e-Portfolios*).
2. **Google Auth Platform → Branding**: app name, support email. Audience **External**. Don't upload a logo (that triggers a review).
3. **Audience → Publish app** (otherwise only 100 test users can sign in). The `openid`, `email` and `profile` scopes need no review.
4. **Clients → Create client → Web application**. Authorised redirect URI: `https://YOUR-PROJECT.pages.dev/auth/callback`. Copy the **Client ID** and **Client secret** into step C2.

**E. Test.** Open your site, sign in with a student (matric-number) account, add an artwork with a photo, tick *List my portfolio in the class directory* in Customise, and check `/admin` with an admin email. Then sign in with a lecturer account: you should land on `/lecturer` and see portfolios without an Edit button.

### Day to day
- **Share one link** with students: the site's home page. There's nothing else to send.
- **Students' backups:** in Edit mode, *Download backup* saves their `content.json`. It can be imported into the platform or into a personal GitHub copy of the kit.
- **Lecturers:** sign in with their `@uitm.edu.my` email and land on `/lecturer`: every student, grouped by semester (the one each student sets in their profile) and filterable by batch (the intake year in the matric number, e.g. 2024123456 → Batch 2024). Opening a portfolio shows it exactly as a visitor sees it. Each tile shows the student's face: their own profile photo if they've added one, otherwise their UiTM Google account photo (saved each time they sign in, and only shown on this lecturer page), otherwise their initials. Students with an artwork get it as the tile's cover with their face in the corner.
- **Themes for lecturers:** on any student's portfolio, a lecturer's palette menu (top right) shows it in *Student's choice* (the default) or any theme: Gallery Minimal, Ink Showcase, Clean Studio. On `/lecturer`, a second palette menu restyles the student list itself. Both choices are saved to the lecturer's account, so they follow them to other devices; students' own themes never change.
- **Adding a theme later:** add it to `assets/js/themes.js` (the one list every picker reads), its defaults in `assets/js/theme.js` and its stylesheet. Give it `page` colours in `themes.js` and it's offered on the lecturer student list too.
- **Semester check-in:** the first time a student signs in, their portfolio opens behind a blurred pop-up asking which semester they're in (1–8). It can't be skipped, and it comes back on every visit until they lock one in. They can change it later in *Edit profile*. Students who had already signed up before this was added (Dec 2026) aren't asked; that update also moved everyone still on the old default, Semester 1, to Semester 6.
- **Logo:** the logo files are in `assets/brand/` (SVG, any size). `favicon.svg` is the browser-tab icon and `apple-touch-icon.png` the phone home-screen icon.
- **Admins:** `/admin` shows every account (students and lecturers), artworks, photo space used and when each student last edited. An admin who signs in with a student account can switch between **Student mode** (their own portfolio, editable) and **Lecturer mode** (the student list, everything view-only) from the home page, `/lecturer`, `/admin` or the portfolio header. Each new sign-in starts in Student mode. Admins are set only by `ADMIN_EMAILS` and still sign in with Google; there is no separate admin password.
- **Updating the kit:** push changes to the GitHub repository; Cloudflare redeploys automatically. Student content lives in D1/R2 and isn't touched.
- **Limits (free tier):** D1 5 GB, 5 million reads/day; R2 10 GB, 1 million uploads/month; Pages 100,000 requests/day. Plenty for a few hundred students.

### Security notes
- Sign-in uses Google OAuth with PKCE and a state check; sessions are random tokens (only a hash is stored), in `HttpOnly`, `Secure`, `SameSite=Lax` cookies that last 30 days.
- The email must be verified by Google. Students need a matric number at `STUDENT_DOMAINS`; lecturers need a name at `LECTURER_DOMAINS`.
- Lecturer accounts are view-only on the server too: any save, upload or account change from a lecturer is refused (403), not just hidden in the page.
- Accounts made before lecturer roles existed are sorted out automatically the next time they sign in (a `@uitm.edu.my` account becomes a lecturer and its old portfolio is hidden).
- Saves and uploads require a same-origin request with a custom header. Uploads accept JPG/PNG/WEBP/GIF only (no SVG), up to 6 MB, within each student's quota; photos are served with `nosniff` and a sandboxing CSP.
- Portfolio pages are marked `noindex`, so search engines don't list students by default.
