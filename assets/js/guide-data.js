/* =========================================================
   ED242 e-Portfolio Kit: built-in guide content
   ---------------------------------------------------------
   This file holds the KIT's teaching material (quick start,
   Kolb's stages, worked examples, the 7-unit guide and the
   Semester 1–8 checklist). Students normally don't edit it.
   Lecturers can change the checklist items below to match
   their own programme structure.
   ========================================================= */
(function () {
  "use strict";
  const K = window.ED242;

  K.guide = {};

  /* ---------- Home: 3-step quick start ---------- */
  // On the shared class site (signed in with UiTM Google) saving is automatic
  const PL = !!window.ED242_PLATFORM;
  K.guide.quickStart = PL ? [
    { title: "Make it yours", text: "Click Edit (top right) and update your profile, photo and philosophies. Pick a theme in Customise." },
    { title: "Add your evidence", text: "Upload artworks, RPH, teaching aids and reflections each semester. Name every file with the Unit 3 generator." },
    { title: "It saves itself", text: "Every change saves automatically. Share your link (Customise → Copy my link) and download a backup now and then." },
  ] : [
    { title: "Make it yours", text: "Click Edit (top right) and update your profile, photo and philosophies. Or open content.json in any text editor." },
    { title: "Add your evidence", text: "Upload artworks, RPH, teaching aids and reflections each semester. Name every file with the Unit 3 generator." },
    { title: "Save & publish", text: "Click Export content.json, put it in your site folder, then upload the folder to Cloudflare Pages or GitHub Pages for free." },
  ];

  /* ---------- Kolb's Experiential Learning Cycle (Kolb, 1984) ---------- */
  K.guide.kolb = [
    { key: "experience", cls: "k-ce", name: "Concrete Experience", bm: "Pengalaman Konkrit", q: "What happened?",
      prompt: "Describe the event factually: where, when, who, what you did. No judging yet." },
    { key: "observation", cls: "k-ro", name: "Reflective Observation", bm: "Pemerhatian Reflektif", q: "What did I notice?",
      prompt: "What went well or badly? What did pupils, peers or your lecturer say? How did you feel? Use evidence (video, photos, feedback)." },
    { key: "conceptualisation", cls: "k-ac", name: "Abstract Conceptualisation", bm: "Konseptualisasi Abstrak", q: "What does it mean?",
      prompt: "Why did it happen? Link to a theory, reading or principle. What general lesson can you draw?" },
    { key: "experimentation", cls: "k-ae", name: "Active Experimentation", bm: "Eksperimentasi Aktif", q: "What will I do next?",
      prompt: "A concrete, testable plan: what you will change, when, and how you will know if it worked." },
  ];

  /* ---------- Two worked ED242 examples ---------- */
  K.guide.workedExamples = [
    {
      id: "example-teaching",
      title: "Worked example 1: My logo lesson ran out of time",
      date: "Microteaching · Form 2 PSV",
      link: "Teaching practice · Graphic design (logo)",
      experience: "In my second microteaching session I taught a 20-minute segment on logo design to classmates acting as Form 2 pupils. I planned three activities: analysing three local brand logos, sketching three thumbnails, and sharing one idea. The logo analysis took nine minutes, so 'pupils' had only four minutes to sketch, and I skipped the closure completely.",
      observation: "Watching my recording, I talked for about 70% of the lesson and never checked the clock. Two peers said my exemplar logo looked so polished that they just copied its shapes. Most of them finished only one thumbnail, so the learning objective ('sketch three thumbnails') was not achieved. My lecturer said the set induction was strong but the lesson was 'front-heavy'.",
      conceptualisation: "I tried to fit too many new steps into too little time. Rosenshine's (2012) Principles of Instruction recommend presenting new material in small steps and giving pupils guided practice early, and I did the opposite. A finished exemplar alone shows the product, not the thinking. Scaffolding (Wood, Bruner & Ross, 1976) works better when pupils see the messy process modelled first. A lesson objective is only realistic if the timing in my RPH protects time for practice.",
      experimentation: "For my next microteaching I will analyse ONE logo instead of three, show my own rough thumbnails before the final logo, and add a timing column to my RPH with a visible on-screen timer. I will ask a peer to note the time at each transition. Success = at least 80% of 'pupils' complete three thumbnails and I still have 3 minutes for closure.",
    },
    {
      id: "example-studio",
      title: "Worked example 2: When the bisque cracked",
      date: "Studio · Ceramics",
      link: "Studio artwork · Labu Coil II",
      experience: "I spent two weeks coil-building a 35 cm vessel inspired by the labu sayong. To meet the submission date I dried it next to a fan for two days. When it came out of the bisque firing, a crack ran around the base where the first coils joined the slab base.",
      observation: "The crack followed the join exactly. When I measured the broken piece, the base was about 1.5 cm thick while the walls were about 0.7 cm. Classmates who dried their work slowly under plastic had no cracks. I felt frustrated and nearly started over with a smaller, 'safer' form.",
      conceptualisation: "Clay shrinks as it loses water. When thin walls dry faster than a thick base, the two parts shrink at different rates and stress builds at the weakest point, which was my poorly compressed join. The fan made that difference worse. As a future teacher, I also see that this 'failure' is useful evidence: if I show pupils why work fails, they learn to treat mistakes as information (Dweck's (2006) growth mindset).",
      experimentation: "For Labu Coil II I will wedge the clay thoroughly, score and slip every join, compress the base joint with a rib, and check wall thickness with a needle tool. I will dry it slowly under plastic for 5–7 days and photograph each stage for my portfolio. In my PSV practicum, I plan to bring a cracked piece to class to start a discussion on why work cracks.",
    },
  ];

  /* ---------- Unit 3: file name generator settings ---------- */
  K.guide.fileTypes = [
    { code: "ART", label: "Studio artwork photo" },
    { code: "PRC", label: "Process / work-in-progress photo" },
    { code: "SKT", label: "Sketchbook page" },
    { code: "RPH", label: "Lesson plan (RPH)" },
    { code: "ABM", label: "Teaching aid (ABM/BBM)" },
    { code: "VID", label: "Microteaching video" },
    { code: "EVD", label: "Practicum evidence" },
    { code: "REF", label: "Reflection" },
    { code: "CRT", label: "Certificate / achievement" },
  ];

  /* ---------- Semester 1–8 checklist ----------
     Lecturers: change the items to suit your programme.
     Each item needs a unique id (e.g. "s3-4"). */
  K.guide.checklist = [
    { sem: 1, focus: "Set up", items: [
      { id: "s1-1", text: "Create the folder structure from Unit 3 on your laptop and in cloud storage" },
      { id: "s1-2", text: "Duplicate the e-Portfolio Kit and publish a first version with your name" },
      { id: "s1-3", text: "Write a first draft of your bio and artist philosophy (about 80–120 words each)" },
      { id: "s1-4", text: "Photograph every studio artwork as soon as it is finished (Unit 4)" },
      { id: "s1-5", text: "Name every file with the File Name Generator" },
    ]},
    { sem: 2, focus: "Build the habit", items: [
      { id: "s2-1", text: "Add all Semester 1 & 2 artworks with full metadata (medium, size, course)" },
      { id: "s2-2", text: "Write one Kolb reflection on a studio project" },
      { id: "s2-3", text: "Back up your portfolio folder (3-2-1 rule) and export content.json" },
      { id: "s2-4", text: "Add any certificates or programmes you joined to Achievements" },
    ]},
    { sem: 3, focus: "Studio depth", items: [
      { id: "s3-1", text: "Document process photos (not just final work) for at least two projects" },
      { id: "s3-2", text: "Write alt text for every artwork image" },
      { id: "s3-3", text: "Write one reflection that links a studio problem to a theory or reading" },
      { id: "s3-4", text: "Review your artist philosophy: does it still describe your work?" },
    ]},
    { sem: 4, focus: "Mid-programme review", items: [
      { id: "s4-1", text: "Curate: mark your 3–5 strongest works as featured" },
      { id: "s4-2", text: "Remove or replace low-quality photos" },
      { id: "s4-3", text: "Draft your teaching philosophy (about 100–150 words)" },
      { id: "s4-4", text: "Ask a classmate to review your portfolio on their phone" },
    ]},
    { sem: 5, focus: "Teaching begins", items: [
      { id: "s5-1", text: "Add your first RPH (lesson plan) as a PDF link" },
      { id: "s5-2", text: "Photograph each ABM/BBM teaching aid you make" },
      { id: "s5-3", text: "Read the Privacy & Ethics Shield before collecting any classroom evidence" },
      { id: "s5-4", text: "Write a Kolb reflection on a teaching activity" },
    ]},
    { sem: 6, focus: "Microteaching", items: [
      { id: "s6-1", text: "Upload microteaching videos as Unlisted (YouTube) or link-only (Drive)" },
      { id: "s6-2", text: "Write one reflection per microteaching cycle, using lecturer and peer feedback" },
      { id: "s6-3", text: "Link each video to its RPH and teaching aid" },
      { id: "s6-4", text: "Update your printable CV and check it prints on one or two A4 pages" },
    ]},
    { sem: 7, focus: "Practicum (Latihan Mengajar)", items: [
      { id: "s7-1", text: "Get your guru pembimbing's permission before photographing any classroom work" },
      { id: "s7-2", text: "Collect anonymised evidence only: no faces, names, school logos or documents" },
      { id: "s7-3", text: "Write a weekly reflection (short is fine) and a longer one at the end" },
      { id: "s7-4", text: "Add your best practicum RPH and teaching aids" },
      { id: "s7-5", text: "Back up everything (practicum files are hard to recreate)" },
    ]},
    { sem: 8, focus: "Finalise & showcase", items: [
      { id: "s8-1", text: "Final curation: every section complete, featured works chosen" },
      { id: "s8-2", text: "Proofread bio, philosophies and CV (ask someone else to read them too)" },
      { id: "s8-3", text: "Set showEditButton to false and publish your final version" },
      { id: "s8-4", text: "Test your link on a phone and a laptop; print your CV to PDF" },
      { id: "s8-5", text: "Add the portfolio link to your CV, LinkedIn and job applications" },
    ]},
  ];

  /* ---------- 7-unit user guide ----------
     body is trusted HTML written by the kit author.
     "{{FILENAME_TOOL}}" and "{{CHECKLIST_TOOL}}" are replaced by the interactive tools. */
  K.guide.units = [
    {
      n: 1, title: "Welcome: what this e-portfolio is for",
      body: `
<p class="lead">An e-portfolio is a curated, living record of your growth as an <strong>artist</strong> and a <strong>teacher</strong>. It is not a folder dump. Every item should show something about who you are becoming.</p>
<p>This kit gives you six ready-made sections that match the ED242 journey:</p>
<ul>
  <li><strong>About</strong>: who you are, your artist and teaching philosophies.</li>
  <li><strong>Studio Artwork</strong>: your best work from Semester 1 to 8, filterable by semester and course.</li>
  <li><strong>Teaching Practice</strong>: RPH, ABM/BBM teaching aids, microteaching videos and practicum evidence.</li>
  <li><strong>Reflections</strong>: structured with Kolb's Experiential Learning Cycle.</li>
  <li><strong>Achievements &amp; CV</strong>: a timeline plus a printable one-page CV.</li>
  <li><strong>User Guide</strong>: this page, including the file name generator and semester checklist.</li>
</ul>
${PL ? `<div class="callout"><strong>How editing works here.</strong> Click <em>Edit</em> and use the forms. Every change saves automatically to the class site; the bar at the bottom says <em>All changes saved</em>. Use <em>Download backup</em> now and then to keep your own copy.</div>` : `<div class="callout"><strong>Two ways to edit.</strong> (1) Click <em>Edit</em> on your site and use the forms, then <em>Export content.json</em>. (2) Open <code>content.json</code> in a text editor and change the text directly. Both end in the same place: one file holds all your content.</div>`}
<p>Use it to prepare for practicum, show lecturers your progress, support your final-year showcase, and later share with schools when you apply for teaching posts.</p>`,
    },
    {
      n: 2, title: "Setting up your profile",
      body: `
<ol>
  ${PL ? "" : "<li><strong>Get your own copy</strong> of the kit (see Unit 7 and the README).</li>"}
  <li>Open your site and click <strong>Edit</strong> → <strong>Edit profile</strong> on the About page.</li>
  <li>Add a clear, friendly photo: plain background, natural light, shoulders up. Square or portrait (4:5) works best.</li>
  <li>Write your <strong>bio</strong> (80–120 words): semester, interests, media you work in, what this portfolio contains.</li>
  <li>Write your <strong>artist philosophy</strong>: what you make, why, and how. Use "I" statements and concrete nouns (materials, places, subjects).</li>
  <li>Write your <strong>teaching philosophy</strong>: what you believe about how pupils learn art, and what that looks like in your classroom.</li>
</ol>
<div class="callout"><strong>Make it look like you.</strong> In Edit mode, open <a href="#/settings">Customise</a> to pick a theme (Gallery Minimal, Ink Showcase or Clean Studio), an accent colour, a typeface, corner style and motion level. Changes show instantly${PL ? " and save automatically" : "; export to keep them"}.</div>
<div class="callout gold"><strong>Prompt starters.</strong> "My work begins with…" · "I am drawn to…" · "In my classroom, pupils will…" · "I believe art education should…"</div>
<p>Changes you make with the Edit forms are saved in <em>this browser only</em> until you export. You'll see "Unsaved browser edits" in the editor bar as a reminder.</p>`,
    },
    {
      n: 3, title: "Organising & naming your files",
      body: `
<p>Good file names make your work searchable, sortable and safe to share. Use the same pattern for every file, every semester.</p>
<pre class="mono" tabindex="0">S{semester}_{COURSE}_{TYPE}_{Short-Title}_{YYYY-MM-DD}_v{01}.{ext}
S3_ADE111_ART_Daun-Sireh-Repeat_2025-04-12_v01.jpg</pre>
<ul>
  <li><strong>No spaces</strong> or symbols like <code>&amp; # % ?</code>. Use hyphens inside the title and underscores between parts.</li>
  <li><strong>Dates as YYYY-MM-DD</strong> so files sort in time order.</li>
  <li><strong>Version numbers</strong> (<code>v01</code>, <code>v02</code>) instead of "final", "final2", "FINAL-real".</li>
</ul>
{{FILENAME_TOOL}}
<h3>Suggested folder structure</h3>
<pre class="mono" tabindex="0">ED242-Portfolio/
├─ 01_Studio/        S1 … S8 sub-folders
├─ 02_Teaching/      RPH · ABM-BBM · Video · Evidence
├─ 03_Reflections/
├─ 04_Achievements/  certificates (PDF)
└─ 05_Website/       your copy of this kit</pre>
<div class="callout"><strong>Back-up rule 3-2-1:</strong> keep 3 copies of your files, on 2 different kinds of storage (e.g. laptop + external drive), with 1 copy off-site (e.g. Google Drive or OneDrive).</div>`,
    },
    {
      n: 4, title: "Documenting studio artwork",
      body: `
<h3>Photographing 2D work</h3>
<ul>
  <li>Use soft daylight near a window. Avoid flash and direct sun (glare and hot spots).</li>
  <li>Shoot straight-on: phone parallel to the artwork. Turn on grid lines to keep edges square.</li>
  <li>Fill the frame, then crop cleanly. Only adjust brightness, straightness and white balance; never "improve" the artwork.</li>
</ul>
<h3>Photographing 3D work</h3>
<ul>
  <li>Use a plain backdrop (a white or grey sheet curving from wall to table).</li>
  <li>Take at least <strong>three angles</strong> plus one <strong>detail</strong> (surface, glaze, joins) and one with a scale reference if size matters.</li>
</ul>
<h3>Before uploading</h3>
<ul>
  <li>Resize to about <strong>1600–2000 px</strong> on the long side, JPG, under about 500 KB. (The Edit form does this automatically.)</li>
  <li>Record the metadata: title, year, semester, course, medium, size, short description.</li>
  <li>Write <strong>alt text</strong>: one sentence describing what a visitor would see, for screen-reader users (e.g. "Indigo batik cloth with repeating betel-leaf motif").</li>
</ul>`,
    },
    {
      n: 5, title: "Teaching practice evidence & ethics",
      body: `
<p>The Teaching Practice page has four parts:</p>
<ul>
  <li><strong>RPH (Rancangan Pengajaran Harian)</strong>: link a PDF of each lesson plan (Google Drive/OneDrive, "Anyone with the link can view").</li>
  <li><strong>ABM/BBM</strong>: photos of teaching aids (Alat Bantu Mengajar / Bahan Bantu Mengajar) with a note on how you used them.</li>
  <li><strong>Microteaching videos</strong>: upload as <em>Unlisted</em> on YouTube or link-only on Google Drive, then paste the link. Videos load only when a visitor clicks play.</li>
  <li><strong>Practicum evidence</strong>: anonymised photos of pupils' work, displays and your classroom materials.</li>
</ul>
<div class="callout gold"><strong>Privacy &amp; Ethics Shield.</strong> Read the full notice on the Teaching Practice page before you collect anything. In short: no pupil faces or names, no school documents, ask permission first, and remove location data from photos. Malaysia's Personal Data Protection Act 2010 (PDPA) and your school's and UiTM's rules apply.</div>
<p>When you add practicum evidence, the form asks you to confirm the item is anonymised. Items not confirmed show a red warning.</p>`,
    },
    {
      n: 6, title: "Writing reflections with Kolb's cycle",
      body: `
<p>Kolb's (1984) Experiential Learning Cycle turns an experience into learning through four stages. Every reflection in this kit uses the same four colour-coded parts:</p>
<ol>
  <li><strong style="color:var(--kolb-ce)">Concrete Experience</strong>: what happened (facts only).</li>
  <li><strong style="color:var(--kolb-ro)">Reflective Observation</strong>: what you noticed, with evidence and feelings.</li>
  <li><strong style="color:var(--kolb-ac)">Abstract Conceptualisation</strong>: why it happened, linked to theory or reading.</li>
  <li><strong style="color:var(--kolb-ae)">Active Experimentation</strong>: a specific, testable plan for next time.</li>
</ol>
<div class="callout"><strong>Quality check.</strong> Is it specific (names, numbers, moments)? Is there evidence (feedback, video, photos)? Is there at least one theory or reading? Is the plan concrete enough that someone could check if you did it?</div>
<p>Open the two <a href="#/reflections">worked examples</a> on the Reflections page, one teaching and one studio, to see the level of detail expected.</p>`,
    },
    {
      n: 7, title: "Saving, publishing & keeping it alive",
      body: PL ? `
<h3>Saving</h3>
<ul>
  <li>Every change saves automatically. Watch the bar at the bottom: <em>Saving…</em> then <em>All changes saved</em>.</li>
  <li>If it says <em>Retrying</em>, your connection dropped. Keep the page open; it sends your changes when you're back online.</li>
  <li>Click <strong>Download backup</strong> at the end of each semester and keep the file in your Google Drive.</li>
</ul>
<h3>Sharing your link</h3>
<ul>
  <li>Customise → <strong>Web address &amp; directory</strong> → <em>Copy my link</em>. Anyone with the link can view your portfolio; only you can edit it.</li>
  <li>Tick <em>List my portfolio in the class directory</em> to appear on the class home page.</li>
  <li>Want your own personal copy too? Download a backup, then follow the README to publish it on GitHub Pages.</li>
</ul>
<h3>Keep it alive</h3>
<ul>
  <li>Update at the end of every semester (use the checklist below).</li>
  <li>Before sharing, click <strong>Done</strong> and check your portfolio as a visitor sees it.</li>
</ul>
{{CHECKLIST_TOOL}}` : `
<h3>Save your browser edits</h3>
<ol>
  <li>In Edit mode, click <strong>Export content.json</strong>. A file downloads.</li>
  <li>Replace the old <code>content.json</code> in your website folder with the downloaded one.</li>
  <li>Images you uploaded through the forms are stored inside content.json. For many large photos, put them in <code>images/artworks/</code> and type the path instead.</li>
</ol>
<h3>Publish for free</h3>
<ul>
  <li><strong>Recommended, GitHub + Pages CMS:</strong> on the kit's GitHub page click <em>Use this template</em> → Settings → Pages → deploy from <code>main</code>. Then edit at <strong>app.pagescms.org</strong> (sign in with GitHub): forms, photo uploads, and your site updates by itself after each Save.</li>
  <li><strong>Quick, Cloudflare Pages:</strong> Workers &amp; Pages → Create application → Drag and drop your files → drag your whole website folder in → Deploy. Re-upload after each export.</li>
</ul>
<p>Step-by-step screenshots-style instructions are in <code>README.md</code>.</p>
<h3>Keep it alive</h3>
<ul>
  <li>Update at the end of every semester (use the checklist below).</li>
  <li>Before sharing your final link, set <code>"showEditButton": false</code> in content.json. You can still edit by adding <code>?edit</code> to your address.</li>
</ul>
{{CHECKLIST_TOOL}}`,
    },
  ];
})();
