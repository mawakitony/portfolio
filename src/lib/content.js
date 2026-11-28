import { supabase } from "./supabase";

const TIMEOUT_MS = 5000;

function withTimeout(promise, ms = TIMEOUT_MS) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    Promise.resolve(promise).then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

export function isPausedError(error) {
  const message = String(error?.message || error || "").toLowerCase();
  return message.includes("paused") || message.includes("project is paused");
}

export async function fetchPublished(table, single = false) {
  if (!supabase) throw new Error("config");
  let query = supabase.from(table).select("*").eq("is_published", true).order("position", { ascending: true });
  const pending = single ? query.maybeSingle() : query;
  const { data, error } = await withTimeout(pending);
  if (error) throw error;
  return data;
}

export function assetUrl(path, origin) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  const clean = String(path).replace(/^\/+/, "");
  if (origin === "local") {
    const base = import.meta.env.BASE_URL || "/";
    const norm = base.endsWith("/") ? base : `${base}/`;
    return `${norm}${clean}`;
  }
  const root = import.meta.env.VITE_SUPABASE_URL || "";
  if (!root) return "";
  return `${root.replace(/\/$/, "")}/storage/v1/object/public/media/${clean}`;
}

export function localized(row, base, locale) {
  if (!row) return "";
  const fr = row[`${base}_fr`] || "";
  const en = row[`${base}_en`] || "";
  return locale === "en" && en ? en : fr;
}

export function heroMedia(videos, page, origin) {
  const row = (videos || []).find((item) => item.placement === "hero" && item.page === page && item.is_published !== false);
  if (!row) return { src: "", poster: "" };
  return {
    src: row.source === "url" ? row.url || "" : assetUrl(row.file_path, origin),
    poster: assetUrl(row.poster_path, origin),
  };
}

export function presentProject(row, locale, origin) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    titre: localized(row, "title", locale),
    description: localized(row, "description", locale),
    contexte: localized(row, "context", locale),
    probleme: localized(row, "problem", locale),
    solution: localized(row, "solution", locale),
    resultat: localized(row, "result", locale),
    image: assetUrl(row.image_path, origin),
    imageSm: assetUrl(row.image_sm_path, origin),
    imageWidth: row.image_width,
    imageHeight: row.image_height,
    imageSmWidth: row.image_sm_width,
    lien_demo: row.demo_url,
    lien_github: row.repo_url,
  };
}
