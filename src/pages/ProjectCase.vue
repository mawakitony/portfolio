<template>
  <div v-if="missing" ref="pageRef" class="public-page project-case">
    <section data-reveal>
      <SectionHeader as="h1" :title="t('projectsPage.notFoundTitle')" />
      <p class="public-lead">{{ t("projectsPage.notFoundText") }}</p>
      <Button to="/mes-projets" arrow>{{ t("projectsPage.backToList") }}</Button>
    </section>
  </div>

  <div v-else-if="project" ref="pageRef" class="public-page project-case">
    <div ref="progress" class="read-progress" aria-hidden="true"></div>

    <nav class="crumbs" :aria-label="t('projectsPage.breadcrumb')">
      <RouterLink to="/mes-projets">{{ t("projectsPage.breadcrumb") }}</RouterLink>
      <span aria-hidden="true">›</span>
      <span>{{ project.titre }}</span>
    </nav>

    <header class="case-hero">
      <SectionHeader as="h1" motion="hero" :title="project.titre" />
      <div class="case-meta">
        <Eyebrow>{{ t("projectsPage.sectionWebTitle") }}</Eyebrow>
        <ul v-if="project.technologies?.length" class="tech-pills">
          <li v-for="tech in project.technologies" :key="tech">{{ tech }}</li>
        </ul>
      </div>
    </header>

    <div ref="visual" class="case-visual" :class="{ 'is-static': visualStatic }">
      <div ref="visualClip" class="visual-clip">
        <BrowserFrame>
          <img
            v-if="project.image"
            ref="visualImg"
            :src="project.image"
            :srcset="srcset(project)"
            sizes="(max-width: 900px) 92vw, 1100px"
            :width="project.imageWidth || 1200"
            :height="project.imageHeight || 750"
            :alt="project.alt || project.titre"
            decoding="async"
            fetchpriority="high"
          />
        </BrowserFrame>
      </div>
    </div>

    <section
      v-for="block in contentBlocks"
      :key="block.key"
      class="case-block"
      data-reveal
    >
      <h2>{{ block.title }}</h2>
      <p>{{ block.text }}</p>
    </section>

    <section v-if="gallery.length" class="case-gallery" data-reveal>
      <h2>{{ t("projectsPage.gallery") }}</h2>
      <div class="gallery-grid">
        <button
          v-for="(image, index) in gallery"
          :key="image.slug || index"
          type="button"
          @click="openGallery(index)"
        >
          <img
            :src="image.src"
            :alt="image.alt"
            :width="image.width || 800"
            :height="image.height || 500"
            loading="lazy"
            decoding="async"
          />
        </button>
      </div>
    </section>

    <div v-if="project.lien_demo || project.lien_github" class="case-links" data-reveal>
      <Button v-if="project.lien_demo" :href="project.lien_demo" arrow>{{ t("projectsPage.viewDemo") }}</Button>
      <Button v-if="project.lien_github" :href="project.lien_github" variant="ghost">{{ t("projectsPage.viewCode") }}</Button>
    </div>

    <RouterLink v-if="next" :to="`/projets/${next.slug}`" class="next-card" data-reveal>
      <Eyebrow>{{ t("projectsPage.nextProject") }}</Eyebrow>
      <img
        v-if="next.image"
        :src="next.image"
        :alt="next.alt || next.titre"
        :width="next.imageWidth || 800"
        :height="next.imageHeight || 500"
        loading="lazy"
        decoding="async"
      />
      <strong>{{ next.titre }}</strong>
    </RouterLink>

    <section class="case-cta" data-reveal>
      <SectionHeader :title="t('projectsPage.similarCta')" />
      <Button to="/contact" arrow>{{ t("projectsPage.similarButton") }}</Button>
    </section>

    <PosterLightbox
      :posters="lightboxItems"
      :index="lightIndex"
      :open="lightOpen"
      @close="lightOpen = false"
      @move="moveLight"
    />
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useReveal } from "../composables/useReveal";
import { ensureScrollTrigger, onMotionReady } from "../composables/useSmoothScroll";
import { RouterLink, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { useHead } from "@unhead/vue";
import BrowserFrame from "../components/ui/BrowserFrame.vue";
import Button from "../components/ui/Button.vue";
import Eyebrow from "../components/ui/Eyebrow.vue";
import SectionHeader from "../components/ui/SectionHeader.vue";
import PosterLightbox from "../components/PosterLightbox.vue";
import { assetUrl, localized, presentProject } from "../lib/content";
import { fallbackBundle } from "../data/fallback";
import { useProjectImagesStore, useProjectsStore } from "../stores";

const SITE = "https://portfolio-statique.vercel.app";
const route = useRoute();
const pageRef = ref(null);
useReveal(pageRef);
const { t, locale } = useI18n();
const projectsStore = useProjectsStore();
const imagesStore = useProjectImagesStore();

const progress = ref(null);
const visual = ref(null);
const visualClip = ref(null);
const visualImg = ref(null);
const visualStatic = ref(true);
const lightOpen = ref(false);
const lightIndex = ref(0);
let stopReady = () => {};
let motionContext;

const pending = computed(() => ["idle", "loading"].includes(projectsStore.status));
const sourceProjects = computed(() => {
  const list = projectsStore.items.length
    ? projectsStore.items
    : pending.value
      ? fallbackBundle.projects
      : [];
  const origin = projectsStore.items.length ? projectsStore.origin : "local";
  return list
    .filter((item) => item.is_published !== false)
    .map((item) => presentProject(item, locale.value, origin));
});

const project = computed(() =>
  sourceProjects.value.find((item) => item.slug === route.params.slug) || null
);
const missing = computed(() => !pending.value && !project.value);

const next = computed(() => {
  if (!project.value) return null;
  const list = sourceProjects.value;
  const index = list.findIndex((item) => item.slug === project.value.slug);
  if (index < 0) return null;
  return list[(index + 1) % list.length] || null;
});

const contentBlocks = computed(() => {
  if (!project.value) return [];
  return [
    { key: "contexte", title: t("projectsPage.contexte"), text: project.value.contexte },
    { key: "probleme", title: t("projectsPage.probleme"), text: project.value.probleme },
    { key: "solution", title: t("projectsPage.solution"), text: project.value.solution },
    { key: "resultat", title: t("projectsPage.resultat"), text: project.value.resultat },
    { key: "role", title: t("projectsPage.role"), text: project.value.role },
  ].filter((block) => block.text);
});

const gallery = computed(() => {
  if (!project.value) return [];
  return imagesStore.items
    .filter((item) => item.project_id === project.value.id && item.is_published !== false && item.image_path)
    .map((item) => ({
      slug: item.slug,
      src: assetUrl(item.image_path, imagesStore.origin),
      alt: localized(item, "alt", locale.value) || project.value.titre,
      width: item.image_width,
      height: item.image_height,
    }));
});

const lightboxItems = computed(() =>
  gallery.value.map((item) => ({
    titre: project.value?.titre || "",
    image: item.src,
    alt: item.alt,
    width: item.width,
    height: item.height,
  }))
);

const pageTitle = computed(() =>
  project.value ? `${project.value.titre} | Mawaki Assiki` : t("projectsPage.notFoundTitle")
);
const pageDescription = computed(
  () => project.value?.probleme || project.value?.description || t("projectsPage.intro")
);
const pageImage = computed(() => project.value?.image || `${SITE}/og-image.jpg`);

useHead({
  title: pageTitle,
  meta: [
    { name: "description", content: pageDescription },
    { property: "og:title", content: pageTitle },
    { property: "og:description", content: pageDescription },
    { property: "og:image", content: pageImage },
    { property: "og:type", content: "article" },
    { property: "og:url", content: computed(() => `${SITE}/projets/${route.params.slug || ""}`) },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: pageTitle },
    { name: "twitter:description", content: pageDescription },
    { name: "twitter:image", content: pageImage },
  ],
  link: [{ rel: "canonical", href: computed(() => `${SITE}/projets/${route.params.slug || ""}`) }],
  script: computed(() => {
    if (!project.value) return undefined;
    return [
      {
        type: "application/ld+json",
        textContent: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.value.titre,
          description: pageDescription.value,
          image: pageImage.value,
          url: `${SITE}/projets/${project.value.slug}`,
          author: { "@type": "Person", name: "Mawaki Assiki" },
        }),
      },
    ];
  }),
});

