import { projets } from "../src/data/static.js";

const HERO_SIZES = "(max-width: 960px) 92vw, 480px";

function storageUrl(origin, path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  const clean = String(path).replace(/^\/+/, "");
  if (!origin) return `/${clean}`;
  return `${origin}/storage/v1/object/public/media/${clean}`;
}

function describe(row, origin) {
  const href = storageUrl(origin, row.image_path || row.image);
  if (!href) return null;
  const sm = storageUrl(origin, row.image_sm_path || row.imageSm);
  const width = row.image_width || row.imageWidth;
  const smWidth = row.image_sm_width || row.imageSmWidth || 400;
  const srcset = sm && width ? `${sm} ${smWidth}w, ${href} ${width}w` : "";
  return { href, srcset };
}

async function fromSupabase(env) {
  const origin = String(env.VITE_SUPABASE_URL || "").replace(/\/$/, "");
  const key = env.VITE_SUPABASE_ANON_KEY;
  if (!origin || !key) return null;
  const endpoint = `${origin}/rest/v1/projects?select=image_path,image_sm_path,image_width,image_height,image_sm_width&is_published=eq.true&order=position.asc`;
  const response = await fetch(endpoint, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) return null;
  const rows = await response.json();
  const first = Array.isArray(rows)
    ? rows.find((row) => row.image_path && row.image_width && row.image_height && row.image_width >= row.image_height)
    : null;
  return first ? describe(first, origin) : null;
}

function fromFallback() {
  const first = projets.find((item) => item.image && item.imageWidth && item.imageHeight && item.imageWidth >= item.imageHeight);
  return first ? describe(first, "") : null;
}

export function heroPreloadPlugin(mode, loadEnv) {
  return {
    name: "hero-preload",
    async transformIndexHtml() {
      const env = loadEnv(mode, process.cwd(), "");
      let image = null;
      try {
        image = await fromSupabase(env);
      } catch {
        image = null;
      }
      if (!image) image = fromFallback();
      if (!image?.href) return [];
      const attrs = { rel: "preload", as: "image", href: image.href, fetchpriority: "high" };
      if (image.srcset) {
        attrs.imagesrcset = image.srcset;
        attrs.imagesizes = HERO_SIZES;
      }
      return [{ tag: "link", injectTo: "head-prepend", attrs }];
    },
  };
}
