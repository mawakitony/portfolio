<template>
  <div ref="pageRef" class="public-page projects">
    <section class="projects-hero">
      <SectionHeader as="h1" motion="hero" :eyebrow="t('projectsPage.pill')" :title="t('projectsPage.pageTitle')" />
      <p class="public-lead">{{ t("projectsPage.intro") }}</p>
      <p class="projects-count">{{ totalLabel }}</p>
      <div class="filters" role="group" :aria-label="t('projectsPage.filters')">
        <button
          v-for="filter in filters"
          :key="filter.id"
          type="button"
          :aria-pressed="active === filter.id"
          @click="setFilter(filter.id)"
        >
          {{ filter.label }}
        </button>
      </div>
      <p class="projects-live" aria-live="polite">{{ shownLabel }}</p>
    </section>

    <section v-if="featured && showFeatured" class="featured" data-reveal>
      <Eyebrow>{{ t("projectsPage.featuredEyebrow") }}</Eyebrow>
      <BrowserFrame>
        <img
          v-if="featured.image"
          :src="featured.image"
          :srcset="srcset(featured)"
          sizes="(max-width: 900px) 92vw, 1100px"
          :width="featured.imageWidth || 1200"
          :height="featured.imageHeight || 750"
          :alt="featured.alt || featured.titre"
          decoding="async"
          fetchpriority="high"
        />
      </BrowserFrame>
      <div class="featured-copy">
        <Eyebrow>{{ t("projectsPage.sectionWebTitle") }}</Eyebrow>
        <h2>{{ featured.titre }}</h2>
        <p v-if="featured.probleme || featured.resultat">
          <template v-if="featured.probleme && featured.resultat">{{ featured.probleme }} → {{ featured.resultat }}</template>
          <template v-else>{{ featured.probleme || featured.resultat }}</template>
        </p>
        <ul v-if="featured.technologies?.length" class="tech-pills">
          <li v-for="tech in featured.technologies" :key="tech">{{ tech }}</li>
        </ul>
        <Button :to="`/projets/${featured.slug}`" arrow>{{ t("projectsPage.readCase") }}</Button>
      </div>
    </section>

    <section v-if="loading" class="case-grid" aria-busy="true">
      <article v-for="index in 4" :key="index" class="skeleton" role="status"></article>
    </section>

    <section v-else-if="visibleCases.length" class="case-grid-wrap">
      <SectionHeader :eyebrow="t('projectsPage.casesEyebrow')" :title="t('projectsPage.sectionWebTitle')" />
      <div ref="gridRef" class="case-grid">
        <CaseCard
          v-for="item in visibleCases"
          :key="item.slug"
          :data-flip-id="item.slug"
          :slug="item.slug"
          :image="item.image"
          :srcset="srcset(item)"
          :width="item.imageWidth"
          :height="item.imageHeight"
          :eyebrow="t('projectsPage.sectionWebTitle')"
          :title="item.titre"
          :problem="item.probleme"
          :result="item.resultat"
          :back="backImage(item)"
          :pills="casePills(item)"
          :to="`/projets/${item.slug}`"
          :link-label="t('projectsPage.readCase')"
        />
      </div>
    </section>

    <section v-if="!loading && showPosters && visiblePosters.length" class="posters-section" data-reveal>
      <SectionHeader :eyebrow="t('projectsPage.postersEyebrow')" :title="t('projectsPage.sectionGraphTitle')" />
      <div class="poster-masonry">
        <button
          v-for="(item, index) in visiblePosters"
          :key="item.slug"
          type="button"
          class="poster-tile"
          data-cursor="open"
          @click="openPoster(index)"
        >
          <img
            :src="item.image"
            :srcset="srcset(item)"
            sizes="(max-width: 700px) 46vw, 280px"
            :width="item.imageWidth || 600"
            :height="item.imageHeight || 800"
            :alt="item.alt || item.titre"
            loading="lazy"
            decoding="async"
          />
          <span class="poster-label">{{ item.titre }}</span>
        </button>
      </div>
    </section>

    <p v-if="!loading && !visibleCases.length && !(showPosters && visiblePosters.length)" class="public-copy empty">
      {{ t("projectsPage.emptySearch") }}
      <Button variant="ghost" @click="setFilter('tous')">{{ t("projectsPage.reset") }}</Button>
    </p>

    <PosterLightbox
      :posters="lightboxPosters"
      :index="lightIndex"
      :open="lightOpen"
      @close="lightOpen = false"
      @move="moveLight"
    />
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useCursorBadge } from "../composables/useCursorBadge";
import { useReveal } from "../composables/useReveal";
import { onMotionReady } from "../composables/useSmoothScroll";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import BrowserFrame from "../components/ui/BrowserFrame.vue";
import Button from "../components/ui/Button.vue";
import CaseCard from "../components/ui/CaseCard.vue";
import Eyebrow from "../components/ui/Eyebrow.vue";
import SectionHeader from "../components/ui/SectionHeader.vue";
import PosterLightbox from "../components/PosterLightbox.vue";
import { assetUrl, presentProject } from "../lib/content";
import { fallbackBundle } from "../data/fallback";
import { usePostersStore, useProjectImagesStore, useProjectsStore } from "../stores";

