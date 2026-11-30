<template>
  <div ref="pageRef" class="public-page">
    <section data-reveal>
      <SectionHeader as="h1" :eyebrow="t('projectsPage.pill')" :title="t('projectsPage.pageTitle')" />
      <p class="public-lead">{{ t("projectsPage.intro") }}</p>
      <p v-if="searchQuery" class="public-copy">
        {{ t("projectsPage.filterActive") }} : « {{ searchQuery }} »
        <RouterLink to="/mes-projets">{{ t("projectsPage.reset") }}</RouterLink>
      </p>
      <div class="filters" role="group" :aria-label="t('projectsPage.filters')">
        <button v-for="filter in filters" :key="filter.id" type="button" :aria-pressed="active === filter.id" @click="active = filter.id">
          {{ filter.label }}
        </button>
      </div>
    </section>

    <section v-if="video.src" data-reveal>
      <video
        :src="video.src"
        :poster="video.poster"
        :width="video.width || 1280"
        :height="video.height || 720"
        muted
        playsinline
        loop
        :autoplay="!reduce"
        preload="metadata"
      ></video>
    </section>

    <section v-if="loading" class="list">
      <article v-for="index in 4" :key="index" class="skeleton" role="status"></article>
    </section>
    <section v-else-if="visible.length" class="list" data-reveal-stagger>
      <div v-for="item in visible" :key="item.slug">
        <CaseCard
          :slug="item.slug"
          :image="item.image"
          :srcset="srcset(item)"
          :width="item.imageWidth"
          :height="item.imageHeight"
          :eyebrow="item.kind === 'poster' ? t('projectsPage.sectionGraphTitle') : t('projectsPage.sectionWebTitle')"
          :title="item.titre"
          :problem="item.probleme"
          :result="item.resultat"
          :back="backImage(item)"
          :pills="casePills(item)"
        />
        <p v-if="item.lien_demo || item.lien_github || (item.kind === 'poster' && item.image)" class="links">
          <a v-if="item.lien_demo" :href="item.lien_demo" target="_blank" rel="noopener noreferrer">{{ t("projectsPage.viewDemo") }}</a>
          <a v-if="item.lien_github" :href="item.lien_github" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a v-if="item.kind === 'poster' && item.image" :href="item.image" download>{{ t("projectsPage.downloadImage") }}</a>
        </p>
      </div>
    </section>
    <p v-else class="public-copy">{{ searchQuery ? t("projectsPage.emptySearch") : t("projectsPage.empty") }}</p>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useCursorBadge } from "../composables/useCursorBadge";
import { useReveal } from "../composables/useReveal";
import { RouterLink, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import CaseCard from "../components/ui/CaseCard.vue";
import SectionHeader from "../components/ui/SectionHeader.vue";
import { assetUrl, presentProject } from "../lib/content";
import { usePostersStore, useProjectImagesStore, useProjectsStore, useVideosStore } from "../stores";

const route = useRoute();
const pageRef = ref(null);
useReveal(pageRef);
useCursorBadge();
const { t, locale } = useI18n();
const projectsStore = useProjectsStore();
const imagesStore = useProjectImagesStore();
const postersStore = usePostersStore();
const videos = useVideosStore();
const active = ref("all");
const reduce = ref(false);

const loading = computed(() => ["idle", "loading"].includes(projectsStore.status) || ["idle", "loading"].includes(postersStore.status));
const searchQuery = computed(() => String(route.query.q || "").trim().toLowerCase());
const filters = computed(() => [
  { id: "all", label: t("projectsPage.all") },
  { id: "web", label: t("projectsPage.sectionWebTitle") },
  { id: "poster", label: t("projectsPage.sectionGraphTitle") },
]);
const items = computed(() => [
  ...projectsStore.items.filter((item) => item.is_published !== false).map((item) => ({ ...presentProject(item, locale.value, projectsStore.origin), kind: "web" })),
  ...postersStore.items.filter((item) => item.is_published !== false).map((item) => ({ ...presentProject(item, locale.value, postersStore.origin), kind: "poster" })),
]);
const visible = computed(() =>
  items.value.filter((item) => {
    if (active.value !== "all" && item.kind !== active.value) return false;
    if (!searchQuery.value) return true;
    return [item.titre, item.description, item.contexte, item.probleme, item.solution, item.resultat]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(searchQuery.value);
  })
);
function backImage(project) {
  const extra = imagesStore.items.find((item) => item.project_id === project.id && item.is_published !== false && item.image_path);
  if (extra) return assetUrl(extra.image_path, imagesStore.origin);
  if (project.imageSm && project.imageSm !== project.image) return project.imageSm;
  return "";
}

function casePills(project) {
  const pills = [];
  if (project.contexte) pills.push(project.contexte);
  for (const tech of project.technologies || []) {
    if (pills.length >= 3) break;
    if (tech && !pills.includes(tech)) pills.push(tech);
  }
  const result = String(project.resultat || "").trim();
  if (result && result.length <= 72 && !pills.includes(result)) pills.push(result);
  return pills;
}

const video = computed(() => {
  const row = videos.items.find((item) => item.placement === "hero" && item.page === "projects" && item.is_published !== false);
  if (!row) return { src: "" };
  return {
    src: row.source === "url" ? row.url || "" : assetUrl(row.file_path, videos.origin),
    poster: assetUrl(row.poster_path, videos.origin),
    width: row.poster_width,
    height: row.poster_height,
  };
});

function srcset(project) {
  if (!project.imageSm || !project.imageWidth) return undefined;
  return `${project.imageSm} ${project.imageSmWidth || 400}w, ${project.image} ${project.imageWidth}w`;
}

onMounted(() => {
  reduce.value = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
});
</script>

<style scoped>
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 20px;
}

.filters button {
  min-height: 44px;
  padding: 0 16px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--ink);
  font: inherit;
  cursor: pointer;
}

.filters button[aria-pressed="true"] {
  background: var(--ink);
  color: var(--paper);
}

.list {
  display: grid;
  gap: 18px;
}

.skeleton {
  min-height: 320px;
  border-radius: var(--radius-card);
  background: var(--surface-2);
}

.links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  margin: 10px 0 0;
}

.links a {
  color: var(--accent);
  font-weight: 600;
}

video {
  width: 100%;
  height: auto;
  border-radius: var(--radius-card);
}

@media (min-width: 760px) {
  .list {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
