<template>
  <div ref="pageRef" class="public-page home">
    <section class="hero">
      <div>
        <SectionHeader as="h1" motion="hero" :eyebrow="t('home.heroEyebrow')" :title="t('home.heroTitle')" />
        <p class="public-lead">{{ t("home.heroSubtitle") }}</p>
        <ul v-if="proofs.length" class="hero-proofs">
          <li v-for="proof in proofs" :key="proof">{{ proof }}</li>
        </ul>
        <div class="public-actions">
          <div class="hero-cta">
            <Button to="/contact" arrow>{{ t("site.start") }}</Button>
            <a
              ref="waInline"
              class="wa-btn"
              :class="{ 'is-waving': waving, 'is-wave-once': waveOnce }"
              href="https://wa.me/22870546096"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="t('home.whatsapp')"
              @mouseenter="replayWave"
              @focus="replayWave"
              @animationend="onWaveEnd"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.865 9.865 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" fill="currentColor" />
              </svg>
            </a>
          </div>
          <Button to="/mes-projets" variant="ghost" arrow>{{ t("site.cases") }}</Button>
        </div>
      </div>
      <ProjectDeck v-if="deck.length" :cards="deck" />
      <div v-else-if="loading" class="hero-deck-skeleton" role="status"></div>
      <div v-else class="hero-fallback">
        <p>{{ t("site.logo") }}</p>
      </div>
    </section>

    <Marquee v-if="skillLogos.length" data-reveal :items="skillLogos" />

    <section class="cases-band">
      <div class="cases-band-photo">
        <img
          :src="casesPhoto"
          width="735"
          height="412"
          alt=""
          loading="lazy"
          decoding="async"
        />
      </div>
      <div class="cases-band-copy">
        <p class="cases-band-kicker">{{ t("home.casesEyebrow") }}</p>
        <h2>
          {{ casesLead.before }}<em v-if="casesLead.em">{{ casesLead.em }}</em>{{ casesLead.after }}
        </h2>
        <p v-if="featuredCase?.probleme">{{ featuredCase.probleme }}</p>
        <Button to="/mes-projets" variant="paper" arrow>{{ t("site.cases") }}</Button>
      </div>
    </section>

    <section v-if="loadingOffers || offers.length" id="offres">
      <SectionHeader :eyebrow="t('home.offersEyebrow')" :title="t('home.offersTitle')" />
      <div v-if="loadingOffers" class="offer-grid">
        <article v-for="offer in placeholderOffers" :key="offer.slug" class="offer is-placeholder" role="status">
          <h3>
            <img
              v-if="offerIcon(offer.slug)"
              class="card-icon"
              :class="{ 'is-light': offerIconBg(offer.slug) }"
              :src="offerIcon(offer.slug)"
              alt=""
              width="28"
              height="28"
              loading="lazy"
              decoding="async"
            />
            <span>{{ localized(offer, "title", locale) }}</span>
          </h3>
          <p>{{ localized(offer, "description", locale) }}</p>
        </article>
      </div>
      <div v-else class="offer-grid" data-reveal-stagger>
        <article v-for="offer in offers" :key="offer.slug" class="offer">
          <h3>
            <img
              v-if="offerIcon(offer.slug)"
              class="card-icon"
              :class="{ 'is-light': offerIconBg(offer.slug) }"
              :src="offerIcon(offer.slug)"
              alt=""
              width="28"
              height="28"
              loading="lazy"
              decoding="async"
            />
            <span>{{ localized(offer, "title", locale) }}</span>
          </h3>
          <p>{{ localized(offer, "description", locale) }}</p>
        </article>
      </div>
    </section>

    <section id="processus">
      <SectionHeader :eyebrow="t('home.processEyebrow')" :title="t('home.processTitle')" />
      <ol class="steps" data-reveal-stagger>
        <li v-for="step in steps" :key="step.title">
          <strong>
            <img
              class="card-icon"
              :class="{ 'is-light': step.light }"
              :src="step.icon"
              alt=""
              width="28"
              height="28"
              loading="lazy"
              decoding="async"
            />
            <span>{{ step.title }}</span>
          </strong>
          <span>{{ step.text }}</span>
        </li>
      </ol>
    </section>

    <div class="figures-slot">
      <component :is="figuresView" v-if="figuresView" />
    </div>

    <section class="ask" data-reveal>
      <h2>{{ t("site.projectAsk") }}</h2>
      <div class="choices" data-reveal-stagger>
        <RouterLink v-for="choice in choices" :key="choice.type" :to="{ path: '/contact', query: { type: choice.type } }">
          {{ choice.label }}
        </RouterLink>
      </div>
    </section>

    <TestimonialsShowcase
      :items="quotes"
      :eyebrow="t('home.quotesEyebrow')"
      :title="t('home.quotesTitle')"
      :origin="testimonialsStore.origin"
      always-show
    />
    <Teleport to="body">
    <a
      v-show="waPinned"
      class="wa-btn wa-float"
      :class="{ 'is-waving': waving, 'is-wave-once': waveOnce }"
      href="https://wa.me/22870546096"
      target="_blank"
      rel="noopener noreferrer"
      tabindex="-1"
      aria-hidden="true"
      @animationend="onWaveEnd"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.865 9.865 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" fill="currentColor" />
      </svg>
    </a>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, shallowRef } from "vue";
