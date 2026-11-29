<template>
  <div class="ui-marquee">
    <div class="ui-marquee-track">
      <span v-for="(item, index) in loop" :key="`${item}-${index}`">{{ item }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  items: { type: Array, required: true },
});

const loop = computed(() => [...props.items, ...props.items]);
</script>

<style scoped>
.ui-marquee {
  overflow: hidden;
  border-block: 1px solid var(--line);
  background: var(--paper);
  color: var(--ink);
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

@media (prefers-reduced-motion: reduce) {
  .ui-marquee-track {
    animation: none;
    flex-wrap: wrap;
    width: auto;
  }
}
</style>
