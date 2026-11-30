<template>
  <section ref="root" class="figures ink-grain" :aria-label="t('home.figuresLabel')">
    <div class="copy">
      <div v-if="stats.length" class="counters">
        <article v-for="(stat, index) in stats" :key="stat.slug || stat.id">
          <p class="num" :class="{ accent: index === 1 }">
            <span class="sizer" aria-hidden="true">{{ finalText(stat) }}</span>
            <span class="shown">{{ shown[stat.slug] || finalText(stat) }}</span>
          </p>
          <p class="label">{{ localized(stat, "label", locale) }}</p>
        </article>
      </div>
      <p class="follow">{{ t("home.follow") }}</p>
      <div v-if="socials.length" class="socials">
        <SocialLinks :links="socials" pill-class="fig-social" />
      </div>
      <div class="actions">
        <RouterLink to="/contact">{{ t("site.start") }}</RouterLink>
        <a href="https://wa.me/22870546096" target="_blank" rel="noopener noreferrer">{{ t("site.tabWhatsapp") }}</a>
      </div>
    </div>
    <div v-if="posters.length" class="reel-wrap">
      <button type="button" class="pause" :aria-pressed="String(userPaused)" @click="userPaused = !userPaused">
        {{ userPaused ? t("home.playReel") : t("home.pauseReel") }}
      </button>
      <div
        class="reel"
        :class="{ paused: userPaused || hovered }"
        @mouseenter="hovered = true"
        @mouseleave="hovered = false"
        @focusin="hovered = true"
        @focusout="hovered = false"
      >
        <div class="track">
          <article v-for="(poster, index) in posters" :key="poster.slug" class="poster" data-cursor="open">
            <img :src="poster.reel" :srcset="poster.reelSrcset || undefined" sizes="268px" :alt="poster.alt" width="268" height="357" loading="lazy" decoding="async" />
            <button type="button" class="open" :aria-label="t('home.openPoster', { title: poster.titre })" @click="openAt(index)">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </button>
          </article>
          <template v-if="loop">
            <article v-for="poster in posters" :key="`copy-${poster.slug}`" class="poster clone" aria-hidden="true">
              <img :src="poster.reel" :srcset="poster.reelSrcset || undefined" sizes="268px" alt="" width="268" height="357" loading="lazy" decoding="async" />
            </article>
          </template>
        </div>
      </div>
    </div>
    <PosterLightbox :posters="posters" :index="lightIndex" :open="lightOpen" @close="lightOpen = false" @move="moveLight" />
  </section>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from "vue";
import { RouterLink } from "vue-router";
import { useI18n } from "vue-i18n";
import PosterLightbox from "./PosterLightbox.vue";
import SocialLinks from "./SocialLinks.vue";
import { fallbackBundle } from "../data/fallback";
import { assetUrl, localized } from "../lib/content";
import { usePostersStore, useSocialLinksStore, useStatsStore } from "../stores";

const { t, locale } = useI18n();
const root = ref(null);
const hovered = ref(false);
const userPaused = ref(false);
const lightOpen = ref(false);
const lightIndex = ref(0);
const loop = ref(false);
const shown = reactive({});
const statsStore = useStatsStore();
const postersStore = usePostersStore();
const socialStore = useSocialLinksStore();

const stats = computed(() => statsStore.items.filter((item) => item.is_published !== false).slice(0, 4));
const posters = computed(() =>
  postersStore.items
    .filter((item) => item.is_published !== false && item.image_path)
    .map((item) => ({
      slug: item.slug,
      titre: localized(item, "title", locale.value),
      alt: localized(item, "alt", locale.value) || localized(item, "title", locale.value),
      image: assetUrl(item.image_path, postersStore.origin),
      reel: assetUrl(item.image_sm_path || item.image_path, postersStore.origin),
      reelSrcset: item.image_sm_path ? `${assetUrl(item.image_sm_path, postersStore.origin)} ${item.image_sm_width || 400}w` : "",
      width: item.image_width || 900,
      height: item.image_height || 1200,
    }))
);
const socials = computed(() => {
  const pending = ["idle", "loading"].includes(socialStore.status);
  const source = socialStore.items.length ? socialStore.items : pending ? fallbackBundle.socialLinks : [];
  return source
    .filter((item) => item.is_published !== false)
    .map((item) => ({ ...item, label: localized(item, "label", locale.value) }));
});