import { RouterLink } from "vue-router";
import { useI18n } from "vue-i18n";
import { useCursorBadge } from "../composables/useCursorBadge";
import { useReveal } from "../composables/useReveal";
import Button from "../components/ui/Button.vue";
import Marquee from "../components/ui/Marquee.vue";
import ProjectDeck from "../components/ProjectDeck.vue";
import SectionHeader from "../components/ui/SectionHeader.vue";
import TestimonialsShowcase from "../components/TestimonialsShowcase.vue";
import { fallbackBundle } from "../data/fallback";
import { localized, presentProject } from "../lib/content";
import { coarsePointer, enqueueMotion } from "../motion/queue";
import { useProjectsStore, useServicesStore, useSkillsStore, useTestimonialsStore } from "../stores";

const { t, locale } = useI18n();
const assetBase = import.meta.env.BASE_URL || "/";
const casesPhoto = `${assetBase.endsWith("/") ? assetBase : `${assetBase}/`}cases-handshake.webp`;
const pageRef = ref(null);
const figuresView = shallowRef(null);
let stopMagnet = () => {};
let figuresObserver;
const waving = ref(false);
const waveOnce = ref(false);
const waInline = ref(null);
const waPinned = ref(false);
let waObserver;
useReveal(pageRef);
useCursorBadge();
function replayWave() {
  if (waving.value || waveOnce.value) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || coarsePointer()) return;
  waveOnce.value = true;
}

function onWaveEnd(event) {
  if (!String(event.animationName || "").startsWith("wa-wave")) return;
  waving.value = false;
  waveOnce.value = false;
}

onMounted(() => {
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && !coarsePointer()) waving.value = true;
  const slot = pageRef.value?.querySelector(".figures-slot");
  const start = () => {
    if (figuresView.value) return;
    import("../components/Figures.vue").then((mod) => {
      figuresView.value = mod.default;
    });
  };
  if (slot && "IntersectionObserver" in window) {
    figuresObserver = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      figuresObserver.disconnect();
      start();
    }, { rootMargin: "300px" });
    figuresObserver.observe(slot);
  } else start();
  enqueueMotion(() => import("../motion/magnet.js").then((mod) => {
    const nodes = document.querySelectorAll(".hero-cta .ui-btn, .hero-cta .wa-btn");
    if (nodes?.length) stopMagnet = mod.attachMagnet(nodes);
  }), { skipOnCoarse: true, priority: 70 });
  if (waInline.value) {
    waObserver = new IntersectionObserver(([entry]) => {
      waPinned.value = !entry.isIntersecting;
    });
    waObserver.observe(waInline.value);
  }
});

