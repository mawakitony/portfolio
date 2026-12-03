import { createApp } from "vue";
import { createPinia } from "pinia";
import { createHead } from "@unhead/vue/client";
import App from "./App.vue";
import router from "./router";
import { i18n } from "./i18n";
import "@fontsource-variable/inter";
import "@fontsource/geist/latin-400.css";
import "@fontsource/geist/latin-ext-400.css";
import "@fontsource/geist/latin-600.css";
import "@fontsource/geist/latin-ext-600.css";
import "@fontsource/fraunces/latin-400-italic.css";
import "@fontsource/fraunces/latin-ext-400-italic.css";
import "@fontsource/geist-mono/latin-400.css";
import "@fontsource/geist-mono/latin-ext-400.css";
import "./styles.css";
import "./styles/tokens.css";
import "./styles/public.css";

/** Favicon : chemin aligné sur import.meta.env.BASE_URL (évite une icône cassée avec base "./" ou sous-dossier) */
const faviconVersion = "10";
const base = import.meta.env.BASE_URL || "/";
const baseNorm = base.endsWith("/") ? base : `${base}/`;
const faviconHref = `${baseNorm}favicon-32.png?v=${faviconVersion}`.replace(/([^:]\/)\/+/g, "$1");
const appleHref = `${baseNorm}apple-touch-icon.png?v=${faviconVersion}`.replace(/([^:]\/)\/+/g, "$1");
document.querySelectorAll('link[rel="icon"], link[rel="shortcut icon"]').forEach((el) => {
  el.setAttribute("href", faviconHref);
});
document.querySelectorAll('link[rel="apple-touch-icon"]').forEach((el) => {
  el.setAttribute("href", appleHref);
});

function isPrivatePath(url) {
  try {
    const path = new URL(url, window.location.origin).pathname;
    return path === "/connexion" || path.startsWith("/connexion/") || path === "/reinitialiser-mot-de-passe" || path.startsWith("/reinitialiser-mot-de-passe/") || path === "/admin" || path.startsWith("/admin/");
  } catch {
    return false;
  }
}

let analyticsStarted = false;
function startAnalytics() {
  if (analyticsStarted || !import.meta.env.PROD) return;
  analyticsStarted = true;
  const run = () => {
    import("@vercel/analytics").then(({ inject }) => {
      inject({
        mode: "production",
        framework: "vue",
        beforeSend(event) {
          if (isPrivatePath(event.url)) return null;
          return event;
        },
      });
    });
  };
  const schedule = () => {
    if ("requestIdleCallback" in window) requestIdleCallback(run, { timeout: 2500 });
    else setTimeout(run, 1);
  };
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
}

router.afterEach((to) => {
  if (!isPrivatePath(to.fullPath)) startAnalytics();
});

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.use(i18n);
app.use(createHead());
router.isReady().then(() => app.mount("#app"));
