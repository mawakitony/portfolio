<template>
  <div class="page" :class="isPublic ? 'is-public' : 'is-admin'">
    <a class="skip-link" href="#contenu">{{ t("a11y.skip") }}</a>
    <PublicHeader v-if="isPublic" />
    <main id="contenu" :class="isPublic ? ['public-main', { 'is-reserve': route.name === 'home' }] : 'admin-root'">
      <RouterView v-slot="{ Component, route }">
        <Transition name="page-fade" mode="out-in">
          <component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </main>
    <PublicFooter v-if="isPublic" :links="socials" />
    <MobileTabBar v-if="isPublic" />
  </div>
</template>

<script setup>
import { computed, onMounted, watch } from "vue";
import { RouterView, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { usePageMeta } from "./composables/usePageMeta";
import PublicHeader from "./components/PublicHeader.vue";
import PublicFooter from "./components/PublicFooter.vue";
import MobileTabBar from "./components/MobileTabBar.vue";
import { useSmoothScroll } from "./composables/useSmoothScroll";
import { fallbackBundle } from "./data/fallback";
import { localized } from "./lib/content";
import { loadPublicContent, useSocialLinksStore } from "./stores";

const { locale, t } = useI18n();
usePageMeta();
const socialStore = useSocialLinksStore();
const socials = computed(() => {
  const pending = ["idle", "loading"].includes(socialStore.status);
  const source = socialStore.items.length ? socialStore.items : pending ? fallbackBundle.socialLinks : [];
  return source
    .filter((item) => item.is_published !== false)
    .map((item) => ({ ...item, label: localized(item, "label", locale.value) }));
});

const route = useRoute();
const isPublic = computed(() => !["admin", "login", "reset"].includes(route.name));
useSmoothScroll(isPublic);

watch(
  isPublic,
  (pub) => {
    if (pub) loadPublicContent();
  },
  { immediate: true }
);

onMounted(() => {
  if (typeof document !== "undefined") {
    document.documentElement.lang = locale.value;
  }
});
</script>

<style scoped>
.admin-root {
  padding: 0;
}

.skip-link {
  position: fixed;
  left: 16px;
  top: 12px;
  z-index: 200;
  padding: 10px 14px;
  border-radius: 8px;
  background: var(--accent);
  color: var(--accent-contrast);
  font-weight: 600;
  transform: translateY(-200%);
}

.skip-link:focus {
  transform: none;
}

.page-fade-enter-active {
  transition: opacity 250ms var(--ease), transform 250ms var(--ease);
}

.page-fade-leave-active {
  transition: opacity 180ms var(--ease), transform 180ms var(--ease);
}

.page-fade-enter-from,
.page-fade-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (prefers-reduced-motion: reduce) {
  .page-fade-enter-active,
  .page-fade-leave-active {
    transition-duration: 0.01ms;
  }
}
</style>