function srcset(item) {
  if (!item.imageSm || !item.imageWidth) return undefined;
  return `${item.imageSm} ${item.imageSmWidth || 400}w, ${item.image} ${item.imageWidth}w`;
}

function openGallery(index) {
  lightIndex.value = index;
  lightOpen.value = true;
}

function moveLight(direction) {
  const total = lightboxItems.value.length;
  if (!total) return;
  lightIndex.value = (lightIndex.value + direction + total) % total;
}

function onScreen(el) {
  if (!el) return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function setupMotion(gsap) {
  motionContext?.revert();
  if (!project.value) return;
  ensureScrollTrigger().then((ScrollTrigger) => {
    if (!ScrollTrigger) return;
    motionContext = gsap.context(() => {
      if (progress.value) {
        gsap.set(progress.value, { scaleX: 0, transformOrigin: "left center" });
        gsap.to(progress.value, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: pageRef.value,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        });
      }

      const clip = visualClip.value;
      const img = visualImg.value;
      if (clip) {
        const already = onScreen(visual.value);
        visualStatic.value = already || reducedMotion();
        if (visualStatic.value) {
          clip.style.clipPath = "inset(0)";
          if (img) img.style.transform = "scale(1)";
        } else {
          gsap.set(clip, { clipPath: "inset(100% 0 0 0)" });
          if (img) gsap.set(img, { scale: 1.15 });
          const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
          tl.to(clip, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2 }, 0);
          if (img) tl.to(img, { scale: 1, duration: 1.6 }, 0);
        }
      }
    }, pageRef.value);
    ScrollTrigger.refresh();
  });
}

