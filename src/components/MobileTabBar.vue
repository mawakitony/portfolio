<template>
  <nav v-if="shown" class="mobile-tabbar" :aria-label="t('site.mobileNav')">
    <RouterLink to="/mes-projets" class="tab" :aria-current="projects ? 'page' : undefined">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="4" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6" />
        <rect x="13" y="4" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6" />
        <rect x="4" y="13" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6" />
        <rect x="13" y="13" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6" />
      </svg>
      <span>{{ t("site.tabProjects") }}</span>
    </RouterLink>
    <RouterLink to="/contact" class="tab tab-center" :aria-current="start ? 'page' : undefined">
      <span class="orb" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
      </span>
      <span>{{ t("site.tabStart") }}</span>
    </RouterLink>
    <a class="tab" href="https://wa.me/22870546096" target="_blank" rel="noopener noreferrer" :aria-label="t('site.tabWhatsapp')">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6.5 18.5 5 21l2.7-1.2A8 8 0 1 0 6.5 18.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
        <path d="M9.2 10.2c.2-.4.3-.4.6-.4h.5c.2 0 .3 0 .4.3.2.4.6 1.4.6 1.5.1.1 0 .3-.1.4l-.3.3c-.1.1-.2.3 0 .5.2.3.8 1.1 1.7 1.5.2.1.4.1.5 0l.5-.4c.1-.1.3-.1.5 0 .2.1 1.2.6 1.4.7.2.1.3.2.2.4-.1.3-.6 1-1.1 1.1-.4.1-1 .1-2.3-.4-1.5-.6-2.6-1.9-3.2-2.6-.6-.7-1.2-1.8-1.2-2.6 0-.5.4-1.1.7-1.3Z" fill="currentColor" />
      </svg>
      <span>{{ t("site.tabWhatsapp") }}</span>
    </a>
  </nav>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import { RouterLink, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { mobileMenuOpen } from "../composables/mobileChrome";

const { t } = useI18n();
const route = useRoute();
const keyboard = ref(false);
const projects = computed(() => route.path.startsWith("/mes-projets"));
const start = computed(() => route.path.startsWith("/contact"));
const shown = computed(() => !mobileMenuOpen.value && !keyboard.value);

function fieldFocused(target) {
  const tag = target?.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

function onFocusIn(event) {
  keyboard.value = fieldFocused(event.target);
}

function onFocusOut() {
  requestAnimationFrame(() => {
    keyboard.value = fieldFocused(document.activeElement);
  });
}

onMounted(() => {
  document.addEventListener("focusin", onFocusIn);
  document.addEventListener("focusout", onFocusOut);
});

onUnmounted(() => {
  document.removeEventListener("focusin", onFocusIn);
  document.removeEventListener("focusout", onFocusOut);
});
</script>

<style scoped>
.mobile-tabbar {
  display: none;
}

@media (max-width: 767px) {
  .mobile-tabbar {
    position: fixed;
    z-index: 40;
    right: 12px;
    bottom: 0;
    left: 12px;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-items: end;
    height: calc(64px + env(safe-area-inset-bottom, 0px));
    padding: 6px 8px env(safe-area-inset-bottom, 0px);
    border-radius: 24px 24px 0 0;
    background: color-mix(in srgb, var(--ink-section) 92%, transparent);
    color: var(--ink-section-text);
    backdrop-filter: blur(16px);
    box-shadow: 0 -8px 30px color-mix(in srgb, var(--ink-section) 18%, transparent);
    animation: tabbar-in 250ms var(--ease);
  }
}

.tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-height: 48px;
  color: color-mix(in srgb, var(--ink-section-text) 72%, transparent);
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.04em;
  text-decoration: none;
}

.tab svg {
  width: 22px;
  height: 22px;
}

.tab[aria-current="page"] {
  color: var(--ink-section-text);
}

.tab-center {
  color: var(--ink-section-text);
}

.orb {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--accent);
  color: var(--accent-contrast);
}

.tab:focus-visible {
  outline: 2px solid var(--ink-section-text);
  outline-offset: -4px;
  border-radius: 12px;
}

@keyframes tabbar-in {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .mobile-tabbar {
    animation: none;
  }
}
</style>
