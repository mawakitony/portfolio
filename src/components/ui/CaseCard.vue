<template>
  <article :id="slug || undefined" class="case-card">
    <div class="case-media">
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
  to: { type: [String, Object], default: undefined },
  linkLabel: { type: String, default: "" },
});
</script>

<style scoped>
.case-card {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--surface);
  color: var(--ink);
  transition: transform 0.4s var(--ease);
}

.case-media {
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: var(--surface-2);
}

.case-media img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  transition: transform 0.4s var(--ease);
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

  .case-card:hover img,
  .case-card:focus-within img {
    transform: scale(1.03);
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
  .case-loading { animation: none; }
}
</style>
