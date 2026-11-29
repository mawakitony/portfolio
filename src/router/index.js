import { createRouter, createWebHistory } from "vue-router";
import { getLenis } from "../composables/useSmoothScroll";

const LegalPage = () => import("../pages/LegalPage.vue");

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.hash) {
      return new Promise((resolve) => {
        window.setTimeout(() => {
          const target = document.querySelector(to.hash);
          const lenis = getLenis();
          if (target && lenis) {
            lenis.scrollTo(target, { offset: -96, duration: 1.1 });
            resolve(false);
            return;
          }
          if (target) {
            resolve({ el: target, top: 96, behavior: "smooth" });
            return;
          }
          resolve({ top: 0, left: 0 });
        }, 260);
      });
    }
    return { top: 0, left: 0 };
  },
  routes: [
    { path: "/", name: "home", component: () => import("../pages/Home.vue") },
    { path: "/a-propos", name: "about", component: () => import("../pages/About.vue") },
    { path: "/competences", name: "skills", component: () => import("../pages/Skills.vue") },
    { path: "/mes-projets", name: "projects", component: () => import("../pages/Projects.vue") },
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
    { path: "/admin/:section?", name: "admin", component: () => import("../pages/Admin.vue") },
  ],
});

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
