/* ED242 e-Portfolio Kit: theme engine (no need to edit)
 * Reads content.json → settings and applies the theme, accent colour,
 * typeface, corner style and motion level to the whole site.
 * Students change these on the Customise page (Edit → Customise).
 */
(function () {
  "use strict";
  const K = window.ED242;
  const T = (K.theme = {});
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  // The theme list lives in themes.js (shared with the lecturer pages); this copy is only a fallback
  T.THEMES = window.ED242_THEMES ? window.ED242_THEMES.map(({ id, name, desc }) => ({ id, name, desc })) : [
    { id: "minimal", name: "Gallery Minimal", desc: "Warm off-white canvas, serif titles and a different subtle hover feel on each page. Calm and fast, even on older phones." },
    { id: "showcase", name: "Ink Showcase", desc: "Dark ink and paper, torn-edge page transitions, full-screen sections, an artwork spotlight and a cover that follows the mouse." },
    { id: "clean", name: "Clean Studio", desc: "Bright product-page look: rounded cards, swipeable rows, an autoplay gallery with a pause button, and smooth fade-ins as you scroll." },
  ];
  T.DEFAULTS = {
    minimal: { accent: "#4C2A85", font: "gallery", corners: "sharp" },
    showcase: { accent: "#4C2A85", font: "gallery", corners: "soft" },
    clean: { accent: "#0066CC", font: "native", corners: "round" },
  };
  T.ACCENTS = [
    ["theme", "Theme default", null],
    ["purple", "UiTM purple", "#4C2A85"],
    ["blue", "Ocean blue", "#0066CC"],
    ["teal", "Teal", "#0F766E"],
    ["crimson", "Crimson", "#B42318"],
    ["forest", "Forest", "#2F6B3A"],
    ["charcoal", "Charcoal", "#1D1D1F"],
    ["custom", "Custom", null],
  ];
  const SYS = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
  const INTER = '"Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  T.FONTS = {
    gallery: { label: "Gallery", desc: "Elegant serif headings, clean body text", serif: '"Fraunces", "Iowan Old Style", Georgia, serif', sans: INTER },
    modern: { label: "Modern", desc: "Bold, tight sans-serif everywhere", serif: INTER, sans: INTER },
    native: { label: "Native", desc: "Your device's own system font (crisp, product-page feel)", serif: SYS, sans: SYS },
    classic: { label: "Classic", desc: "Book-style Georgia headings", serif: 'Georgia, "Times New Roman", serif', sans: INTER },
  };
  T.CORNERS = {
    sharp: { label: "Sharp", radius: "4px", card: "4px", btn: "4px" },
    soft: { label: "Soft", radius: "8px", card: "12px", btn: "10px" },
    round: { label: "Round", radius: "12px", card: "22px", btn: "999px" },
  };
  T.MOTION = [
    ["full", "Full", "Hover lifts with parallax shadows, page transitions, scroll fade-ins and autoplay galleries."],
    ["subtle", "Subtle", "Soft moving shadows only. Nothing tilts, slides or wipes."],
    ["off", "Off", "No animation at all. Everything appears instantly."],
  ];

  /* ---------- Colour helpers ---------- */
  const hexToRgb = (h) => {
    let s = String(h || "").trim().replace("#", "");
    if (s.length === 3) s = s.split("").map((c) => c + c).join("");
    if (!/^[0-9a-f]{6}$/i.test(s)) return null;
    return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
  };
  const rgbToHex = (r) => "#" + r.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
  const lum = (rgb) => {
    const c = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  T.contrast = (a, b) => {
    const la = lum(hexToRgb(a)), lb = lum(hexToRgb(b));
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  };
  T.mix = (a, b, t) => {
    const A = hexToRgb(a), B = hexToRgb(b);
    return rgbToHex(A.map((v, i) => v + (B[i] - v) * t));
  };
  /** Darken a colour until white text on it passes WCAG AA (4.5:1). */
  T.readable = (hex) => {
    if (!hexToRgb(hex)) return { color: "#4C2A85", adjusted: true };
    let c = hex.toUpperCase(), steps = 0;
    while (T.contrast(c, "#FFFFFF") < 4.6 && steps < 30) { c = T.mix(c, "#000000", 0.07).toUpperCase(); steps++; }
    return { color: c, adjusted: steps > 0 };
  };

  /** Turn the saved settings into the values actually used. */
  T.resolve = (s = {}) => {
    const theme = T.DEFAULTS[s.theme] ? s.theme : "minimal";
    const def = T.DEFAULTS[theme];
    let accent = def.accent;
    if (s.accent === "custom") accent = s.accentCustom || def.accent;
    else { const a = T.ACCENTS.find((x) => x[0] === s.accent); if (a && a[2]) accent = a[2]; }
    const fixed = T.readable(accent);
    return {
      theme,
      accent: fixed.color,
      accentAdjusted: fixed.adjusted,
      font: T.FONTS[s.font] ? s.font : def.font,
      corners: T.CORNERS[s.corners] ? s.corners : def.corners,
      motion: ["full", "subtle", "off"].includes(s.motion) ? s.motion : "full",
    };
  };

  /** Apply everything to the page. Called before every render. */
  T.apply = (settings) => {
    // A lecturer can view every portfolio in a theme they pick (K.viewTheme, set by platform.js).
    // It only changes what they see; the student's saved settings are untouched.
    const viewer = !settings && K.viewTheme && T.DEFAULTS[K.viewTheme] ? { theme: K.viewTheme } : null;
    const r = T.resolve(viewer || settings || (K.store.data && K.store.data.settings) || {});
    const b = document.body;
    T.THEMES.forEach((t) => b.classList.toggle("theme-" + t.id, r.theme === t.id));
    b.dataset.theme = r.theme;
    b.dataset.font = r.font;
    b.dataset.corners = r.corners;
    b.dataset.motion = reduce.matches ? "off" : r.motion;
    const st = b.style;
    st.setProperty("--purple", r.accent);
    st.setProperty("--purple-dark", T.mix(r.accent, "#000000", 0.22));
    st.setProperty("--purple-tint", T.mix(r.accent, "#FFFFFF", 0.9));
    const f = T.FONTS[r.font];
    st.setProperty("--serif", f.serif);
    st.setProperty("--sans", f.sans);
    const c = T.CORNERS[r.corners];
    st.setProperty("--radius", c.radius);
    st.setProperty("--card-radius", c.card);
    st.setProperty("--btn-radius", c.btn);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = r.theme === "showcase" ? "#121019" : r.accent;
    T.current = r;
    return r;
  };

  /** "full" | "subtle" | "off" (devices asking for reduced motion always get "off"). */
  T.motion = () => (reduce.matches ? "off" : (T.current && T.current.motion) || "full");
})();