watch(
  () => route.params.slug,
  async () => {
    await nextTick();
    lightOpen.value = false;
    onMotionReady(({ gsap }) => setupMotion(gsap));
  }
);

onMounted(async () => {
  await nextTick();
  if (reducedMotion() || onScreen(visual.value)) visualStatic.value = true;
  stopReady = onMotionReady(({ gsap }) => setupMotion(gsap));
});

onBeforeUnmount(() => {
  stopReady();
  motionContext?.revert();
});
</script>

<style scoped>
.read-progress {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 40;
  width: 100%;
  height: 2px;
  background: var(--accent);
  transform: scaleX(0);
  transform-origin: left center;
  pointer-events: none;
}

.crumbs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  color: var(--ink-soft);
  font-size: 0.875rem;
}

.crumbs a {
  color: var(--accent);
  text-decoration: none;
}

.case-hero,
.case-block,
.case-gallery,
.case-links,
.case-cta {
  display: grid;
  gap: 16px;
}

.case-meta {
  display: grid;
  gap: 12px;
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

.case-visual {
  width: 100%;
}

.visual-clip {
  clip-path: inset(0);
}

.case-block h2,
.case-gallery h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.5rem, 3vw, 2rem);
  letter-spacing: -0.03em;
}

.case-block p {
  margin: 0;
  max-width: 40rem;
  color: var(--ink-soft);
  font-size: var(--text-body);
  line-height: 1.55;
}

.gallery-grid {
  display: grid;
  gap: 12px;
}

.gallery-grid button {
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}

.gallery-grid img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: var(--radius-card);
}

.case-links {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.next-card {
  display: grid;
  gap: 14px;
  padding: 20px;
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--surface);
  color: inherit;
  text-decoration: none;
}

.next-card img {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  object-position: top;
  border-radius: 18px;
}

.next-card strong {
  font-family: var(--font-display);
  font-size: 1.5rem;
  letter-spacing: -0.03em;
}

@media (min-width: 720px) {
  .gallery-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
