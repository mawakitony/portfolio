<template>
  <div class="page" :class="isPublic ? 'is-public' : 'is-admin'">
    <a class="skip-link" href="#contenu">{{ t("a11y.skip") }}</a>
    <PublicHeader v-if="isPublic" />
    <main id="contenu" :class="isPublic ? ['public-main', { 'is-reserve': route.name === 'home' }] : 'admin-main'">
      <RouterView v-slot="{ Component, route: currentRoute }">
        <Transition :name="isPublic ? 'page-fade' : 'admin-fade'" mode="out-in">
          <component :is="Component" :key="currentRoute.path" />
        </Transition>
      </RouterView>
    </main>
    <PublicFooter v-if="isPublic" :links="socials" />
  </div>
</template>

<script setup>
import { computed } from "vue";
import { RouterView, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { usePageMeta } from "./composables/usePageMeta";
import PublicHeader from "./components/PublicHeader.vue";
import PublicFooter from "./components/PublicFooter.vue";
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
loadPublicContent();

const route = useRoute();
const isPublic = computed(() => route.name !== "admin" && route.name !== "login" && route.name !== "reset");
useSmoothScroll(isPublic);
</script>

<style scoped>
.skip-link {
  position: fixed;
  left: 16px;
  top: 12px;
  z-index: 200;
  padding: 10px 14px;
  border-radius: 8px;
  background: var(--accent);
  color: #fff;
  font-weight: 600;
  transform: translateY(-200%);
}

.skip-link:focus {
  transform: none;
}

.page.is-admin {
  background: var(--paper);
  color: var(--ink);
}

.admin-main {
  width: 100%;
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

.admin-fade-enter-active,
.admin-fade-leave-active {
  transition: opacity 200ms var(--ease);
}

.admin-fade-enter-from,
.admin-fade-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .page-fade-enter-active,
  .page-fade-leave-active,
  .admin-fade-enter-active,
  .admin-fade-leave-active {
    transition: none;
  }

  .page-fade-enter-from,
  .page-fade-leave-to {
    transform: none;
  }
}
</style>
