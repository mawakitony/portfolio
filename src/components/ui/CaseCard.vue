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
      <RouterLink v-if="to" :to="to">{{ linkLabel }}</RouterLink>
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
  width: max-content;
  color: var(--accent);
  font-weight: 600;
}

@media (hover: hover) {
  .case-body a:hover {
    color: var(--accent-hover);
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