onUnmounted(() => {
  stopMagnet();
  waObserver?.disconnect();
  figuresObserver?.disconnect();
});
const projectsStore = useProjectsStore();
const servicesStore = useServicesStore();
const skillsStore = useSkillsStore();
const testimonialsStore = useTestimonialsStore();

const loading = computed(() => ["idle", "loading"].includes(projectsStore.status));
const loadingOffers = computed(() => ["idle", "loading"].includes(servicesStore.status));
const projects = computed(() =>
  projectsStore.items
    .filter((item) => item.is_published !== false)
    .map((item) => presentProject(item, locale.value, projectsStore.origin))
);
const cases = computed(() => projects.value.slice(0, 3));
const featuredCase = computed(() => (loading.value ? placeholderCases.value[0] : cases.value[0]) || null);
const casesLead = computed(() => {
  const match = String(t("home.casesTitle")).match(/^(.*?)\*([^*]+)\*(.*)$/);
  if (!match) return { before: t("home.casesTitle"), em: "", after: "" };
  return { before: match[1], em: match[2], after: match[3] };
});
const placeholderCases = computed(() =>
  fallbackBundle.projects
    .filter((item) => item.is_published !== false && item.image_path)
    .slice(0, 3)
    .map((item) => presentProject(item, locale.value, "remote"))
);
const placeholderOffers = computed(() =>
  fallbackBundle.services.filter((item) => item.is_published !== false).slice(0, 3)
);
function hasCover(item) {
  return Boolean(item?.image);
}

function landscapeScore(item) {
  const width = Number(item?.imageWidth) || 0;
  const height = Number(item?.imageHeight) || 0;
  if (!width || !height) return 1;
  return width >= height ? 2 : 0;
}

function deckCard(item) {
  return {
    slug: item.slug,
    titre: item.titre,
    contexte: item.contexte,
    image: item.image,
    srcset: srcset(item),
    imageWidth: item.imageWidth,
    imageHeight: item.imageHeight,
    alt: item.titre,
    url: frameUrl(item),
  };
}

const deck = computed(() => {
  const pending = ["idle", "loading"].includes(projectsStore.status);
  const source = projects.value.length
    ? projects.value
    : pending
      ? fallbackBundle.projects
          .filter((item) => item.is_published !== false && item.image_path)
          .map((item) => presentProject(item, locale.value, "remote"))
      : [];
  return [...source]
    .filter(hasCover)
    .sort((a, b) => landscapeScore(b) - landscapeScore(a))
    .slice(0, 8)
    .map(deckCard);
});
const proofs = computed(() => {
  const items = [];
  const count = projects.value.length;
  if (count > 0) {
    items.push(count === 1 ? t("home.proofProject") : t("home.proofProjects", { count }));
  }
  items.push(t("home.proofLome"));
  items.push(t("home.proofLang"));
  return items;
});
const skillLogos = computed(() => {
  const pending = ["idle", "loading"].includes(skillsStore.status);
  const source = skillsStore.items.length ? skillsStore.items : pending ? fallbackBundle.skills : [];
  return source
    .filter((item) => item.is_published !== false && item.icon_url)
    .map((item) => ({ name: localized(item, "name", locale.value), icon: item.icon_url }))
    .filter((item) => item.name && item.icon);
});
const offers = computed(() => servicesStore.items.filter((item) => item.is_published !== false));
const quotes = computed(() => testimonialsStore.items.filter((item) => item.is_published !== false));

const OFFER_ICONS = {
  "designer-ui-ux": {
    src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/figma/figma-original.svg",
  },
  graphisme: {
    src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/illustrator/illustrator-plain.svg",
    light: true,
  },
  "web-design": {
    src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg",
  },
};