const route = useRoute();
const router = useRouter();
const pageRef = ref(null);
const gridRef = ref(null);
useReveal(pageRef);
useCursorBadge();
const { t, locale } = useI18n();
const projectsStore = useProjectsStore();
const imagesStore = useProjectImagesStore();
const postersStore = usePostersStore();
const lightOpen = ref(false);
const lightIndex = ref(0);
let flipApi = null;
let stopReady = () => {};

const loading = computed(
  () =>
    ["idle", "loading"].includes(projectsStore.status) ||
    ["idle", "loading"].includes(postersStore.status)
);

const webProjects = computed(() => {
  const pending = ["idle", "loading"].includes(projectsStore.status);
  const source = projectsStore.items.length
    ? projectsStore.items
    : pending
      ? fallbackBundle.projects
      : [];
  const origin = projectsStore.items.length ? projectsStore.origin : "local";
  return source
    .filter((item) => item.is_published !== false)
    .map((item) => ({ ...presentProject(item, locale.value, origin), kind: "web" }));
});

const posters = computed(() => {
  const pending = ["idle", "loading"].includes(postersStore.status);
  const source = postersStore.items.length
    ? postersStore.items
    : pending
      ? fallbackBundle.posters
      : [];
  const origin = postersStore.items.length ? postersStore.origin : "local";
  return source
    .filter((item) => item.is_published !== false)
    .map((item) => ({ ...presentProject(item, locale.value, origin), kind: "poster" }));
});

