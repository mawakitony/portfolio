import { createRouter, createWebHistory } from "vue-router";
import { getLenis } from "../composables/useSmoothScroll";

const LegalPage = () => import("../pages/LegalPage.vue");

function scrollToHash(hash, immediate = false) {
  const target = document.querySelector(hash);
  if (!target) return false;
  const lenis = getLenis();
  if (lenis) {
    lenis.resize?.();
    lenis.scrollTo(target, { offset: -96, duration: immediate ? 0 : 1.1, immediate, force: true });
    return true;
  }
  const top = target.getBoundingClientRect().top + window.scrollY - 96;
  window.scrollTo({ top, behavior: immediate ? "auto" : "smooth" });
  return true;
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.hash) {
      return new Promise((resolve) => {
        const started = performance.now();
        let last = null;
        let stable = 0;
        const tick = () => {
          const target = document.querySelector(to.hash);
          const marker = target ? Math.round(target.getBoundingClientRect().top + window.scrollY) : null;
          if (target && marker === last) stable += 1;
          else stable = 0;
          last = marker;
          const elapsed = performance.now() - started;
          if ((target && stable >= 2 && elapsed >= 260) || elapsed > 1200) {
            scrollToHash(to.hash);
            const watchUntil = performance.now() + 1500;
            const follow = () => {
              const current = document.querySelector(to.hash);
              if (!current || performance.now() > watchUntil) return;
              if (Math.abs(current.getBoundingClientRect().top - 96) > 12) scrollToHash(to.hash, true);
              window.setTimeout(follow, 200);
            };
            window.setTimeout(follow, 200);
            resolve(false);
            return;
          }
          window.setTimeout(tick, 80);
        };
        window.setTimeout(tick, 260);
      });
    }
    return { top: 0, left: 0 };
  },
  routes: [
    { path: "/", name: "home", component: () => import("../pages/Home.vue") },
    { path: "/a-propos", name: "about", component: () => import("../pages/About.vue") },
    { path: "/competences", name: "skills", component: () => import("../pages/Skills.vue") },
    { path: "/mes-projets", name: "projects", component: () => import("../pages/Projects.vue") },
    { path: "/projets/:slug", name: "project-case", component: () => import("../pages/ProjectCase.vue") },
    { path: "/contact", name: "contact", component: () => import("../pages/Contact.vue") },
    {
      path: "/mentions-legales",
      name: "mentions",
      component: LegalPage,
      props: { page: "mentions" },
    },
    {
      path: "/politique-de-confidentialite",
      name: "privacy",
      component: LegalPage,
      props: { page: "privacy" },
    },
    { path: "/connexion", name: "login", component: () => import("../pages/Login.vue") },
    { path: "/reinitialiser-mot-de-passe", name: "reset", component: () => import("../pages/ResetPassword.vue") },
    { path: "/admin/:section?", name: "admin", component: () => import("../pages/Admin.vue") },
  ],
});

const CHUNK_RELOAD = "chunk-reload";
let pendingUrl = typeof window === "undefined" ? "/" : window.location.href;

function isChunkLoadError(error) {
  const text = `${error?.message || ""} ${error?.name || ""}`;
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS|dynamically imported module/i.test(text);
}

function reloadOnce(url) {
  if (typeof window === "undefined") return;
  const target = url || pendingUrl || window.location.href;
  try {
    if (sessionStorage.getItem(CHUNK_RELOAD) === target) return;
    sessionStorage.setItem(CHUNK_RELOAD, target);
  } catch {
    return;
  }
  window.location.replace(target);
}

router.beforeEach((to) => {
  pendingUrl = new URL(to.fullPath, window.location.origin).href;
});

router.afterEach(() => {
  try {
    sessionStorage.removeItem(CHUNK_RELOAD);
  } catch {
    /* sessionStorage indisponible */
  }
});

router.onError((error, to) => {
  if (!isChunkLoadError(error)) return;
  const target = to?.fullPath ? new URL(to.fullPath, window.location.origin).href : pendingUrl;
  reloadOnce(target);
});

if (typeof window !== "undefined") {
  window.addEventListener("vite:preloadError", (event) => {
    event.preventDefault();
    reloadOnce(pendingUrl);
  });
}

router.beforeEach(async (to) => {
  if (!to.path.startsWith("/admin")) return true;
  const { useAuthStore } = await import("../stores/auth");
  const auth = useAuthStore();
  await auth.ensure();
  if (!auth.session || !auth.admin) {
    return { name: "login", query: { next: to.fullPath } };
  }
  return true;
});

export default router;
