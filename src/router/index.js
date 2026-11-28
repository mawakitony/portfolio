import { createRouter, createWebHistory } from "vue-router";
import Home from "../pages/Home.vue";
import About from "../pages/About.vue";
import Skills from "../pages/Skills.vue";
import Contact from "../pages/Contact.vue";
import Login from "../pages/Login.vue";
import Projects from "../pages/Projects.vue";
import LegalPage from "../pages/LegalPage.vue";
import Admin from "../pages/Admin.vue";
import { useAuthStore } from "../stores/auth";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) return savedPosition;
    return { top: 0, left: 0 };
  },
  routes: [
    { path: "/", name: "home", component: Home },
    { path: "/a-propos", name: "about", component: About },
    { path: "/competences", name: "skills", component: Skills },
    { path: "/mes-projets", name: "projects", component: Projects },
    { path: "/contact", name: "contact", component: Contact },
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
    { path: "/connexion", name: "login", component: Login },
    { path: "/admin/:section?", name: "admin", component: Admin },
  ],
});

router.beforeEach(async (to) => {
  if (!to.path.startsWith("/admin")) return true;
  const auth = useAuthStore();
  await auth.ensure();
  if (!auth.session || !auth.admin) {
    return { name: "login", query: { next: to.fullPath } };
  }
  return true;
});

export default router;
