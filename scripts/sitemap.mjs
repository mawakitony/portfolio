import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { projets } from "../src/data/static.js";

const SITE = "https://portfolio-statique.vercel.app";

const staticPaths = [
  "/",
  "/a-propos",
  "/competences",
  "/mes-projets",
  "/contact",
  "/mentions-legales",
  "/politique-de-confidentialite",
];

async function projectSlugs(env) {
  const origin = String(env.VITE_SUPABASE_URL || "").replace(/\/$/, "");
  const key = env.VITE_SUPABASE_ANON_KEY;
  if (origin && key) {
    try {
      const endpoint = `${origin}/rest/v1/projects?select=slug&is_published=eq.true&order=position.asc`;
      const response = await fetch(endpoint, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(8000),
      });
      if (response.ok) {
        const rows = await response.json();
        if (Array.isArray(rows) && rows.length) {
          return rows.map((row) => row.slug).filter(Boolean);
        }
      }
    } catch {
      /* fallback below */
    }
  }
  return projets.map((item) => item.slug).filter(Boolean);
}

export function sitemapPlugin(mode, loadEnv) {
  return {
    name: "sitemap",
    async buildStart() {
      const env = loadEnv(mode, process.cwd(), "");
      const slugs = await projectSlugs(env);
      const urls = [
        ...staticPaths.map((path) => `${SITE}${path === "/" ? "/" : path}`),
        ...slugs.map((slug) => `${SITE}/projets/${slug}`),
      ];
      const body = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...urls.map((loc) => `  <url><loc>${loc}</loc></url>`),
        "</urlset>",
        "",
      ].join("\n");
      writeFileSync(resolve(process.cwd(), "public/sitemap.xml"), body);
    },
  };
}
