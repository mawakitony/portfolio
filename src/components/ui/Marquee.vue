<template>
  <div class="ui-marquee" tabindex="0">
    <div class="ui-marquee-track">
      <span v-for="(item, index) in items" :key="`a-${item}-${index}`">{{ item }}</span>
      <span v-for="(item, index) in items" :key="`b-${item}-${index}`" aria-hidden="true">{{ item }}</span>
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
  overflow: hidden;
  border-block: 1px solid var(--line);
  background: var(--paper);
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

.ui-marquee-track span {
  padding: 18px 28px;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  white-space: nowrap;
}

@keyframes ui-marquee {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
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
