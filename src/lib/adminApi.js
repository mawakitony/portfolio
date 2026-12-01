import { supabase } from "./supabase";
import {
  useCertificatesStore,
  usePostersStore,
  useProfileStore,
  useProjectImagesStore,
  useProjectsStore,
  useServicesStore,
  useSettingsStore,
  useSkillCategoriesStore,
  useSkillsStore,
  useSocialLinksStore,
  useStatsStore,
  useTestimonialsStore,
  useVideosStore,
} from "../stores";

const storesByTable = {
  profile: useProfileStore,
  settings: useSettingsStore,
  services: useServicesStore,
  projects: useProjectsStore,
  project_images: useProjectImagesStore,
  posters: usePostersStore,
  videos: useVideosStore,
  skill_categories: useSkillCategoriesStore,
  skills: useSkillsStore,
  certificates: useCertificatesStore,
  testimonials: useTestimonialsStore,
  social_links: useSocialLinksStore,
  stats: useStatsStore,
};

export function invalidateTable(table) {
  storesByTable[table]?.().invalidate();
}

export async function listAll(table) {
  if (!supabase) throw new Error("config");
  let query = supabase.from(table).select("*");
  query = table === "contact_messages"
    ? query.order("created_at", { ascending: false })
    : query.order("position", { ascending: true });
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function saveRow(table, row) {
  if (!supabase) throw new Error("config");
  const payload = { ...row };
  delete payload.created_at;
  delete payload.updated_at;
  delete payload.category_slug;
  if (!payload.slug) delete payload.slug;
  if (!payload.id) delete payload.id;
  const query = payload.id
    ? supabase.from(table).update(payload).eq("id", payload.id).select().single()
    : supabase.from(table).insert(payload).select().single();
  const { data, error } = await query;
  if (error) throw error;
  invalidateTable(table);
  return data;
}

export async function deleteRow(table, id) {
  if (!supabase) throw new Error("config");
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) throw error;
  invalidateTable(table);
}

export async function swapPosition(table, current, neighbor) {
  const left = Number(current.position) || 0;
  const right = Number(neighbor.position) || 0;
  const nextCurrent = left === right ? right + 1 : right;
  const { error: firstError } = await supabase.from(table).update({ position: nextCurrent }).eq("id", current.id);
  if (firstError) throw firstError;
  const { error: secondError } = await supabase.from(table).update({ position: left }).eq("id", neighbor.id);
  if (secondError) throw secondError;
  invalidateTable(table);
}

export async function removeStorageFiles(paths) {
  if (!supabase) return;
  const keys = [...new Set((paths || []).filter((path) => path && !/^https?:\/\//i.test(path)))];
  if (!keys.length) return;
  await supabase.storage.from("media").remove(keys);
}
