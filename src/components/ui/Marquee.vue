<template>
  <div ref="root" class="ui-marquee" tabindex="0">
    <div class="ui-marquee-track">
      <span v-for="(item, index) in items" :key="`a-${item.name}-${index}`" class="tile" :title="item.name">
        <img :src="item.icon" width="32" height="32" alt="" loading="lazy" decoding="async" />
        <span class="sr">{{ item.name }}</span>
      </span>
      <span v-for="(item, index) in items" :key="`b-${item.name}-${index}`" class="tile" aria-hidden="true">
        <img :src="item.icon" width="32" height="32" alt="" loading="lazy" decoding="async" />
      </span>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from "vue";

defineProps({
  items: { type: Array, required: true },
});

const root = ref(null);
let stop = () => {};

onMounted(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const start = () => {
    import("../../motion/marquee.js").then((mod) => {
      if (root.value) stop = mod.attachMarquee(root.value);
    });
  };
  if (window.requestIdleCallback) window.requestIdleCallback(start, { timeout: 1200 });
  else window.setTimeout(start, 1200);
});

onUnmounted(() => stop());
</script>

<style scoped>
.ui-marquee {
  position: relative;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  border-block: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
}

.ui-marquee.is-driven .ui-marquee-track {
  animation: none;
}

.ui-marquee:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.ui-marquee-track {
  display: flex;
  width: max-content;
  animation: ui-marquee 36s linear infinite;
  will-change: transform;
}

.tile {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  margin: 12px;
  border-radius: 14px;
  background: var(--paper);
}

.tile img {
  width: 32px;
  height: 32px;
}

.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
}

@keyframes ui-marquee {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}

.ui-marquee:hover .ui-marquee-track,
.ui-marquee:focus-within .ui-marquee-track {
  animation-play-state: paused;
}

@media (prefers-reduced-motion: reduce) {
  .ui-marquee-track {
    animation: none;
    flex-wrap: wrap;
    width: auto;
  }
}
</style>
