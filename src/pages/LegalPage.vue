<template>
  <section class="legal-shell">
    <h1 class="title">{{ t(titleKey) }}</h1>
    <p class="legal-todo">{{ t(bodyKey) }}</p>
  </section>
</template>

<script setup>
import { computed } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps({
  page: {
    type: String,
    required: true,
  },
});

const { t } = useI18n();

const titleKey = computed(() =>
  props.page === "privacy" ? "legal.privacyTitle" : "legal.mentionsTitle"
);
const bodyKey = computed(() =>
  props.page === "privacy" ? "legal.privacyBody" : "legal.mentionsBody"
);
</script>

<style scoped>
.legal-shell {
  padding: 8px 0 24px;
}

.title {
  margin: 0 0 16px;
  color: var(--ink);
  font-family: var(--font-display);
  font-size: clamp(2.75rem, 6vw, 4.5rem);
  font-weight: 600;
  letter-spacing: -0.04em;
  line-height: 0.98;
}

.legal-todo {
  margin: 0;
  max-width: 68ch;
  color: var(--ink-soft);
  font-size: var(--text-body);
  line-height: 1.5;
}
</style>
