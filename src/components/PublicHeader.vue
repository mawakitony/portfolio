<template>
  <header class="site-header" :class="{ 'is-scrolled': scrolled }">
    <div class="site-header-bar">
      <RouterLink to="/" custom v-slot="{ href, navigate }">
        <a :href="href" class="site-logo" :aria-label="t('site.logo')" @click="(event) => { navigate(event); closeMenu(); }">
          <span
            class="site-logo-mark"
            aria-hidden="true"
            :style="{
              WebkitMask: `url(${logoMarkUrl}) center / contain no-repeat`,
              mask: `url(${logoMarkUrl}) center / contain no-repeat`,
            }"
          ></span>
          <span class="logo-roll">
            <span class="logo-roll-inner">
              <span>{{ t("site.logo") }}</span>
              <span aria-hidden="true">{{ t("site.logo") }}</span>
            </span>
          </span>
        </a>
      </RouterLink>
      <nav class="site-nav" :aria-label="t('site.navLabel')" @mouseleave="clearPill" @focusout="onNavFocusOut">
        <span class="site-pill" :style="pillStyle"></span>
        <NavAnchor
          v-for="item in items"
          :key="item.label"
          :to="item.to"
          @mouseenter="placePill"
          @focus="placePill"
          @navigate="closeMenu"
        >
          <span class="nav-roll">
            <span class="nav-roll-inner">
              <span>{{ item.label }}</span>
              <span aria-hidden="true">{{ item.label }}</span>
            </span>
          </span>
        </NavAnchor>
      </nav>
      <div class="site-tools">
        <div class="site-lang" role="group" :aria-label="t('lang.label')">
          <button type="button" :class="{ active: locale === 'fr' }" @click="setLocale('fr')">{{ t("lang.fr") }}</button>
          <button type="button" :class="{ active: locale === 'en' }" @click="setLocale('en')">{{ t("lang.en") }}</button>
        </div>
        <ThemeToggle class="theme-desktop" />
        <Button to="/contact" arrow>{{ t("site.start") }}</Button>
        <button
          class="site-menu"
          type="button"
          :aria-expanded="open"
          aria-controls="site-mobile-nav"
          @click="open = !open"
        >
          {{ open ? t("site.close") : t("site.menu") }}
        </button>
      </div>
    </div>
    <Transition name="site-menu">
    <nav v-if="open" id="site-mobile-nav" class="site-mobile" :aria-label="t('site.navLabel')">
      <div class="site-mobile-tools">
        <ThemeToggle />
      </div>
      <NavAnchor v-for="item in items" :key="item.label" :to="item.to" @navigate="closeMenu">{{ item.label }}</NavAnchor>
      <Button to="/contact" arrow @click="closeMenu">{{ t("site.start") }}</Button>
    </nav>
    </Transition>
  </header>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import Button from "./ui/Button.vue";
import NavAnchor from "./NavAnchor.vue";
import ThemeToggle from "./ThemeToggle.vue";
import { mobileMenuOpen } from "../composables/mobileChrome";

const { t, locale } = useI18n();
const route = useRoute();
const open = ref(false);
const scrolled = ref(false);
const pillStyle = ref({ opacity: 0 });
// Root-absolute URL so the mask does not resolve against /assets/*.css
const logoMarkUrl = "/logo-mark-128.png";

const items = computed(() => [
  { label: t("site.navProjects"), to: "/mes-projets" },
  { label: t("site.navOffers"), to: { path: "/", hash: "#offres" } },
  { label: t("site.navProcess"), to: { path: "/", hash: "#processus" } },
  { label: t("site.navAbout"), to: "/a-propos" },
]);

function setLocale(lang) {
  locale.value = lang;
  localStorage.setItem("portfolio-locale", lang);
  document.documentElement.lang = lang;
}

function closeMenu() {
  open.value = false;
}

function placePill(event) {
  const link = event.currentTarget;
  pillStyle.value = {
    opacity: 1,
    width: `${link.offsetWidth}px`,
    transform: `translateX(${link.offsetLeft - 6}px)`,
  };
}

function clearPill() {
  pillStyle.value = { ...pillStyle.value, opacity: 0 };
}

function onNavFocusOut(event) {
  if (!event.currentTarget.contains(event.relatedTarget)) clearPill();
}

