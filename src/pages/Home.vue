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
          <Button to="/contact" arrow>{{ t("site.start") }}</Button>
          <Button to="/mes-projets" variant="ghost" arrow>{{ t("site.cases") }}</Button>
        </div>
      </div>
      <ProjectDeck v-if="deck.length" :cards="deck" />
      <div v-else-if="loading" class="hero-deck-skeleton" role="status"></div>
    </section>

    <Marquee v-if="skillNames.length" data-reveal :items="skillNames" />

    <section data-reveal>
      <SectionHeader :eyebrow="t('home.casesEyebrow')" :title="t('home.casesTitle')" />
      <div v-if="loading" class="case-grid">
        <article v-for="item in placeholderCases" :key="item.slug" class="case-skeleton" role="status">
          <div class="case-skeleton-media"></div>
          <div class="case-skeleton-body">
            <span>{{ item.contexte }}</span>
            <strong>{{ item.titre }}</strong>
            <p>{{ item.probleme }} → {{ item.resultat }}</p>
            <em>{{ t("site.readCase") }} →</em>
          </div>
        </article>
      </div>
      <div v-else-if="cases.length" class="case-grid" data-reveal-stagger>
        <CaseCard
          v-for="item in cases"
          :key="item.slug"
          :slug="item.slug"
          :image="item.image"
          :srcset="srcset(item)"
          :width="item.imageWidth"
          :height="item.imageHeight"
          :eyebrow="item.contexte"
          :title="item.titre"
          :problem="item.probleme"
          :result="item.resultat"
          :to="`/mes-projets#${item.slug}`"
          :link-label="t('site.readCase')"
        />
      </div>
      <p v-else class="public-copy">{{ t("projectsPage.empty") }}</p>
    </section>

    <section v-if="loadingOffers || offers.length" id="offres">
      <SectionHeader :eyebrow="t('home.offersEyebrow')" :title="t('home.offersTitle')" />
      <div v-if="loadingOffers" class="offer-grid">
        <article v-for="offer in placeholderOffers" :key="offer.slug" class="offer is-placeholder" role="status">
          <h3>{{ localized(offer, "title", locale) }}</h3>
          <p>{{ localized(offer, "description", locale) }}</p>
        </article>
      </div>
      <div v-else class="offer-grid" data-reveal-stagger>
        <article v-for="offer in offers" :key="offer.slug" class="offer">
          <h3>{{ localized(offer, "title", locale) }}</h3>
          <p>{{ localized(offer, "description", locale) }}</p>
        </article>
      </div>
    </section>

    <section id="processus">
      <SectionHeader :eyebrow="t('home.processEyebrow')" :title="t('home.processTitle')" />
      <ol class="steps" data-reveal-stagger>
        <li v-for="step in steps" :key="step.title">
          <strong>{{ step.title }}</strong>
          <span>{{ step.text }}</span>
        </li>
      </ol>
    </section>

    <section class="ask" data-reveal>
      <h2>{{ t("site.projectAsk") }}</h2>
      <div class="choices" data-reveal-stagger>
        <RouterLink v-for="choice in choices" :key="choice.type" :to="{ path: '/contact', query: { type: choice.type } }">
          {{ choice.label }}
        </RouterLink>
      </div>
    </section>

    <section v-if="quotes.length" data-reveal>
      <SectionHeader :eyebrow="t('home.quotesEyebrow')" :title="t('home.quotesTitle')" />
      <div class="quote-grid" data-reveal-stagger>
        <blockquote v-for="quote in quotes" :key="quote.slug || quote.id">
          <p>{{ localized(quote, "quote", locale) }}</p>
          <footer>{{ quote.author_name }}<span v-if="quote.author_role"> — {{ quote.author_role }}</span></footer>
        </blockquote>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { RouterLink } from "vue-router";
import { useI18n } from "vue-i18n";
import { useCursorBadge } from "../composables/useCursorBadge";
import { useReveal } from "../composables/useReveal";
import Button from "../components/ui/Button.vue";
import CaseCard from "../components/ui/CaseCard.vue";
import Marquee from "../components/ui/Marquee.vue";
import ProjectDeck from "../components/ProjectDeck.vue";
import SectionHeader from "../components/ui/SectionHeader.vue";
import { fallbackBundle } from "../data/fallback";
import { localized, presentProject } from "../lib/content";
import { useProjectsStore, useServicesStore, useSkillsStore, useTestimonialsStore } from "../stores";

const { t, locale } = useI18n();
const pageRef = ref(null);
useReveal(pageRef);
useCursorBadge();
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
const placeholderCases = computed(() =>
  fallbackBundle.projects
    .filter((item) => item.is_published !== false && item.image_path)
    .slice(0, 3)
    .map((item) => presentProject(item, locale.value, "remote"))
);
const placeholderOffers = computed(() =>
  fallbackBundle.services.filter((item) => item.is_published !== false).slice(0, 3)
);
function landscape(item) {
  const width = Number(item?.imageWidth) || 0;
  const height = Number(item?.imageHeight) || 0;
  return Boolean(item?.image) && width > 0 && height > 0 && width >= height;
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
  const ready = !["idle", "loading"].includes(projectsStore.status);
  const source = ready
    ? projects.value
    : fallbackBundle.projects
        .filter((item) => item.is_published !== false && item.image_path)
        .map((item) => presentProject(item, locale.value, "remote"));
  return source.filter(landscape).slice(0, 5).map(deckCard);
});
const proofs = computed(() => {
  const items = [];
  const ready = !["idle", "loading"].includes(projectsStore.status);
  const count = projects.value.length;
  if (ready && count > 0) {
    items.push(count === 1 ? t("home.proofProject") : t("home.proofProjects", { count }));
  }
  items.push(t("home.proofLome"));
  items.push(t("home.proofLang"));
  return items;
});
const skillNames = computed(() => {
  const pending = ["idle", "loading"].includes(skillsStore.status);
  const source = skillsStore.items.length ? skillsStore.items : pending ? fallbackBundle.skills : [];
  return source
    .filter((item) => item.is_published !== false)
    .map((item) => localized(item, "name", locale.value))
    .filter(Boolean);
});
const offers = computed(() => servicesStore.items.filter((item) => item.is_published !== false));
const quotes = computed(() => testimonialsStore.items.filter((item) => item.is_published !== false));
const steps = computed(() => [
  { title: t("home.step1Title"), text: t("home.step1Text") },
  { title: t("home.step2Title"), text: t("home.step2Text") },
  { title: t("home.step3Title"), text: t("home.step3Text") },
  { title: t("home.step4Title"), text: t("home.step4Text") },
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

@media (max-width: 480px) {
  .hero .public-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .hero .public-actions :deep(.ui-btn) {
    width: 100%;
    min-height: 54px;
  }
}

.hero :deep(.ui-eyebrow) {
  animation: hero-fade 0.4s var(--ease) both;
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
    transform: translateY(110%);
  }
}

@keyframes hero-up {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
}

@keyframes hero-fade {
  from {
    opacity: 0;
  }
}

.hero-deck-skeleton {
  width: min(100%, 440px);
  min-height: 460px;
  margin-inline: auto;
  border-radius: 28px;
  background: var(--ink);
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
  font-family: var(--font-display);
  font-size: 1.5rem;
  letter-spacing: -0.03em;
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
  color: var(--paper);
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
  color: var(--paper);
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
    background: #063d2d;
  }

  .choices a:hover::after,
  .choices a:focus-visible::after {
    transform: translateX(4px);
  }
}
</style>
