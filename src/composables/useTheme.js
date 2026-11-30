import { computed, onMounted, ref } from "vue";

const STORAGE_KEY = "portfolio-theme";
const preference = ref("systeme");
const resolved = ref("clair");

function systemDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function resolve(value) {
  if (value === "sombre") return "sombre";
  if (value === "clair") return "clair";
  return systemDark() ? "sombre" : "clair";
}

function applyTheme(value) {
  const next = resolve(value);
  resolved.value = next;
  const root = document.documentElement;
  if (next === "sombre") root.setAttribute("data-theme", "dark");
  else root.removeAttribute("data-theme");
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute(
      "content",
      getComputedStyle(root).getPropertyValue("--theme-color").trim() || (next === "sombre" ? "#121110" : "#f6f3ee")
    );
  }
}

function readStored() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === "clair" || value === "sombre" || value === "systeme") return value;
  } catch {}
  return "systeme";
}

let listening = false;

function ensureListener() {
  if (listening) return;
  listening = true;
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (preference.value === "systeme") applyTheme("systeme");
  });
}

export function useTheme() {
  onMounted(() => {
    preference.value = readStored();
    applyTheme(preference.value);
    ensureListener();
  });

  const isDark = computed(() => resolved.value === "sombre");

  function setPreference(value) {
    preference.value = value;
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {}
    applyTheme(value);
  }

  function toggle(event) {
    const next = resolved.value === "sombre" ? "clair" : "sombre";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const run = () => setPreference(next);
    if (reduce || !document.startViewTransition) {
      run();
      return;
    }
    const x = event?.clientX ?? window.innerWidth / 2;
    const y = event?.clientY ?? window.innerHeight / 2;
    const max = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const transition = document.startViewTransition(run);
    transition.ready.then(() => {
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
    }).catch(() => {});
  }

  return { preference, resolved, isDark, setPreference, toggle };
}
