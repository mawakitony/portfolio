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
  font-size: clamp(28px, 4vw, 40px);
  font-weight: 700;
}

.legal-todo {
  margin: 0;
  max-width: 68ch;
  color: rgba(226, 232, 240, 0.7);
  line-height: 1.7;
}
</style>
