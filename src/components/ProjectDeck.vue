<template>
  <div
    ref="root"
    class="deck"
    :class="{ 'is-single': cards.length < 2 }"
    tabindex="0"
    aria-roledescription="carousel"
    :aria-label="t('home.deckLabel')"
    @keydown="onKey"
    @pointerdown="haltNudge"
    @click.capture="guardOpen"
  >
    <div class="halo" aria-hidden="true"></div>
    <div class="stack" :data-cursor="cards.length > 1 ? 'drag' : 'view'">
      <article
        v-for="(card, index) in cards"
        :key="card.slug"
        class="card"
        :class="[index === leaving ? 'is-leaving' : cardClass(index), { 'is-nudge': nudging && visual(index) === 0 && index !== leaving }]"
        :data-top="visual(index) === 0 ? '' : undefined"
        :aria-hidden="visual(index) === 0 ? undefined : 'true'"
      >
        <RouterLink v-if="visual(index) === 0" class="card-hit" :to="`/mes-projets#${card.slug}`">
          <BrowserFrame :url="card.url">
            <img
              :src="card.image"
              :srcset="card.srcset"
              sizes="(max-width: 960px) 86vw, 420px"
              :width="card.imageWidth || 800"
              :height="card.imageHeight || 500"
              :alt="card.alt || card.titre"
              :loading="index === 0 ? 'eager' : 'lazy'"
              :fetchpriority="index === 0 ? 'high' : 'auto'"
              decoding="async"
            />
          </BrowserFrame>
          <p v-if="card.contexte" class="cat">{{ card.contexte }}</p>
          <p class="name">{{ card.titre }}</p>
        </RouterLink>
        <div v-else class="card-hit">
          <BrowserFrame :url="card.url">
            <img
              :src="card.image"
              :srcset="card.srcset"
              sizes="(max-width: 960px) 86vw, 420px"
              :width="card.imageWidth || 800"
              :height="card.imageHeight || 500"
              alt=""
              :loading="index === 0 ? 'eager' : 'lazy'"
              :fetchpriority="index === 0 ? 'high' : 'auto'"
              decoding="async"
            />
          </BrowserFrame>
          <p v-if="card.contexte" class="cat">{{ card.contexte }}</p>
          <p class="name">{{ card.titre }}</p>
        </div>
      </article>
    </div>
    <div v-if="cards.length > 1" class="nav">
      <button type="button" :aria-label="t('home.deckPrev')" @click="step(-1)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </button>
      <button type="button" :aria-label="t('home.deckNext')" @click="step(1)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </button>
    </div>
    <p class="live" aria-live="polite">{{ announcement }}</p>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { RouterLink } from "vue-router";
import { useI18n } from "vue-i18n";
import BrowserFrame from "./ui/BrowserFrame.vue";

const props = defineProps({
  cards: { type: Array, default: () => [] },
});

const { t } = useI18n();
const root = ref(null);
const front = ref(0);
const leaving = ref(-1);
const reduced = ref(false);
const nudging = ref(false);
const NUDGE_KEY = "deck-nudges";
let detach = () => {};
let nudgeTimer = 0;
let nudgeHold = 0;
let nudgeStop = false;
let seenObserver;
let motionGen = 0;

const total = computed(() => props.cards.length);
const announcement = computed(() => {
  const card = props.cards[front.value];
  if (!card) return "";
  return t("home.deckStatus", { current: front.value + 1, total: total.value, title: card.titre });
});

function visual(index) {
  const count = total.value;
  if (!count) return 0;
  return (index - front.value + count) % count;
}

function cardClass(index) {
  const place = visual(index);
  if (place === 0) return "is-0";
  if (place === 1) return "is-1";
  if (place === 2) return "is-2";
  return "is-rest";
}

function guardOpen(event) {
  if (root.value?.dataset.dragged === "1") {
    event.preventDefault();
    event.stopPropagation();
  }
}

function readNudges() {
  try {
    const count = Number(sessionStorage.getItem(NUDGE_KEY) || 0);
    return Number.isFinite(count) ? count : 0;
  } catch {
    return 3;
  }
}

function stopNudge() {
  window.clearTimeout(nudgeTimer);
  window.clearTimeout(nudgeHold);
  nudgeTimer = 0;
  nudgeHold = 0;
  nudging.value = false;
}

function haltNudge() {
  nudgeStop = true;
  stopNudge();
}

function deckVisible() {
  const node = root.value;
  if (!node) return false;
  const rect = node.getBoundingClientRect();
  return rect.bottom > 0 && rect.top < window.innerHeight;
}

function armNudge() {
  window.clearTimeout(nudgeTimer);
  if (nudgeStop || reduced.value || total.value < 2 || !deckVisible()) return;
  if (readNudges() >= 3) {
    nudgeStop = true;
    return;
  }
  nudgeTimer = window.setTimeout(() => {
    if (nudgeStop || reduced.value || total.value < 2 || !deckVisible()) return;
    if (root.value?.dataset.dragged === "1") return;
    const count = readNudges();
    if (count >= 3) {
      nudgeStop = true;
      return;
    }
    try {
      sessionStorage.setItem(NUDGE_KEY, String(count + 1));
    } catch {
      nudgeStop = true;
      return;
    }
    nudging.value = true;
    nudgeHold = window.setTimeout(() => {
      nudging.value = false;
      if (readNudges() >= 3) nudgeStop = true;
      else armNudge();
    }, 700);
  }, 2400);
}