function onScroll() {
  scrolled.value = window.scrollY > 8;
}

function onKey(event) {
  if (event.key === "Escape") closeMenu();
}

watch(() => route.fullPath, closeMenu);
watch(open, (value) => {
  mobileMenuOpen.value = value;
}, { immediate: true });
onMounted(() => {
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("keydown", onKey);
});
onUnmounted(() => {
  mobileMenuOpen.value = false;
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("keydown", onKey);
});
</script>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 30;
  background: transparent;
  transition: background-color 0.4s var(--ease), backdrop-filter 0.4s var(--ease);
}

.site-header.is-scrolled {
  background: color-mix(in srgb, var(--paper) 88%, transparent);
  backdrop-filter: blur(16px);
}

.site-header-bar {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 16px;
  width: min(1180px, calc(100% - 32px));
  height: 76px;
  margin: 0 auto;
}

.site-logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  justify-self: start;
  min-height: 44px;
  color: var(--ink);
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: -0.03em;
  white-space: nowrap;
}

.site-logo-mark {
  flex: none;
  width: 4.5rem;
  height: 4.5rem;
  background-color: currentColor;
}

.logo-roll {
  height: 1.2em;
  line-height: 1.2em;
  overflow: hidden;
}

.logo-roll-inner {
  display: flex;
  flex-direction: column;
  transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

.logo-roll-inner > span {
  display: block;
  height: 1.2em;
  line-height: 1.2em;
}

@media (hover: hover) {
  .site-logo:hover .logo-roll-inner,
  .site-logo:focus-visible .logo-roll-inner {
    transform: translateY(-1.2em);
  }
}

.site-nav {
  position: relative;
  display: flex;
  gap: 4px;
  padding: 6px;
  border: 1px solid var(--line);
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--paper) 72%, transparent);
}

.site-nav a,
.site-nav :deep(a),
.site-mobile a,
.site-mobile :deep(a) {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 16px;
  border-radius: var(--radius-pill);
  color: var(--ink);
}

.site-pill {
  position: absolute;
  top: 6px;
  left: 6px;
  height: calc(100% - 12px);
  border-radius: var(--radius-pill);
  background: var(--text);
  opacity: 0;
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), width 0.5s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s;
}

.nav-roll {
  height: 1.2em;
  line-height: 1.2em;
  overflow: hidden;
}

.nav-roll-inner {
  display: flex;
  flex-direction: column;
  transition: transform 0.4s var(--ease);
}

.nav-roll-inner > span {
  display: block;
  height: 1.2em;
  line-height: 1.2em;
}

.site-tools {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
}

.site-lang {
  display: flex;
  gap: 2px;
}

.site-lang button,
.site-menu {
  min-height: 44px;
  border: 0;
  background: transparent;
  color: var(--ink-soft);
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.12em;
  cursor: pointer;
}

.site-lang button.active {
  color: var(--ink);
}

.site-menu {
  display: none;
}

.site-mobile {
  display: none;
}

.site-mobile-tools {
  display: flex;
  justify-content: flex-end;
  padding: 4px 0 8px;
}

.site-menu-enter-active,
.site-menu-leave-active {
  transition: opacity 250ms var(--ease), transform 250ms var(--ease);
}

.site-menu-enter-from,
.site-menu-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (max-width: 767px) {
  .site-header-bar {
    width: min(1180px, calc(100% - 40px));
  }

  .site-mobile {
    padding-left: 20px;
    padding-right: 20px;
  }
}

@media (max-width: 900px) {
  .site-header-bar {
    grid-template-columns: 1fr auto;
  }

  .site-nav,
  .site-tools :deep(.ui-btn),
  .theme-desktop {
    display: none;
  }

  .site-menu {
    display: inline-flex;
    align-items: center;
  }

  .site-mobile {
    display: grid;
    gap: 8px;
    padding: 8px 16px 20px;
  }
}

@media (hover: hover) {
  .site-nav a:hover,
  .site-nav :deep(a:hover),
  .site-nav a:focus-visible,
  .site-nav :deep(a:focus-visible) {
    color: var(--bg);
  }

  .site-nav a:hover .nav-roll-inner,
  .site-nav a:focus-visible .nav-roll-inner {
    transform: translateY(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .site-header,
  .site-pill {
    transition: none;
  }
}
</style>
