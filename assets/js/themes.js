/* ED242 e-Portfolio Kit: the list of themes (one place for all of them)
 *
 * Every theme listed here appears in:
 *   - Customise → Theme (students choosing their portfolio's look)
 *   - the lecturer's "View in" picker on portfolio pages (on the shared platform)
 *   - the lecturer's page-theme picker on the student list (/lecturer), using its `page` colours
 *
 * Adding a theme later: add an entry here, its defaults in theme.js (T.DEFAULTS), and its styles
 * (a theme-<id> stylesheet). Give it `page` colours so the lecturer student list can use it too;
 * without them it still works on portfolios, it just isn't offered on the student list.
 *
 * page colours: dark (true for dark themes), bg, surface (cards), ink, soft, muted, line, border,
 * accent, accentDark, onAccent (text on accent), accentText (accent used as text), tint, eyebrow,
 * headerBg, coverA/coverB (empty tile background), titleFont ("serif" | "sans" | "system"),
 * radius (cards, px), btnRadius (buttons, px).
 */
window.ED242_THEMES = [
  {
    id: "minimal", name: "Gallery Minimal",
    desc: "Warm off-white canvas, serif titles and a different subtle hover feel on each page. Calm and fast, even on older phones.",
    page: {
      dark: false, bg: "#F8F8F6", surface: "#FFFFFF", ink: "#1D1D1F", soft: "#45454A", muted: "#6B6B70", line: "#E4E2DC", border: "#D6D3CB",
      accent: "#4C2A85", accentDark: "#3A1F68", onAccent: "#FFFFFF", accentText: "#4C2A85", tint: "#EFEAF6", eyebrow: "#7A5A06",
      headerBg: "rgb(248 248 246 / .92)", coverA: "#F1EEF6", coverB: "#F6F0E1", titleFont: "serif", radius: 6, btnRadius: 4,
    },
  },
  {
    id: "showcase", name: "Ink Showcase",
    desc: "Dark ink and paper, torn-edge page transitions, full-screen sections, an artwork spotlight and a cover that follows the mouse.",
    page: {
      dark: true, bg: "#121019", surface: "#1C1826", ink: "#F3EFE6", soft: "#CFC8DB", muted: "#A39CB0", line: "rgb(255 255 255 / .1)", border: "rgb(255 255 255 / .2)",
      accent: "#E0B85A", accentDark: "#EDCB78", onAccent: "#14110C", accentText: "#E0B85A", tint: "#2A2535", eyebrow: "#E0B85A",
      headerBg: "rgb(18 16 25 / .82)", coverA: "#241F31", coverB: "#2C2418", titleFont: "serif", radius: 12, btnRadius: 10,
    },
  },
  {
    id: "clean", name: "Clean Studio",
    desc: "Bright product-page look: rounded cards, swipeable rows, an autoplay gallery with a pause button, and smooth fade-ins as you scroll.",
    page: {
      dark: false, bg: "#F5F5F7", surface: "#FFFFFF", ink: "#1D1D1F", soft: "#424245", muted: "#6E6E73", line: "#E5E5EA", border: "#D2D2D7",
      accent: "#0066CC", accentDark: "#0058B0", onAccent: "#FFFFFF", accentText: "#0066CC", tint: "#E8F1FB", eyebrow: "#B64400",
      headerBg: "rgb(250 250 252 / .8)", coverA: "#EEF3FA", coverB: "#F5F5F7", titleFont: "system", radius: 22, btnRadius: 999,
    },
  },
];
