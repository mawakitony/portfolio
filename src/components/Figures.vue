<template>
  <section ref="root" class="figures" :aria-label="t('home.figuresLabel')">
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
            <img :src="poster.image" :alt="poster.alt" :width="poster.width" :height="poster.height" loading="lazy" decoding="async" />
            <button type="button" class="open" :aria-label="t('home.openPoster', { title: poster.titre })" @click="openAt(index)">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </button>
          </article>
          <article v-for="poster in posters" :key="`copy-${poster.slug}`" class="poster clone" aria-hidden="true">
            <img :src="poster.image" alt="" :width="poster.width" :height="poster.height" loading="lazy" decoding="async" />
          </article>
        </div>
      </div>
    </div>
    <PosterLightbox :posters="posters" :index="lightIndex" :open="lightOpen" @close="lightOpen = false" @move="moveLight" />
  </section>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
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

function runCount(stat) {
  const target = Number(stat.value);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!Number.isFinite(target) || reduce) {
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

onMounted(() => {
  const node = root.value;
  if (!node) return;
  const start = () => stats.value.forEach(runCount);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    start();
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      start();
      observer.disconnect();
    },
    { threshold: 0.35 }
  );
  observer.observe(node);
});
</script>

<style scoped>
.figures {
  position: relative;
  display: grid;
  gap: 28px;
  margin: 0;
  padding: 28px 20px 32px;
  overflow: hidden;
  border-radius: 28px;
  background: #15130f;
  color: #f6f3ee;
  min-width: 0;
  max-width: 100%;
}

.figures::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.16;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)'/%3E%3C/svg%3E");
}

.copy,
.reel-wrap {
  position: relative;
  z-index: 1;
  min-width: 0;
  max-width: 100%;
}

.counters {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px 16px;
}

.num {
  position: relative;
  margin: 0;
  color: #f6f3ee;
  font-family: var(--font-display);
  font-size: clamp(3.5rem, 8vw, 7rem);
  font-weight: 600;
  letter-spacing: -0.05em;
  line-height: 0.9;
  font-variant-numeric: tabular-nums;
}

.num.accent {
  color: #5dcaa0;
}

.sizer {
  visibility: hidden;
}

.shown {
  position: absolute;
  inset: 0 auto auto 0;
}

.label,
.follow {
  margin: 8px 0 0;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #f6f3ee;
}

.follow {
  margin-top: 28px;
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
  border: 1px solid color-mix(in srgb, #f6f3ee 28%, transparent);
  border-radius: 50%;
  color: #f6f3ee;
}

.socials :deep(.fig-social svg) {
  width: 20px;
  height: 20px;
}

.socials :deep(.fig-social:focus-visible) {
  outline: 2px solid #f6f3ee;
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
  background: #f6f3ee;
  color: #15130f;
}

.actions a:last-child {
  border: 1px solid color-mix(in srgb, #f6f3ee 72%, transparent);
  color: #f6f3ee;
}

.actions a:focus-visible,
.pause:focus-visible,
.open:focus-visible {
  outline: 2px solid #f6f3ee;
  outline-offset: 3px;
}

.pause {
  min-height: 44px;
  margin-bottom: 12px;
  padding: 0 16px;
  border: 1px solid color-mix(in srgb, #f6f3ee 50%, transparent);
  border-radius: 999px;
  background: transparent;
  color: #f6f3ee;
  cursor: pointer;
}

.reel {
  width: 100%;
  max-width: 100%;
  overflow: hidden;
}

.track {
  display: flex;
  gap: 16px;
  width: max-content;
  animation: reel 48s linear infinite;
}

.reel.paused .track {
  animation-play-state: paused;
}

.poster {
  position: relative;
  flex: none;
  width: 220px;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  border-radius: 24px;
  background: #211e19;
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
  background: #f6f3ee;
  color: #15130f;
  cursor: pointer;
}

.open svg {
  width: 18px;
  height: 18px;
}

@keyframes reel {
  to { transform: translateX(calc(-50% - 8px)); }
}

@media (min-width: 900px) {
  .figures {
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
    align-items: center;
    padding: 36px;
  }
}

@media (max-width: 767px) {
  .pause { display: none; }
  .reel {
    overflow-x: auto;
    scroll-snap-type: x mandatory;
  }
  .track { animation: none; width: auto; }
  .clone { display: none; }
  .poster { scroll-snap-align: start; }
}

@media (prefers-reduced-motion: reduce) {
  .track { animation: none; }
}
</style>