const STEP_ICONS = [
  "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/notion/notion-original.svg",
  "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/figma/figma-original.svg",
  "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vscode/vscode-original.svg",
  "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/chrome/chrome-original.svg",
];

function offerIcon(slug) {
  return OFFER_ICONS[slug]?.src || "";
}

function offerIconBg(slug) {
  return Boolean(OFFER_ICONS[slug]?.light);
}

const steps = computed(() => [
  { title: t("home.step1Title"), text: t("home.step1Text"), icon: STEP_ICONS[0], light: true },
  { title: t("home.step2Title"), text: t("home.step2Text"), icon: STEP_ICONS[1] },
  { title: t("home.step3Title"), text: t("home.step3Text"), icon: STEP_ICONS[2] },
  { title: t("home.step4Title"), text: t("home.step4Text"), icon: STEP_ICONS[3] },
]);
const choices = computed(() => [
  { type: "landing", label: t("site.choiceLanding") },
  { type: "marketing", label: t("site.choiceMarketing") },
  { type: "redesign", label: t("site.choiceRedesign") },
  { type: "saas", label: t("site.choiceApp") },
]);

function srcset(project) {
  if (!project.imageSm || !project.imageWidth) return undefined;
  return `${project.imageSm} ${project.imageSmWidth || 400}w, ${project.image} ${project.imageWidth}w`;
}

function frameUrl(project) {
  if (!project.lien_demo) return project.titre;
  try {
    return new URL(project.lien_demo).host;
  } catch {
    return project.titre;
  }
}
</script>

<style scoped>
.hero {
  display: grid;
  gap: 40px;
  align-items: center;
  min-height: calc(100svh - 120px);
}

.hero :deep(.ui-section-title) {
  max-width: 100%;
  font-size: clamp(2.75rem, 2.2rem + 2.4vw, 3.75rem);
}

.hero .public-lead {
  margin-top: 20px;
}

.public-actions {
  margin-top: 28px;
}

.hero-proofs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 20px 0 0;
  padding: 0;
  list-style: none;
}

.hero-proofs li {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  padding: 0 12px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-pill);
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.06em;
}

.hero-cta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.wa-btn {
  position: relative;
  display: inline-flex;
  flex: 0 0 60px;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: var(--whatsapp);
  color: var(--whatsapp-contrast);
}

.wa-float {
  position: fixed;
  z-index: 50;
  right: 22px;
  bottom: 22px;
  flex: none;
  box-shadow: 0 10px 28px color-mix(in srgb, var(--whatsapp) 45%, transparent);
}

.wa-btn::after {
  content: "";
  position: absolute;
  inset: -7px;
  border: 1.5px solid var(--whatsapp);
  border-radius: 50%;
  opacity: 0;
  pointer-events: none;
}

.wa-btn.is-waving::after,
.wa-btn.is-wave-once::after {
  animation: wa-wave 1.1s var(--ease);
}

.wa-btn.is-waving::after {
  animation-iteration-count: 3;
}

@keyframes wa-wave {
  0% {
    transform: scale(0.92);
    opacity: 0.55;
  }

  100% {
    transform: scale(1.55);
    opacity: 0;
  }
}

.wa-btn svg {
  width: 28px;
  height: 28px;
}

.wa-btn:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}

@media (max-width: 767px) {
  .wa-float {
    right: 16px;
    bottom: calc(88px + env(safe-area-inset-bottom, 0px));
  }
}

@media (max-width: 480px) {
  .hero .public-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .hero .hero-cta :deep(.ui-btn),
  .hero .public-actions > :deep(.ui-btn) {
    width: 100%;
    min-height: 54px;
  }

  .hero .hero-cta :deep(.ui-btn) {
    flex: 1;
    width: auto;
  }
}

.hero :deep(.ui-eyebrow) {
  animation: hero-rise 0.4s var(--ease) both;
}