function decimals(stat) {
  const text = String(stat.value ?? "");
  const index = text.indexOf(".");
  return index === -1 ? 0 : text.length - index - 1;
}

function finalText(stat) {
  const value = Number(stat.value);
  const places = decimals(stat);
  const number = Number.isFinite(value) ? (places ? value.toFixed(places) : String(Math.round(value))) : "0";
  return `${number}${stat.suffix || ""}`;
}

function textAt(stat, value) {
  const places = decimals(stat);
  const number = places ? value.toFixed(places) : String(Math.round(value));
  return `${number}${stat.suffix || ""}`;
}

function openAt(index) {
  lightIndex.value = index;
  lightOpen.value = true;
}

function moveLight(direction) {
  const count = posters.value.length;
  if (!count) return;
  lightIndex.value = (lightIndex.value + direction + count) % count;
}

let played = false;
let observer;
let motionQuery;

function reduceMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function onScreen(node) {
  const rect = node.getBoundingClientRect();
  const height = window.innerHeight || document.documentElement.clientHeight;
  return rect.bottom > 0 && rect.top < height;
}

function showFinal() {
  stats.value.forEach((stat) => {
    shown[stat.slug] = finalText(stat);
  });
}

function tryPlay() {
  const node = root.value;
  if (played || !node || !stats.value.length) return;
  if (reduceMotion() || onScreen(node)) {
    played = true;
    showFinal();
    observer?.disconnect();
  }
}