const techFilters = computed(() => {
  const counts = new Map();
  for (const project of webProjects.value) {
    for (const tech of project.technologies || []) {
      const key = String(tech).trim();
      if (!key) continue;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 6)
    .map(([label]) => ({ id: slugify(label), label }));
});

const filters = computed(() => {
  const list = [{ id: "tous", label: t("projectsPage.all") }];
  if (webProjects.value.length) list.push({ id: "sites", label: t("projectsPage.sectionWebTitle") });
  if (posters.value.length) list.push({ id: "affiches", label: t("projectsPage.sectionGraphTitle") });
  list.push(...techFilters.value);
  return list;
});

const active = computed(() => {
  const raw = String(route.query.filtre || "tous").toLowerCase();
  return filters.value.some((item) => item.id === raw) ? raw : "tous";
});

const featured = computed(() => webProjects.value[0] || null);
const showFeatured = computed(() => active.value === "tous" || active.value === "sites");
const showPosters = computed(() => active.value === "tous" || active.value === "affiches");

const visibleCases = computed(() => {
  if (active.value === "affiches") return [];
  if (active.value === "tous" || active.value === "sites") {
    if (!showFeatured.value || !featured.value) return webProjects.value;
    return webProjects.value.filter((item) => item.slug !== featured.value.slug);
  }
  const tech = techFilters.value.find((item) => item.id === active.value);
  if (!tech) return [];
  return webProjects.value.filter((item) =>
    (item.technologies || []).some((value) => slugify(value) === tech.id)
  );
});

const visiblePosters = computed(() => (showPosters.value ? posters.value : []));

const totalCount = computed(() => webProjects.value.length + posters.value.length);
const shownCount = computed(() => {
  if (active.value === "tous") return totalCount.value;
  if (active.value === "sites") return webProjects.value.length;
  if (active.value === "affiches") return posters.value.length;
  return visibleCases.value.length;
});

const totalLabel = computed(() =>
  totalCount.value === 1 ? t("projectsPage.countOne") : t("projectsPage.count", { n: totalCount.value })
);
const shownLabel = computed(() =>
  shownCount.value === 1 ? t("projectsPage.shownOne") : t("projectsPage.shown", { n: shownCount.value })
);

const lightboxPosters = computed(() =>
  visiblePosters.value.map((item) => ({
    titre: item.titre,
    image: item.image,
    alt: item.alt || item.titre,
    width: item.imageWidth,
    height: item.imageHeight,
  }))
);

function slugify(value) {
  return String(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function setFilter(id) {
  const query = { ...route.query };
  if (id === "tous") delete query.filtre;
  else query.filtre = id;
  router.replace({ query });
}

function backImage(project) {
  const extra = imagesStore.items.find(
    (item) => item.project_id === project.id && item.is_published !== false && item.image_path
  );
  if (extra) return assetUrl(extra.image_path, imagesStore.origin);
  if (project.imageSm && project.imageSm !== project.image) return project.imageSm;
  return "";
}

function casePills(project) {
  const pills = [];
  for (const tech of project.technologies || []) {
    if (pills.length >= 3) break;
    if (tech && !pills.includes(tech)) pills.push(tech);
  }
  return pills;
}

function srcset(project) {
  if (!project.imageSm || !project.imageWidth) return undefined;
  return `${project.imageSm} ${project.imageSmWidth || 400}w, ${project.image} ${project.imageWidth}w`;
}

function openPoster(index) {
  lightIndex.value = index;
  lightOpen.value = true;
}

function moveLight(direction) {
  const total = lightboxPosters.value.length;
  if (!total) return;
  lightIndex.value = (lightIndex.value + direction + total) % total;
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

async function animateFilter() {
  if (!gridRef.value || !flipApi || reducedMotion()) return;
  const state = flipApi.getState(gridRef.value.querySelectorAll("[data-flip-id]"));
  await nextTick();
  flipApi.from(state, {
    duration: 0.6,
    ease: "expo.out",
    absolute: true,
    fade: true,
  });
}

watch(active, () => {
  animateFilter();
});

onMounted(() => {
  const hash = String(route.hash || "").replace(/^#/, "");
  if (hash) {
    router.replace({ path: `/projets/${hash}`, hash: "" });
    return;
  }
  stopReady = onMotionReady(async ({ gsap }) => {
    const { Flip } = await import("gsap/Flip");
    gsap.registerPlugin(Flip);
    flipApi = Flip;
  });
});

onBeforeUnmount(() => {
  stopReady();
});
</script>

<style scoped>
.projects-hero {
  display: grid;
  gap: 16px;
}

.projects-count {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-soft);
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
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

.projects-live {
  margin: 0;
  color: var(--ink-soft);
  font-size: 0.875rem;
}

.featured {
  display: grid;
  gap: 24px;
}

.featured-copy {
  display: grid;
  gap: 14px;
  max-width: 40rem;
}

.featured-copy h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.8rem, 4vw, 2.6rem);
  letter-spacing: -0.03em;
}

.featured-copy p {
  margin: 0;
  color: var(--ink-soft);
  line-height: 1.5;
}

.tech-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.tech-pills li {
  padding: 6px 10px;
  border: 1px solid var(--line);
  border-radius: 999px;
  font-size: 0.8125rem;
  color: var(--ink-soft);
}

.case-grid-wrap {
  display: grid;
  gap: 24px;
}

.case-grid {
  display: grid;
  gap: 18px;
}

.skeleton {
  min-height: 320px;
  border-radius: var(--radius-card);
  background: var(--surface-2);
}

.posters-section {
  display: grid;
  gap: 24px;
}

.poster-masonry {
  columns: 1;
  column-gap: 14px;
}

.poster-tile {
  break-inside: avoid;
  display: grid;
  gap: 10px;
  width: 100%;
  margin: 0 0 14px;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.poster-tile img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: var(--radius-card);
  background: var(--surface-2);
}

.poster-label {
  font-family: var(--font-display);
  font-size: 1.05rem;
  letter-spacing: -0.02em;
}

.empty {
  display: grid;
  gap: 16px;
  justify-items: start;
}

@media (min-width: 700px) {
  .case-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .poster-masonry {
    columns: 2;
  }
}

@media (min-width: 1024px) {
  .featured {
    grid-template-columns: 1.3fr 0.9fr;
    align-items: center;
  }

  .poster-masonry {
    columns: 3;
  }
}
</style>
