<template>
  <div ref="pageRef" class="public-page">
    <section data-reveal>
      <SectionHeader as="h1" :eyebrow="t('skills.pill')" :title="t('skills.pageTitle')" />
      <p class="public-lead">{{ t("skills.intro") }}</p>
      <p v-if="searchQuery" class="public-copy">
        {{ t("skills.filterActive") }} : « {{ searchQuery }} »
        <RouterLink to="/competences">{{ t("skills.reset") }}</RouterLink>
      </p>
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

    <section data-reveal>
      <div class="tabs" role="tablist" :aria-label="t('skills.tablistAria')">
        <button
          v-for="tab in tabs"
          :key="tab.slug"
          type="button"
          role="tab"
          :aria-selected="tab.slug === activeTab"
          @click="activeTab = tab.slug"
        >
          {{ tab.label }}
        </button>
      </div>
      <ul v-if="tools.length" class="tools" data-reveal-stagger>
        <li v-for="tool in tools" :key="tool.name">
          <img v-if="tool.icon" :src="tool.icon" alt="" width="28" height="28" />
          <span>{{ tool.name }}</span>
          <span class="meter" :style="{ '--level': `${tool.level}%` }"><span></span></span>
          <strong>{{ tool.level }}</strong>
        </li>
      </ul>
      <p v-else-if="searchQuery" class="public-copy">{{ t("skills.noToolsMatch", { q: searchQuery }) }}</p>
    </section>

    <section v-if="recent.length" data-reveal>
      <SectionHeader :eyebrow="t('skills.portfolioPill')" :title="t('skills.recentTitle')" />
      <p class="public-copy">{{ t("skills.recentSubtitle") }}</p>
      <div class="recent" data-reveal-stagger>
        <CaseCard
          v-for="item in recent"
          :key="item.slug"
          :image="item.image"
          :srcset="srcset(item)"
          :width="item.imageWidth"
          :height="item.imageHeight"
          :eyebrow="item.contexte"
          :title="item.titre"
          :problem="item.probleme"
          :result="item.resultat"
          :to="item.kind === 'poster' ? '/mes-projets?filtre=affiches' : `/projets/${item.slug}`"
          :link-label="t('site.readCase')"
        />
      </div>
      <Button to="/mes-projets" variant="ghost">{{ t("skills.seeAll") }}</Button>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useReveal } from "../composables/useReveal";
import { RouterLink, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import Button from "../components/ui/Button.vue";
import CaseCard from "../components/ui/CaseCard.vue";
import SectionHeader from "../components/ui/SectionHeader.vue";
import { assetUrl, localized, presentProject } from "../lib/content";
import { usePostersStore, useProjectsStore, useSkillCategoriesStore, useSkillsStore, useVideosStore } from "../stores";

const route = useRoute();
const pageRef = ref(null);
useReveal(pageRef);
const { t, locale } = useI18n();
const categoriesStore = useSkillCategoriesStore();
const skillsStore = useSkillsStore();
const projectsStore = useProjectsStore();
const postersStore = usePostersStore();
const videos = useVideosStore();
const activeTab = ref("");
const reduce = ref(false);

const tabs = computed(() =>
  categoriesStore.items
    .filter((item) => item.is_published !== false)
    .map((item) => ({ id: item.id, slug: item.slug, label: localized(item, "name", locale.value) }))
);
const searchQuery = computed(() => String(route.query.q || "").trim().toLowerCase());
const tools = computed(() => {
  const tab = tabs.value.find((item) => item.slug === activeTab.value);
  if (!tab) return [];
  return skillsStore.items
    .filter((item) => item.is_published !== false)
    .filter((item) => (item.category_id && tab.id ? item.category_id === tab.id : item.category_slug === tab.slug))
    .map((item) => ({
      name: localized(item, "name", locale.value),
      level: Number(item.level) || 0,
      icon: item.icon_url,
    }))
    .filter((item) => !searchQuery.value || item.name.toLowerCase().includes(searchQuery.value));
});
const recent = computed(() =>
  [
    ...projectsStore.items
      .filter((item) => item.is_published !== false)
      .map((item) => ({ ...presentProject(item, locale.value, projectsStore.origin), kind: "web" })),
    ...postersStore.items
      .filter((item) => item.is_published !== false)
      .map((item) => ({ ...presentProject(item, locale.value, postersStore.origin), kind: "poster" })),
  ].slice(0, 3)
);
const video = computed(() => {
  const row = videos.items.find((item) => item.placement === "hero" && item.page === "skills" && item.is_published !== false);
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

watch(tabs, (list) => {
  if (!list.length) return;
  if (!list.some((tab) => tab.slug === activeTab.value)) activeTab.value = list[0].slug;
}, { immediate: true });

onMounted(() => {
  reduce.value = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
});
</script>

<style scoped>
.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tabs button {
  min-height: 44px;
  padding: 0 16px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--ink);
  font: inherit;
  cursor: pointer;
}

.tabs button[aria-selected="true"] {
  background: var(--ink);
  color: var(--paper);
}

.tools {
  display: grid;
  gap: 12px;
  margin: 24px 0 0;
  padding: 0;
  list-style: none;
}

.tools li {
  display: grid;
  grid-template-columns: 28px 1fr auto;
  gap: 8px 14px;
  align-items: center;
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--surface);
}

.meter {
  grid-column: 2 / -1;
  height: 6px;
  border-radius: var(--radius-pill);
  background: var(--surface-2);
}

.meter span {
  display: block;
  width: var(--level);
  height: 100%;
  border-radius: inherit;
  background: var(--accent);
}

.recent {
  display: grid;
  gap: 18px;
  margin: 28px 0;
}

video {
  width: 100%;
  height: auto;
  border-radius: var(--radius-card);
  background: var(--surface-2);
}

@media (min-width: 760px) {
  .recent {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