function runCount(stat) {
  const target = Number(stat.value);
  if (!Number.isFinite(target) || reduceMotion()) {
    shown[stat.slug] = finalText(stat);
    return;
  }
  const start = performance.now();
  const frame = (now) => {
    const progress = Math.min(1, (now - start) / 1500);
    const eased = 1 - (1 - progress) ** 3;
    shown[stat.slug] = textAt(stat, target * eased);
    if (progress < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function syncLoop() {
  loop.value = Boolean(motionQuery?.matches);
}

onMounted(() => {
  motionQuery = window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
  syncLoop();
  motionQuery.addEventListener("change", syncLoop);
  tryPlay();
  const node = root.value;
  if (played || !node) return;
  observer = new IntersectionObserver(
    (entries) => {
      if (played || !stats.value.length) return;
      const hit = entries.some(
        (entry) => entry.isIntersecting && (entry.intersectionRatio >= 0.2 || entry.intersectionRect.height >= 160)
      );
      if (!hit) return;
      played = true;
      stats.value.forEach((stat) => {
        shown[stat.slug] = textAt(stat, 0);
        runCount(stat);
      });
      observer.disconnect();
    },
    { threshold: [0, 0.2, 0.35] }
  );
  observer.observe(node);
});

watch(stats, () => {
  if (played) return;
  tryPlay();
});

onUnmounted(() => {
  observer?.disconnect();
  motionQuery?.removeEventListener("change", syncLoop);
});
</script>

<style scoped>
.figures {
  position: relative;
  display: grid;
  gap: 28px;
  margin: 0;
  padding: 48px 0 48px clamp(20px, 4vw, 72px);
  overflow: clip;
  border-radius: 0;
  background: var(--ink-section);
  color: var(--ink-section-text);
  min-width: 0;
  max-width: none;
}

.copy,
.reel-wrap {
  position: relative;
  z-index: 1;
  min-width: 0;
  max-width: 100%;
  container-type: inline-size;
}

.copy {
  padding-right: clamp(20px, 4vw, 72px);
}

.counters {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px 16px;
}

.num {
  position: relative;
  margin: 0;
  color: var(--ink-section-text);
  font-family: var(--font-display);
  font-size: clamp(3.5rem, 8vw, 7rem);
  font-weight: 600;
  letter-spacing: -0.05em;
  line-height: 0.9;
  font-variant-numeric: tabular-nums;
}

.num.accent {
  color: var(--accent);
}

.sizer {
  visibility: hidden;
}

.shown {
  position: absolute;
  inset: 0 auto auto 0;
}

.label {
  margin: 8px 0 0;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ink-section-text);
}

.follow {
  margin: 36px 0 0;
  max-width: 8ch;
  color: var(--ink-section-text);
  font-family: var(--font-display);
  font-size: clamp(3.5rem, 7vw, 6.5rem);
  font-weight: 600;
  letter-spacing: -0.05em;
  line-height: 0.9;
}

.socials {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
}

.socials :deep(.fig-social) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border: 1px solid color-mix(in srgb, var(--ink-section-text) 28%, transparent);
  border-radius: 50%;
  color: var(--ink-section-text);
}

.socials :deep(.fig-social svg) {
  width: 20px;
  height: 20px;
}

.socials :deep(.fig-social:focus-visible) {
  outline: 2px solid var(--ink-section-text);
  outline-offset: 3px;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 18px;
}

.actions a {
  display: inline-flex;
  align-items: center;
  min-height: 48px;
  padding: 0 18px;
  border-radius: 999px;
  font-weight: 600;
  text-decoration: none;
}

.actions a:first-child {
  background: var(--ink-section-text);
  color: var(--ink-section);
}

.actions a:last-child {
  border: 1px solid color-mix(in srgb, var(--ink-section-text) 72%, transparent);
  color: var(--ink-section-text);
}

.actions a:focus-visible,
.pause:focus-visible,
.open:focus-visible {
  outline: 2px solid var(--ink-section-text);
  outline-offset: 3px;
}

.pause {
  min-height: 44px;
  margin-bottom: 12px;
  padding: 0 16px;
  border: 1px solid color-mix(in srgb, var(--ink-section-text) 50%, transparent);
  border-radius: 999px;
  background: transparent;
  color: var(--ink-section-text);
  cursor: pointer;
}

.reel {
  --reel-fade: max(0px, min(14cqi, calc((100cqi - 268px) / 2)));
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  scroll-padding-inline: var(--reel-fade);
  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 var(--reel-fade), #000 calc(100% - var(--reel-fade)), transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0, #000 var(--reel-fade), #000 calc(100% - var(--reel-fade)), transparent 100%);
}

.track {
  display: flex;
  gap: 18px;
  width: max-content;
  padding-inline: var(--reel-fade);
  animation: reel 48s linear infinite;
}

.reel.paused .track {
  animation-play-state: paused;
}

.poster {
  position: relative;
  flex: none;
  width: 268px;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  border-radius: 24px;
  background: color-mix(in srgb, var(--ink-section-text) 8%, var(--ink-section));
}

.poster img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.open {
  position: absolute;
  right: 12px;
  bottom: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 50%;
  background: var(--ink-section-text);
  color: var(--ink-section);
  cursor: pointer;
}

.open svg {
  width: 18px;
  height: 18px;
}

@keyframes reel {
  to { transform: translateX(calc(-50% - var(--reel-fade) + 9px)); }
}

@media (min-width: 900px) {
  .figures {
    grid-template-columns: minmax(280px, 0.72fr) minmax(0, 1.28fr);
    align-items: center;
    padding: 72px 0 72px clamp(28px, 5vw, 88px);
  }
}

@media (max-width: 767px) {
  .pause { display: none; }
  .reel {
    overflow-x: auto;
    scroll-snap-type: x mandatory;
  }
  .track { animation: none; }
  .clone { display: none; }
  .poster { scroll-snap-align: start; }
}

@media (prefers-reduced-motion: reduce) {
  .track { animation: none; }
}
</style>
