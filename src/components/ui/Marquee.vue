<template>
  <div class="ui-marquee" tabindex="0">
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
defineProps({
  items: { type: Array, required: true },
});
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
}

.ui-marquee:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.ui-marquee-track {
  display: flex;
  width: max-content;
  animation: ui-marquee 36s linear infinite;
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
