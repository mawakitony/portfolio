import { defineContentStore } from "./defineContent";
import { fallbackBundle } from "../data/fallback";

export const useProfileStore = defineContentStore("profile", {
  table: "profile",
  single: true,
  fallback: () => fallbackBundle.profile,
});

export const useSettingsStore = defineContentStore("settings", {
  table: "settings",
  single: true,
  fallback: () => fallbackBundle.settings,
});

export const useServicesStore = defineContentStore("services", {
  table: "services",
  fallback: () => fallbackBundle.services,
});

export const useProjectsStore = defineContentStore("projects", {
  table: "projects",
  fallback: () => fallbackBundle.projects,
});

export const useProjectImagesStore = defineContentStore("projectImages", {
  table: "project_images",
  fallback: () => fallbackBundle.projectImages,
});

export const usePostersStore = defineContentStore("posters", {
  table: "posters",
  fallback: () => fallbackBundle.posters,
});

export const useVideosStore = defineContentStore("videos", {
  table: "videos",
  fallback: () => fallbackBundle.videos,
});

export const useSkillCategoriesStore = defineContentStore("skillCategories", {
  table: "skill_categories",
  fallback: () => fallbackBundle.skillCategories,
});

export const useSkillsStore = defineContentStore("skills", {
  table: "skills",
  fallback: () => fallbackBundle.skills,
});

export const useCertificatesStore = defineContentStore("certificates", {
  table: "certificates",
  fallback: () => fallbackBundle.certificates,
});

export const useTestimonialsStore = defineContentStore("testimonials", {
  table: "testimonials",
  fallback: () => fallbackBundle.testimonials,
});

export const useSocialLinksStore = defineContentStore("socialLinks", {
  table: "social_links",
  fallback: () => fallbackBundle.socialLinks,
});

export const useStatsStore = defineContentStore("stats", {
  table: "stats",
  fallback: () => [],
});

const publicStores = [
  useProfileStore,
  useSettingsStore,
  useServicesStore,
  useProjectsStore,
  useProjectImagesStore,
  usePostersStore,
  useVideosStore,
  useSkillCategoriesStore,
  useSkillsStore,
  useCertificatesStore,
  useTestimonialsStore,
  useSocialLinksStore,
  useStatsStore,
];

export function loadPublicContent() {
  return Promise.all(publicStores.map((useStore) => useStore().load()));
}
