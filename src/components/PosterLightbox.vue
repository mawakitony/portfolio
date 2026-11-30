<template>
  <dialog ref="dialog" class="light" :aria-label="current?.titre || ''" @cancel.prevent="close" @keydown="onKey">
    <button ref="closeBtn" type="button" class="icon" @click="close">{{ t("site.close") }}</button>
    <button v-if="posters.length > 1" type="button" class="icon" :aria-label="t('home.deckPrev')" @click="move(-1)">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
    </button>
    <img v-if="current" :src="current.image" :alt="current.alt" :width="current.width" :height="current.height" />
    <button v-if="posters.length > 1" type="button" class="icon" :aria-label="t('home.deckNext')" @click="move(1)">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
    </button>
  </dialog>
</template>

<script setup>
import { computed, nextTick, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps({
  posters: { type: Array, default: () => [] },
  index: { type: Number, default: 0 },
  open: { type: Boolean, default: false },
});
const emit = defineEmits(["close", "move"]);
const { t } = useI18n();
const dialog = ref(null);
const closeBtn = ref(null);
const current = computed(() => props.posters[props.index] || null);

function close() {
  dialog.value?.close();
  emit("close");
}

function move(direction) {
  emit("move", direction);
}

function onKey(event) {
  if (event.key === "ArrowRight") {
    event.preventDefault();
    move(1);
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    move(-1);
  } else if (event.key === "Tab") {
    const nodes = [...dialog.value.querySelectorAll("button")];
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

watch(
  () => props.open,
  async (value) => {
    await nextTick();
    if (!dialog.value) return;
    if (value && !dialog.value.open) {
      dialog.value.showModal();
      closeBtn.value?.focus();
    } else if (!value && dialog.value.open) {
      dialog.value.close();
    }
  }
);
</script>

<style scoped>
.light {
  width: min(960px, calc(100vw - 32px));
  max-height: calc(100vh - 32px);
  padding: 56px 16px 16px;
  border: 0;
  border-radius: 24px;
  background: var(--ink-section);
  color: var(--ink-section-text);
  text-align: center;
}

.light::backdrop {
  background: var(--overlay);
}

.light img {
  width: auto;
  max-width: 100%;
  max-height: calc(100vh - 140px);
  margin-inline: auto;
  object-fit: contain;
}

.icon {
  min-width: 44px;
  min-height: 44px;
  border: 1px solid color-mix(in srgb, var(--ink-section-text) 40%, transparent);
  border-radius: 999px;
  background: transparent;
  color: var(--ink-section-text);
  cursor: pointer;
}

.icon:first-of-type {
  position: absolute;
  top: 12px;
  right: 12px;
}

.icon + .icon,
.light img + .icon {
  margin-left: 8px;
}

.icon:focus-visible {
  outline: 2px solid var(--ink-section-text);
  outline-offset: 3px;
}

.icon svg {
  width: 22px;
  height: 22px;
}

</style>