.hero :deep(.w-i) {
  display: inline-block;
  animation: hero-word 0.9s var(--ease) both;
  animation-delay: calc(var(--i) * 60ms);
}

.hero .public-lead,
.hero .public-actions {
  animation: hero-up 0.6s var(--ease) 0.45s both;
}

@keyframes hero-word {
  from {
    transform: translateY(8px);
  }
}

@keyframes hero-up {
  from {
    transform: translateY(12px);
  }
}

@keyframes hero-rise {
  from {
    transform: translateY(8px);
  }
}

.public-page.home {
  grid-template-columns: minmax(16px, 1fr) min(1180px, calc(100% - 32px)) minmax(16px, 1fr);
  column-gap: 0;
}

@media (max-width: 767px) {
  .public-page.home {
    grid-template-columns: minmax(20px, 1fr) min(1180px, calc(100% - 40px)) minmax(20px, 1fr);
  }
}

.public-page.home > * {
  grid-column: 2;
  min-width: 0;
}

.public-page.home > .figures-slot,
.public-page.home > .cases-band {
  grid-column: 1 / -1;
}

.figures-slot {
  width: 100%;
  max-width: none;
  min-height: 640px;
  margin: 0;
  overflow-x: clip;
  border-top: 1px solid var(--ink-section-edge, transparent);
  border-radius: 0;
  background: var(--ink-section);
}

.figures-slot :deep(.figures) {
  margin: 0;
}

.hero-deck-skeleton,
.hero-fallback {
  width: min(100%, 440px);
  min-height: 460px;
  margin-inline: auto;
  border-radius: 28px;
  background: var(--ink-section);
}

.hero-fallback {
  display: flex;
  align-items: flex-end;
  padding: 28px;
  background:
    radial-gradient(120% 70% at 100% 100%, color-mix(in srgb, var(--accent-deep) 75%, transparent), transparent 52%),
    var(--ink-section);
  color: var(--ink-section-text);
}

.hero-fallback p {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(2rem, 5vw, 3rem);
  font-weight: 600;
  letter-spacing: -0.04em;
  line-height: 0.95;
}

.case-skeleton {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--surface);
}

.case-skeleton-media {
  aspect-ratio: 16 / 10;
  background: var(--surface-2);
}

.case-skeleton-body {
  display: grid;
  gap: 12px;
  padding: 24px 28px 28px;
}

