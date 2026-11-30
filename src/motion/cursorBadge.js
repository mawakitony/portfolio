const COPY = {
  fr: { drag: "GLISSER", view: "VOIR", open: "OUVRIR" },
  en: { drag: "DRAG", view: "VIEW", open: "OPEN" },
};

let started = false;

export function ensureCursorBadge() {
  if (started || typeof window === "undefined") return;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fine || reduced) return;
  started = true;

  const style = document.createElement("style");
  style.textContent = `
    .cursor-badge {
      position: fixed;
      top: 0;
      left: 0;
      z-index: 80;
      display: grid;
      place-items: center;
      width: 96px;
      height: 96px;
      border-radius: 50%;
      background: #0d7251;
      color: #f6f3ee;
      font-family: "Geist Mono", ui-monospace, monospace;
      font-size: 12px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      pointer-events: none;
      opacity: 0;
      will-change: transform;
    }
    .cursor-badge.is-on { opacity: 1; }
  `;
  document.head.appendChild(style);

  const badge = document.createElement("div");
  badge.className = "cursor-badge";
  badge.setAttribute("aria-hidden", "true");
  document.body.appendChild(badge);

  let x = -200;
  let y = -200;
  let tx = -200;
  let ty = -200;
  let shown = false;
  let frame = 0;

  function labelFor(kind) {
    const lang = document.documentElement.lang === "en" ? "en" : "fr";
    return COPY[lang][kind] || "";
  }

  function hide() {
    shown = false;
    badge.classList.remove("is-on");
    badge.textContent = "";
  }

  function loop() {
    x += (tx - x) * 0.18;
    y += (ty - y) * 0.18;
    badge.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    if (shown || Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5) frame = requestAnimationFrame(loop);
    else frame = 0;
  }

  function wake() {
    if (!frame) frame = requestAnimationFrame(loop);
  }

  function onMove(event) {
    tx = event.clientX;
    ty = event.clientY;
    const zone = event.target instanceof Element ? event.target.closest("[data-cursor]") : null;
    if (!zone) {
      hide();
      wake();
      return;
    }
    const next = labelFor(zone.getAttribute("data-cursor"));
    if (!next) {
      hide();
      return;
    }
    badge.textContent = next;
    badge.classList.add("is-on");
    shown = true;
    wake();
  }

  function onScroll() {
    if (!shown) return;
    hide();
  }

  document.addEventListener("pointermove", onMove);
  window.addEventListener("scroll", onScroll, { passive: true, capture: true });
}
