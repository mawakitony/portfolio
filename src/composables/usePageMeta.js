import { computed } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { useHead } from "@unhead/vue";

const SITE = "https://portfolio-statique.vercel.app";
const OG_IMAGE = `${SITE}/og-image.jpg`;

const META_KEY = {
  home: "meta.home",
  about: "meta.about",
  skills: "meta.skills",
  projects: "meta.projects",
  contact: "meta.contact",
  mentions: "meta.mentions",
  privacy: "meta.privacy",
  login: "meta.login",
  admin: "meta.admin",
  reset: "meta.reset",
};

export function usePageMeta() {
  const route = useRoute();
  const { t, locale } = useI18n();

  const key = computed(() => META_KEY[route.name] || "meta.home");
  const title = computed(() => t(`${key.value}.title`));
  const description = computed(() => t(`${key.value}.description`));
  const url = computed(() => {
    const path = route.path === "/" ? "/" : route.path;
    return `${SITE}${path}`;
  });
  const privateRoute = computed(() => route.name === "login" || route.name === "admin" || route.name === "reset");
  const ogLocale = computed(() => (locale.value === "en" ? "en_US" : "fr_FR"));

  useHead({
    title,
    htmlAttrs: {
      lang: computed(() => (privateRoute.value ? "fr" : locale.value)),
    },
    meta: [
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:image", content: OG_IMAGE },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:url", content: url },
      { property: "og:locale", content: ogLocale },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: OG_IMAGE },
      {
        name: "robots",
        content: computed(() => (privateRoute.value ? "noindex" : "index, follow")),
      },
    ],
    link: [{ rel: "canonical", href: url }],
  });
}
