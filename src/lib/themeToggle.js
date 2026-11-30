const STORAGE_KEY = "portfolio-theme";

function systemDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function resolve(value) {
  if (value === "sombre") return "sombre";
  if (value === "clair") return "clair";
  return systemDark() ? "sombre" : "clair";
}

function readStored() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === "clair" || value === "sombre" || value === "systeme") return value;
  } catch {}
  return "systeme";
}

export function isDarkTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark";
}

export function applyTheme(value = readStored()) {
  const next = resolve(value);
  const root = document.documentElement;
  if (next === "sombre") root.setAttribute("data-theme", "dark");
  else root.removeAttribute("data-theme");
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", next === "sombre" ? "#121110" : "#f6f3ee");
  }
  return next;
}

let listening = false;

function ensureListener() {
  if (listening) return;
  listening = true;
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (readStored() === "systeme") applyTheme("systeme");
  });
}

export async function toggleTheme(event) {
  ensureListener();
  const next = isDarkTheme() ? "clair" : "sombre";
  const run = () => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {}
    applyTheme(next);
  };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !document.startViewTransition) {
    run();
    return next;
  }
  const x = event?.clientX ?? window.innerWidth / 2;
  const y = event?.clientY ?? window.innerHeight / 2;
  const max = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const transition = document.startViewTransition(run);
  try {
    await transition.ready;
    document.documentElement.animate(
      {
        clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${max}px at ${x}px ${y}px)`],
      },
      {
        duration: 500,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        pseudoElement: "::view-transition-new(root)",
      }
    );
  } catch {}
  return next;
}
