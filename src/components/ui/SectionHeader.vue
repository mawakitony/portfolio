<template>
  <header class="ui-section-header">
    <Eyebrow v-if="eyebrow">{{ eyebrow }}</Eyebrow>
    <component :is="as" class="ui-section-title">
      <template v-for="(part, index) in parts" :key="index">
        <span v-if="part.keep" class="keep">{{ part.lead }}<em>{{ part.em }}</em>{{ part.tail }}</span>
        <em v-else-if="part.em">{{ part.text }}</em>
        <span v-else>{{ part.text }}</span>
      </template>
    </component>
  </header>
</template>

<script setup>
import { computed } from "vue";
import Eyebrow from "./Eyebrow.vue";

const props = defineProps({
  eyebrow: { type: String, default: "" },
  title: { type: String, required: true },
  as: { type: String, default: "h2" },
});

const parts = computed(() => {
  const raw = props.title
    .split(/(\*[^*]+\*)/g)
    .filter(Boolean)
    .map((part) =>
      part.startsWith("*") && part.endsWith("*")
        ? { em: true, text: part.slice(1, -1) }
        : { em: false, text: part }
    );
  const out = [];
  for (let index = 0; index < raw.length; index += 1) {
    const part = raw[index];
    const next = raw[index + 1];
    if (!part.em && next?.em) {
      const match = part.text.match(/^(.*?)(\s*)(\S+)\s*$/);
      if (match && match[3].length <= 4) {
        const after = raw[index + 2];
        const tail = after && !after.em && /^[\s.,;:!?]+$/.test(after.text) ? after.text.trim() : "";
        if (match[1]) out.push({ em: false, text: match[1] });
        out.push({ keep: true, lead: `${match[2]}${match[3]} `, em: next.text, tail });
        index += tail ? 2 : 1;
        continue;
      }
    }
    out.push(part);
  }
  return out;
});
</script>

<style scoped>
.ui-section-header {
  display: grid;
  gap: 16px;
}

.ui-section-title {
  max-width: min(16ch, 100%);
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(2.75rem, 6vw, 5.5rem);
  font-weight: 600;
  line-height: 0.98;
  letter-spacing: -0.03em;
  text-wrap: balance;
  color: var(--ink);
}

.keep {
  white-space: nowrap;
}

.ui-section-title em {
  font-family: var(--font-serif);
  font-style: italic;
  font-weight: 400;
  letter-spacing: -0.03em;
  color: var(--accent);
}
</style>
