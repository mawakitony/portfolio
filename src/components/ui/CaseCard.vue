<template>
  <article :id="slug || undefined" class="case-card" data-cursor="view">
    <div class="case-stack" :class="{ stacked: Boolean(back) }">
      <div v-if="back" class="case-back" aria-hidden="true">
        <img :src="back" alt="" :width="width || undefined" :height="height || undefined" loading="lazy" decoding="async" />
      </div>
      <div class="case-front">
        <img
          v-if="image"
          :src="image"
          :srcset="srcset"
          :sizes="sizes"
          :width="width || undefined"
          :height="height || undefined"
          :alt="title"
          loading="lazy"
          decoding="async"
        />
        <span v-else class="case-loading" role="status"></span>
      </div>
      <div v-if="pills.length" class="case-pills">
        <span v-for="pill in pills" :key="pill">{{ pill }}</span>
      </div>
    </div>
    <div class="case-body">
      <Eyebrow v-if="eyebrow">{{ eyebrow }}</Eyebrow>
      <h3>{{ title }}</h3>
      <p v-if="problem && result">{{ problem }} → {{ result }}</p>
      <RouterLink v-if="to" :to="to">{{ linkLabel }}<span class="case-arrow" aria-hidden="true">→</span></RouterLink>
    </div>
  </article>
</template>

<script setup>
import { RouterLink } from "vue-router";
import Eyebrow from "./Eyebrow.vue";

defineProps({
  slug: { type: String, default: "" },
  image: { type: String, default: "" },
  srcset: { type: String, default: undefined },
  sizes: { type: String, default: "(max-width: 700px) 92vw, 560px" },
  width: { type: Number, default: 0 },
  height: { type: Number, default: 0 },
  eyebrow: { type: String, default: "" },
  title: { type: String, default: "" },
  problem: { type: String, default: "" },
  result: { type: String, default: "" },
  back: { type: String, default: "" },
  pills: { type: Array, default: () => [] },
  to: { type: [String, Object], default: undefined },
  linkLabel: { type: String, default: "" },
});
</script>

<style scoped>
.case-card {
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--surface);
  color: var(--ink);
  transition: transform 0.45s var(--ease);
}

.case-stack {
  position: relative;
  aspect-ratio: 16 / 10;
  margin: 16px 16px 0;
}

.case-front,
.case-back {
  position: absolute;
  inset: 7% 5%;
  overflow: hidden;
  border-radius: 18px;
  background: var(--surface-2);
  transition: transform 450ms var(--ease);
}

.case-back {
  transform: rotate(-6deg) translate(-6%, 8%);
}

.case-front {
  transform: rotate(2deg);
  box-shadow: 0 16px 30px color-mix(in srgb, var(--ink) 12%, transparent);
}

.case-front img,
.case-back img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}

.case-pills {
  position: absolute;
  z-index: 2;
  left: 8%;
  bottom: 12%;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  max-width: 78%;
}

.case-pills span {
  padding: 6px 10px;
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--paper) 92%, transparent);
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.case-loading {
  display: block;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, var(--surface-2) 0%, var(--paper) 50%, var(--surface-2) 100%);
  background-size: 200% 100%;
  animation: case-load 1.2s var(--ease) infinite;
}

.case-body {
  display: grid;
  gap: 12px;
  padding: 24px 28px 28px;
}

@media (max-width: 767px) {
  .case-body {
    padding: 20px;
  }
}

.case-body h3 {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.75rem, 3vw, 2.5rem);
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1;
}

.case-body p {
  margin: 0;
  color: var(--ink-soft);
  font-size: var(--text-body);
  line-height: 1.5;
}

.case-body a {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  width: max-content;
  color: var(--accent);
  font-weight: 600;
}

.case-arrow {
  display: inline-block;
  transition: transform 0.4s var(--ease);
}

@media (hover: hover) {
  .case-card:hover,
  .case-card:focus-within {
    transform: translateY(-4px);
  }

  .case-card:hover .case-back,
  .case-card:focus-within .case-back {
    transform: rotate(-8deg) translate(-10%, 4%);
  }

  .case-card:hover .case-front,
  .case-card:focus-within .case-front {
    transform: rotate(0deg) scale(1.03);
  }

  .case-body a:hover,
  .case-body a:focus-visible {
    color: var(--accent-hover);
  }

  .case-card:hover .case-arrow,
  .case-card:focus-within .case-arrow {
    transform: translateX(4px);
  }
}

@keyframes case-load {
  from { background-position: 100% 0; }
  to { background-position: -100% 0; }
}

@media (prefers-reduced-motion: reduce) {
  .case-loading,
  .case-card,
  .case-front,
  .case-back { transition: none; animation: none; }
}
</style>