.case-skeleton-body span {
  font-family: var(--font-mono);
  font-size: var(--text-body);
  line-height: 1.5;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.case-skeleton-body em {
  font-size: 16px;
  font-style: normal;
  font-weight: 600;
  line-height: normal;
}

.case-skeleton-body strong {
  font-family: var(--font-display);
  font-size: clamp(1.75rem, 3vw, 2.5rem);
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1;
}

.case-skeleton-body p {
  margin: 0;
  font-size: var(--text-body);
  line-height: 1.5;
}

.case-skeleton-body span,
.case-skeleton-body strong,
.case-skeleton-body p,
.case-skeleton-body em {
  color: transparent;
  background: var(--surface-2);
  border-radius: 8px;
}

.offer.is-placeholder h3,
.offer.is-placeholder p {
  color: transparent;
  background: var(--surface-2);
  border-radius: 8px;
}

@media (prefers-reduced-motion: reduce) {
  .hero,
  .hero :deep(*) {
    animation: none !important;
  }

  .wa-btn::after {
    content: none;
  }
}

.cases-band {
  display: grid;
  width: 100%;
  max-width: none;
  margin: 0;
  overflow-x: clip;
  min-height: 460px;
  border-radius: 0;
  background: var(--ink-section);
  color: var(--ink-section-text);
}

.cases-band-photo {
  position: relative;
  min-height: 320px;
  background: var(--accent-deep);
}

.cases-band-photo img {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.cases-band-copy {
  display: grid;
  align-content: center;
  gap: 22px;
  padding: 40px 28px;
}

.cases-band-kicker {
  margin: 0;
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.cases-band-copy h2 {
  max-width: 12ch;
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(2.4rem, 4vw, 3.6rem);
  font-weight: 600;
  letter-spacing: -0.04em;
  line-height: 0.98;
}

.cases-band-copy h2 em {
  font-family: var(--font-serif);
  font-style: italic;
  font-weight: 400;
}

.cases-band-copy p {
  max-width: 42ch;
  margin: 0;
  color: color-mix(in srgb, var(--ink-section-text) 82%, transparent);
  font-size: 1.05rem;
  line-height: 1.55;
}

.case-grid,
.offer-grid,
.quote-grid {
  display: grid;
  gap: 18px;
  margin-top: 28px;
}

.steps {
  display: grid;
  gap: 16px;
  margin: 28px 0 0;
  padding: 0;
  list-style: none;
}

.steps li,
.offer,
.quote-grid blockquote {
  display: grid;
  gap: 8px;
  padding: 24px;
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--surface);
}

.steps strong,
.offer h3 {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.5rem;
  letter-spacing: -0.03em;
}

.card-icon {
  flex: 0 0 auto;
  width: 28px;
  height: 28px;
  object-fit: contain;
}

.card-icon.is-light {
  padding: 4px;
  border-radius: 8px;
  background: #f5f5f5;
  box-sizing: border-box;
}


.offer {
  transition: border-color 0.4s var(--ease), background-color 0.4s var(--ease);
}

.offer p,
.steps span,
.quote-grid p {
  margin: 0;
  color: var(--ink-soft);
  font-size: var(--text-body);
  line-height: 1.5;
}

.ask {
  display: grid;
  gap: 24px;
  padding: 36px;
  border-radius: var(--radius-card);
  background: var(--accent);
  color: var(--accent-contrast);
}

.ask h2 {
  margin: 0;
  max-width: 12ch;
  font-family: var(--font-display);
  font-size: clamp(2.5rem, 6vw, 4.5rem);
  font-weight: 600;
  letter-spacing: -0.04em;
  line-height: 0.95;
}

.choices {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

@media (max-width: 359px) {
  .choices {
    grid-template-columns: 1fr;
  }
}

.choices a {
  display: flex;
  align-items: center;
  min-height: 48px;
  padding: 0 22px;
  border-radius: 18px;
  background: var(--accent-deep);
  color: var(--accent-contrast);
  font-weight: 600;
  transition: background-color 0.4s var(--ease);
}

.choices a::after {
  content: "→";
  margin-left: auto;
  transition: transform 0.4s var(--ease);
}

.quote-grid footer {
  color: var(--ink);
  font-weight: 600;
}

@media (max-width: 767px) {
  .case-grid,
  .offer-grid,
  .quote-grid,
  .steps {
    gap: 20px;
  }

  .ask {
    padding: 24px 16px;
  }
}

@media (min-width: 760px) {
  .cases-band {
    grid-template-columns: 1.05fr 0.95fr;
    min-height: 520px;
  }

  .cases-band-photo {
    min-height: 100%;
  }

  .cases-band-copy {
    padding: 56px 48px;
  }

  .case-grid,
  .offer-grid,
  .steps {
    grid-template-columns: 1fr 1fr;
  }
}

@media (min-width: 960px) {
  .hero {
    grid-template-columns: minmax(0, 1.15fr) minmax(220px, 0.7fr);
  }

  .steps {
    grid-template-columns: repeat(4, 1fr);
  }
}

@media (hover: hover) {
  .offer:hover {
    border-color: var(--line-strong);
    background: var(--surface-2);
  }

  .choices a:hover,
  .choices a:focus-visible {
    background: var(--accent-hover);
  }

  .choices a:hover::after,
  .choices a:focus-visible::after {
    transform: translateX(4px);
  }
}
</style>
