/* ED242 e-Portfolio Kit: hover motion + parallax shadows (no need to edit)
 *
 * Whatever clickable thing the mouse is over gets the class "is-parallax"
 * plus two CSS variables, --px and --py (-0.5 … 0.5 = where the mouse is on it).
 * style.css ("EFFECTS") turns those into each page's hover feel.
 * Keyboard users get the same effect, centred, when they Tab onto an element.
 * Skipped on touch screens and when the device asks for reduced motion.
 */
(function () {
  "use strict";
  const SELECTOR = [
    "a[href]", "button", "summary", "label.btn", ".checklist label", "select",
    ".card", ".tool", ".quickstart li", ".timeline li", ".hero-photo",
    ".cl-card", "label.set-option",
  ].join(",");
  const SKIP = ".skip-link, .modal-backdrop, .modal-head button";
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let hovered = null, lastEvent = null, frame = 0;

  const isText = (el) => el.tagName === "A" && getComputedStyle(el).display === "inline";

  function on(el) {
    el.classList.add("is-parallax");
    if (isText(el)) el.classList.add("is-text");
  }
  function off(el) {
    if (!el || el === document.activeElement && el.matches(":focus-visible")) return;
    el.classList.remove("is-parallax", "is-text");
    el.style.removeProperty("--px");
    el.style.removeProperty("--py");
  }
  function target(node) {
    const el = node && node.closest ? node.closest(SELECTOR) : null;
    return el && !el.matches(SKIP) && !el.disabled ? el : null;
  }
  function update() {
    frame = 0;
    if (!hovered || !lastEvent || !hovered.isConnected) return;
    const r = hovered.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const x = Math.max(-0.5, Math.min(0.5, (lastEvent.clientX - r.left) / r.width - 0.5));
    const y = Math.max(-0.5, Math.min(0.5, (lastEvent.clientY - r.top) / r.height - 0.5));
    hovered.style.setProperty("--px", x.toFixed(3));
    hovered.style.setProperty("--py", y.toFixed(3));
  }
  const enabled = () => !reduceMotion.matches && document.body.dataset.motion !== "off";

  document.addEventListener("pointermove", (e) => {
    if (!enabled() || !finePointer.matches || e.pointerType !== "mouse") return;
    const el = target(e.target);
    if (el !== hovered) {
      const prev = hovered;
      hovered = el;
      off(prev);
      if (el) on(el);
    }
    if (!hovered) return;
    lastEvent = e;
    if (!frame) frame = requestAnimationFrame(update);
  }, { passive: true });

  document.addEventListener("pointerout", (e) => {
    if (!e.relatedTarget && hovered) { const prev = hovered; hovered = null; off(prev); }
  });

  // Keyboard: same feel, centred
  document.addEventListener("focusin", (e) => {
    if (!enabled()) return;
    const el = target(e.target);
    if (el && el.matches(":focus-visible")) on(el);
  });
  document.addEventListener("focusout", (e) => {
    const el = target(e.target);
    if (el && el !== hovered) { el.classList.remove("is-parallax", "is-text"); }
  });
})();
