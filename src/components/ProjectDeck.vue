<template>
  <div
    ref="root"
    class="deck"
    :class="{ 'is-single': cards.length < 2 }"
    role="group"
    tabindex="0"
    aria-roledescription="carrousel"
    :aria-label="t('home.deckLabel')"
    @keydown="onKey"
    @click.capture="guardOpen"
  >
    <div class="halo" aria-hidden="true"></div>
    <div class="stack" :data-cursor="cards.length > 1 ? 'drag' : 'view'">
      <article
        v-for="(card, index) in cards"
        :key="card.slug"
        class="card"
        :class="cardClass(index)"
        :data-index="index"
        :data-top="visual(index) === 0 ? '' : undefined"
        :inert="visual(index) === 0 ? undefined : true"
        :aria-hidden="visual(index) === 0 ? undefined : 'true'"
      >
        <span class="deck-shade" aria-hidden="true"></span>
        <span class="deck-lift" aria-hidden="true"></span>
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
              draggable="false"
            />
          </BrowserFrame>
          <p v-if="card.contexte" class="cat">{{ card.contexte }}</p>
          <p class="name">{{ card.titre }}</p>
          <span v-if="cards.length > 1" class="deck-badge" aria-hidden="true">{{ t("home.deckHint") }}</span>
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
              draggable="false"
            />
          </BrowserFrame>
          <p v-if="card.contexte" class="cat">{{ card.contexte }}</p>
          <p class="name">{{ card.titre }}</p>
        </div>
      </article>
    </div>
    <div v-if="cards.length > 1" class="nav">
      <button type="button" :aria-label="t('home.deckPrev')" @click="go(-1)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </button>
      <button type="button" :aria-label="t('home.deckNext')" @click="go(1)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </button>
    </div>
    <p class="live" aria-live="polite">{{ spoken }}</p>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { RouterLink } from "vue-router";
import { useI18n } from "vue-i18n";
import BrowserFrame from "./ui/BrowserFrame.vue";
import { coarsePointer, enqueueMotion, settleDeck } from "../motion/queue";

const props = defineProps({
  cards: { type: Array, default: () => [] },
});

const { t } = useI18n();
const root = ref(null);
const front = ref(0);
const reduced = ref(false);
const spoken = ref("");
let motion = null;
let motionGen = 0;
let liveTimer = 0;
let coarseStart = null;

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

function step(direction) {
  const count = total.value;
  if (count < 2) return;
  front.value = (front.value + (direction > 0 ? 1 : count - 1)) % count;
}

function go(direction) {
  if (motion) {
    if (direction > 0) motion.next();
    else motion.prev();
    return;
  }
  step(direction);
}

function onKey(event) {
  if (event.key === "ArrowRight") {
    event.preventDefault();
    go(1);
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    go(-1);
  }
}

function bindMotion() {
  const gen = ++motionGen;
  motion?.destroy();
  motion = null;
  if (coarseStart && root.value) root.value.removeEventListener("pointerdown", coarseStart);
  coarseStart = null;
  if (total.value < 2 || !root.value) {
    settleDeck();
    return;
  }
  const attach = (mod) => {
    if (gen !== motionGen || !root.value || total.value < 2) return;
    motion = mod.attachProjectDeck(root.value, {
      reduced: reduced.value,
      onCommit: (direction) => {
        step(direction);
        nextTick(() => motion?.layout(0.75));
      },
    });
  };
  if (coarsePointer()) {
    settleDeck();
    coarseStart = () => {
      coarseStart = null;
      import("../motion/projectDeck.js").then((mod) => attach(mod));
    };
    root.value.addEventListener("pointerdown", coarseStart, { once: true });
    return;
  }
  enqueueMotion(async () => {
    const mod = await import("../motion/projectDeck.js");
    attach(mod);
    settleDeck();
  }, { priority: 10 });
}

watch(announcement, (value) => {
  window.clearTimeout(liveTimer);
  liveTimer = window.setTimeout(() => {
    spoken.value = value;
  }, spoken.value ? 450 : 0);
}, { immediate: true });

watch(
  () => props.cards.map((card) => card.slug).join("|"),
  () => {
    front.value = 0;
    nextTick(() => motion?.layout(0));
  }
);

watch(
  () => total.value < 2,
  (single) => {
    if (single) {
      motion?.destroy();
      motion = null;
      motionGen += 1;
      return;
    }
    bindMotion();
  }
);

onMounted(() => {
  reduced.value = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  bindMotion();
});

onUnmounted(() => {
  if (coarseStart && root.value) root.value.removeEventListener("pointerdown", coarseStart);
  motion?.destroy();
  window.clearTimeout(liveTimer);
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
  min-height: 520px;
}

.card {
  position: absolute;
  inset: 18px 16px 0;
  border-radius: 28px;
  background:
    radial-gradient(120% 70% at 100% 100%, color-mix(in srgb, var(--accent-deep) 75%, transparent), transparent 52%),
    var(--ink-section);
  color: var(--ink-section-text);
  box-shadow: var(--shadow);
  touch-action: pan-y;
  transform-origin: 50% 50%;
  user-select: none;
  -webkit-user-drag: none;
  -webkit-touch-callout: none;
  will-change: transform;
}

.deck-shade,
.deck-lift {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
}

.deck-shade {
  z-index: 3;
  background: var(--ink-section);
  opacity: 0;
}

.card.is-1 .deck-shade {
  opacity: 0.22;
}

.card.is-2 .deck-shade {
  opacity: 0.4;
}

.deck-lift {
  z-index: -1;
  box-shadow: 0 34px 70px -20px color-mix(in srgb, var(--text) 32%, transparent);
  opacity: 0;
}

.card.is-0 {
  z-index: 3;
  transform: translate(-8%, 2%) rotate(-11deg);
}

.card.is-1 {
  z-index: 2;
  transform: translate(2%, -6%) rotate(11deg) scale(0.94);
}

.card.is-2 {
  z-index: 1;
  transform: translateY(-10%) rotate(4deg) scale(0.88);
}

.card.is-rest {
  z-index: 0;
  transform: translateY(-8%) scale(0.85);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}

.deck-badge {
  position: absolute;
  z-index: 4;
  top: 46%;
  left: 58%;
  display: grid;
  place-items: center;
  width: 84px;
  height: 84px;
  border-radius: 50%;
  background: var(--accent);
  color: var(--ink-section-text);
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  pointer-events: none;
  box-shadow: 0 10px 24px color-mix(in srgb, var(--accent) 35%, transparent);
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
  border-color: color-mix(in srgb, var(--ink-section-text) 16%, transparent);
  background: var(--ink-section);
  box-shadow: none;
}

.card :deep(.ui-browser-bar) {
  background: color-mix(in srgb, var(--ink-section-text) 8%, var(--ink-section));
}

.card :deep(.ui-browser-url) {
  color: color-mix(in srgb, var(--ink-section-text) 72%, transparent);
}

.cat {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--ink-section-text) 78%, transparent);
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
  background: var(--ink-section-text);
  color: var(--ink-section);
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

  .card.is-0 {
    transform: translate(-2%, 2%) rotate(-8deg);
  }

  .card.is-1 {
    transform: translate(2%, -4%) rotate(8deg) scale(0.94);
  }
}

@media (prefers-reduced-motion: reduce) {
  .card {
    transition: opacity 150ms linear;
  }
}
</style>