function step(direction, leave = false) {
  haltNudge();
  const count = total.value;
  if (count < 2) return;
  if (leave) leaving.value = front.value;
  front.value = (front.value + (direction > 0 ? 1 : count - 1)) % count;
  if (!leave) leaving.value = -1;
}

function onKey(event) {
  if (event.key === "ArrowRight") {
    event.preventDefault();
    step(1);
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    step(-1);
  }
}

function bindMotion() {
  const gen = ++motionGen;
  detach();
  detach = () => {};
  if (reduced.value || total.value < 2 || !root.value) return;
  import("../motion/projectDeck.js").then((mod) => {
    if (gen !== motionGen || !root.value || reduced.value || total.value < 2) return;
    detach = mod.attachProjectDeck(root.value, {
      onAdvance: (direction) => step(direction, true),
      onDone: () => {
        leaving.value = -1;
      },
      reduced: reduced.value,
    });
  });
}

watch(
  () => props.cards.map((card) => card.slug).join("|"),
  () => {
    front.value = 0;
    leaving.value = -1;
  }
);

watch(
  () => total.value < 2,
  (single) => {
    if (single) {
      detach();
      detach = () => {};
      motionGen += 1;
      stopNudge();
      return;
    }
    bindMotion();
  }
);

onMounted(() => {
  reduced.value = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const start = () => bindMotion();
  if (window.requestIdleCallback) window.requestIdleCallback(start, { timeout: 1200 });
  else window.setTimeout(start, 250);
  if (reduced.value || !root.value) return;
  seenObserver = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) {
      stopNudge();
      return;
    }
    armNudge();
  }, { threshold: 0.2 });
  seenObserver.observe(root.value);
});

onUnmounted(() => {
  detach();
  stopNudge();
  seenObserver?.disconnect();
});
</script>

<style scoped>
.deck {
  position: relative;
  width: min(100%, 440px);
  margin-inline: auto;
  padding-top: 28px;
  outline: none;
}

.deck:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 6px;
  border-radius: 32px;
}

.halo {
  position: absolute;
  z-index: 0;
  top: 8%;
  left: 5%;
  width: 90%;
  height: 62%;
  background: radial-gradient(circle, color-mix(in srgb, var(--accent) 10%, transparent), transparent 68%);
  filter: blur(36px);
  pointer-events: none;
}

.stack {
  position: relative;
  z-index: 1;
  min-height: 460px;
}

.card {
  position: absolute;
  inset: 18px 16px 0;
  border-radius: 28px;
  background:
    radial-gradient(120% 70% at 100% 100%, color-mix(in srgb, var(--accent-deep) 75%, transparent), transparent 52%),
    var(--ink);
  color: var(--paper);
  box-shadow: 0 18px 40px color-mix(in srgb, var(--ink) 16%, transparent);
  transition: transform 450ms var(--ease), opacity 450ms var(--ease);
  touch-action: pan-y;
}

.card.is-0 {
  z-index: 3;
  transform: none;
}

.card.is-1 {
  z-index: 2;
  transform: translateX(-9%) rotate(-6deg) scale(0.95);
}

.card.is-2 {
  z-index: 1;
  transform: translateX(9%) rotate(6deg) scale(0.9);
}

.card.is-rest {
  z-index: 0;
  transform: scale(0.9);
  opacity: 0;
  pointer-events: none;
}

.card.is-leaving {
  z-index: 4;
  opacity: 1;
  pointer-events: none;
}

.card.is-0.is-nudge {
  animation: deck-nudge 0.65s var(--ease);
}

@keyframes deck-nudge {
  0%,
  100% {
    transform: rotate(0deg);
  }

  35% {
    transform: rotate(-1.5deg);
  }

  70% {
    transform: rotate(1.5deg);
  }
}

.card-hit {
  display: grid;
  gap: 14px;
  height: 100%;
  padding: 14px 14px 18px;
  color: inherit;
  text-decoration: none;
}

.card :deep(.ui-browser) {
  border-color: color-mix(in srgb, var(--paper) 16%, transparent);
  background: var(--ink);
  box-shadow: none;
}

.card :deep(.ui-browser-bar) {
  background: color-mix(in srgb, var(--paper) 8%, var(--ink));
}

.card :deep(.ui-browser-url) {
  color: color-mix(in srgb, var(--paper) 72%, transparent);
}

.cat {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--paper) 78%, transparent);
}

.name {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.7rem, 4vw, 2.4rem);
  font-weight: 600;
  letter-spacing: -0.04em;
  line-height: 0.95;
}

.nav {
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 16px;
}

.nav button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border: 1px solid var(--line-strong);
  border-radius: 50%;
  background: var(--paper);
  color: var(--ink);
  cursor: pointer;
}

.nav button:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}

.nav svg {
  width: 22px;
  height: 22px;
}

.live {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
}

@media (max-width: 767px) {
  .stack {
    min-height: 420px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .card,
  .card.is-nudge {
    transition: none;
    animation: none;
  }
}
</style>
