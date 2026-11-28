import { readFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { fallbackBundle } from "../src/data/fallback.js";

const root = process.cwd();

function readEnv(text) {
  const env = {};
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 0) continue;
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    env[trimmed.slice(0, eq).trim()] = value;
  }
  return env;
}

function mime(filePath) {
  if (filePath.endsWith(".webp")) return "image/webp";
  if (filePath.endsWith(".png")) return "image/png";
  if (filePath.endsWith(".jpg") || filePath.endsWith(".jpeg")) return "image/jpeg";
  if (filePath.endsWith(".mp4")) return "video/mp4";
  if (filePath.endsWith(".pdf")) return "application/pdf";
  return "application/octet-stream";
}

function omit(row, keys) {
  const copy = { ...row };
  for (const key of keys) delete copy[key];
  return copy;
}

const localPaths = new Set();

function collect(value) {
  if (typeof value === "string" && value && !/^https?:\/\//i.test(value) && !value.startsWith("tel:")) {
    localPaths.add(value);
  }
}

async function main() {
  const env = readEnv(await readFile(path.join(root, ".env.local"), "utf8"));
  const url = env.SUPABASE_URL;
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    console.error("SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY manquant dans .env.local");
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  for (const row of [
    fallbackBundle.profile,
    ...fallbackBundle.projects,
    ...fallbackBundle.posters,
    ...fallbackBundle.videos,
    ...fallbackBundle.certificates,
  ]) {
    collect(row.photo_path);
    collect(row.image_path);
    collect(row.image_sm_path);
    collect(row.file_path);
    collect(row.poster_path);
    collect(row.pdf_path);
  }

  for (const filePath of localPaths) {
    const body = await readFile(path.join(root, "public", filePath));
    const { error } = await supabase.storage.from("media").upload(filePath, body, {
      contentType: mime(filePath),
      upsert: true,
    });
    if (error) throw error;
    console.log(`fichier ${filePath}`);
  }

  async function upsert(table, rows) {
    const { error } = await supabase.from(table).upsert(rows, { onConflict: "slug" });
    if (error) throw error;
    console.log(`${table}: ${Array.isArray(rows) ? rows.length : 1}`);
  }

  await upsert("profile", fallbackBundle.profile);
  await upsert("settings", fallbackBundle.settings);
  await upsert("services", fallbackBundle.services);
  await upsert("projects", fallbackBundle.projects);
  await upsert(
    "posters",
    fallbackBundle.posters.map((row) => omit(row, ["role_fr", "role_en", "technologies", "demo_url", "repo_url"]))
  );
  await upsert("videos", fallbackBundle.videos);
  await upsert("skill_categories", fallbackBundle.skillCategories);
  await upsert("certificates", fallbackBundle.certificates);
  await upsert("testimonials", fallbackBundle.testimonials);
  await upsert("social_links", fallbackBundle.socialLinks);

  const { data: categories, error: categoryError } = await supabase.from("skill_categories").select("id, slug");
  if (categoryError) throw categoryError;
  const categoryId = new Map(categories.map((item) => [item.slug, item.id]));
  await upsert(
    "skills",
    fallbackBundle.skills.map((row) => {
      const { category_slug, ...rest } = row;
      return { ...rest, category_id: categoryId.get(category_slug) };
    })
  );

  console.log("Import terminé.");
}

main().catch((error) => {
  console.error(error.message || "Échec de l'import");
  process.exit(1);
});
