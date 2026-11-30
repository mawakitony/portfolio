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
import { computed, onMounted } from "vue";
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
loadPublicContent();

const route = useRoute();
const isPublic = computed(() => !["admin", "login", "reset"].includes(route.name));
useSmoothScroll(isPublic);

onMounted(() => {
  if (typeof document !== "undefined") {
    document.documentElement.lang = locale.value;
  }
});
</script>

<style scoped>
.skip-link {
  position: fixed;
  left: 16px;
  top: 12px;
  z-index: 200;
  padding: 10px 14px;
  border-radius: 8px;
  background: #2563eb;
  color: #fff;
  font-weight: 600;
  transform: translateY(-200%);
}

.skip-link:focus {
  transform: none;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.header {
  position: sticky;
  top: 0;
  z-index: 100;
  padding: 28px 0 10px;
  background: linear-gradient(180deg, #0f172a 0%, rgba(15, 23, 42, 0.98) 100%);
  backdrop-filter: blur(8px);
}

.header::after {
  content: "";
  display: block;
  height: 1px;
  margin-top: 16px;
  background: linear-gradient(90deg, transparent, rgba(148, 163, 184, 0.35), transparent);
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}

.logo {
  font-weight: 700;
  font-size: 18px;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: #e2e8f0;
  text-decoration: none;
  transition: color 0.2s ease, opacity 0.2s ease;
}

.logo:hover {
  color: #bfdbfe;
  opacity: 0.95;
}

.logo-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid rgba(148, 163, 184, 0.4);
  box-shadow: 0 0 12px rgba(59, 130, 246, 0.35);
}

.nav {
  display: flex;
  gap: 16px;
}

.nav a {
  padding: 6px 10px;
  border-radius: 999px;
  color: rgba(226, 232, 240, 0.8);
}

.nav a.router-link-active {
  color: #bfdbfe;
  background: rgba(59, 130, 246, 0.2);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.lang-switch {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 4px;
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(148, 163, 184, 0.25);
  flex-shrink: 0;
}

.lang-btn {
  padding: 6px 10px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: rgba(226, 232, 240, 0.72);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  cursor: pointer;
  transition: color 0.2s ease, background 0.2s ease;
  font-family: inherit;
}

.lang-btn:hover {
  color: #e2e8f0;
}

.lang-btn.active {
  background: rgba(59, 130, 246, 0.38);
  color: #f8fafc;
}

.search {
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(148, 163, 184, 0.2);
  color: inherit;
  border-radius: 999px;
  padding: 8px 14px;
  width: 180px;
}

.header-actions .button {
  animation: pulse-glow 6s ease-in-out infinite;
}

.main-content,
.admin-root {
  padding: 0;
  position: relative;
}

/* Hamburger - visible only on mobile */
.hamburger {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 40px;
  height: 40px;
  padding: 8px;
  background: transparent;
  border: 1px solid rgba(148, 163, 184, 0.3);
  border-radius: 8px;
  cursor: pointer;
  color: #e2e8f0;
  transition: background 0.2s ease, border-color 0.2s ease;
}

.hamburger:hover {
  background: rgba(59, 130, 246, 0.15);
  border-color: rgba(59, 130, 246, 0.4);
}

.hamburger-line {
  display: block;
  width: 100%;
  height: 2px;
  background: currentColor;
  border-radius: 1px;
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.hamburger.open .hamburger-line:nth-child(1) {
  transform: translateY(7px) rotate(45deg);
}

.hamburger.open .hamburger-line:nth-child(2) {
  opacity: 0;
}

.hamburger.open .hamburger-line:nth-child(3) {
  transform: translateY(-7px) rotate(-45deg);
}

/* Mobile menu dropdown */
.mobile-menu-inner {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.mobile-lang-wrap {
  display: flex;
  justify-content: flex-start;
}

.mobile-menu {
  display: none;
  flex-direction: column;
  padding: 20px 0;
  background: rgba(15, 23, 42, 0.98);
  border-top: 1px solid rgba(148, 163, 184, 0.15);
  max-height: 0;
  overflow: hidden;
  opacity: 0;
  transition: max-height 0.3s ease, opacity 0.3s ease;
}

.mobile-menu.open {
  max-height: 400px;
  opacity: 1;
}

.mobile-nav {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mobile-nav a {
  padding: 12px 16px;
  border-radius: 8px;
  color: rgba(226, 232, 240, 0.9);
  font-weight: 500;
  transition: background 0.2s ease, color 0.2s ease;
}

.mobile-nav a:hover,
.mobile-nav a.router-link-active {
  color: #bfdbfe;
  background: rgba(59, 130, 246, 0.2);
}

.mobile-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.mobile-actions .search {
  width: 100%;
}

@media (max-width: 768px) {
  .hamburger {
    display: flex;
  }

  .nav,
  .header-actions {
    display: none;
  }

  .header-content {
    flex-wrap: nowrap;
  }

  .mobile-menu {
    display: flex;
  }
}

@media (min-width: 769px) {
  .mobile-menu {
    display: none !important;
  }
}

@media (max-width: 900px) {
  .header-content {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

@media (max-width: 600px) {
  .header-actions {
    width: 100%;
    flex-direction: column;
    align-items: stretch;
  }

  .search {
    width: 100%;
  }
}

.footer {
  margin-top: 60px;
  padding: 48px 0 88px;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.98), rgba(2, 6, 23, 0.99));
  border-top: 1px solid rgba(148, 163, 184, 0.15);
  position: relative;
  overflow: hidden;
}

.footer-content {
  display: grid;
  gap: 40px;
  grid-template-columns: 1fr auto auto auto;
  position: relative;
  z-index: 1;
  padding-bottom: 32px;
}

.footer-brand {
  max-width: 360px;
}

.footer-logo {
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 12px;
  letter-spacing: 0.02em;
}

.footer-logo-accent {
  color: #818cf8;
}

.footer-brand-animate .footer-logo-accent {
  background: linear-gradient(135deg, #93c5fd, #60a5fa, #818cf8);
  background-size: 200% auto;
  background-position: 0% center;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: footer-shimmer 6s ease-in-out infinite;
}

@keyframes footer-shimmer {
  0%, 100% { background-position: 0% center; }
  50% { background-position: 100% center; }
}

.footer-logo-name {
  color: rgba(226, 232, 240, 0.85);
  letter-spacing: 0.05em;
}

.footer-slogan {
  color: rgba(226, 232, 240, 0.7);
  font-size: 14px;
  line-height: 1.6;
  margin: 0;
}

.footer-links {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 140px;
}

.footer-title {
  font-weight: 700;
  letter-spacing: 0.5px;
  font-size: 13px;
  color: #818cf8;
  margin: 0 0 4px;
}

.footer-links a {
  color: rgba(226, 232, 240, 0.75);
  font-size: 14px;
  transition: color 0.2s ease;
}

.footer-links a:hover {
  color: #e2e8f0;
}

.footer-socials .footer-title {
  margin-bottom: 12px;
}

.footer-socials-row {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.footer-social-pill {
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: rgba(30, 41, 59, 0.9);
  color: #fff;
  border: 1px solid rgba(59, 130, 246, 0.35);
  box-shadow: 0 0 12px rgba(59, 130, 246, 0.15);
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.footer-social-pill:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(59, 130, 246, 0.3);
  border-color: rgba(59, 130, 246, 0.5);
}

.footer-social-pill svg {
  width: 18px;
  height: 18px;
}

.footer-newsletter {
  min-width: 260px;
}

.footer-newsletter-desc {
  color: rgba(226, 232, 240, 0.7);
  font-size: 13px;
  line-height: 1.5;
  margin: 0 0 14px;
}

.newsletter-form {
  display: flex;
  gap: 0;
  border-radius: 8px;
  overflow: hidden;
}

.newsletter-input {
  flex: 1;
  padding: 10px 14px;
  background: rgba(30, 41, 59, 0.8);
  border: 1px solid rgba(148, 163, 184, 0.2);
  color: #e2e8f0;
  font-size: 14px;
  outline: none;
}

.newsletter-input::placeholder {
  color: #e2e8f0;
  opacity: 1;
}

.newsletter-input:focus {
  border-color: rgba(129, 140, 248, 0.5);
}

.newsletter-btn {
  padding: 10px 20px;
  background: linear-gradient(135deg, #6366f1, #4f46e5);
  color: #fff;
  font-weight: 600;
  font-size: 14px;
  border: none;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.newsletter-btn:hover {
  opacity: 0.9;
}

.footer-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 18px 0 24px;
  border-top: 1px solid rgba(148, 163, 184, 0.12);
  position: relative;
  z-index: 1;
  flex-wrap: wrap;
}

.footer-copyright {
  color: rgba(226, 232, 240, 0.7);
  font-size: 13px;
}

.footer-legal {
  display: flex;
  gap: 20px;
}

.footer-legal-link {
  color: rgba(226, 232, 240, 0.7);
  font-size: 13px;
  transition: color 0.2s ease;
}

.footer-legal-link:hover {
  color: #e2e8f0;
}

@media (max-width: 900px) {
  .footer-content {
    grid-template-columns: 1fr;
  }

  .footer-brand {
    max-width: none;
  }

  .footer-newsletter {
    min-width: auto;
  }

  .footer-socials-row {
    justify-content: flex-start;
  }
}

.scroll-top-btn {
  position: fixed;
  bottom: 28px;
  right: 28px;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: #fff;
  border: none;
  cursor: pointer;
  display: grid;
  place-items: center;
  box-shadow: 0 4px 20px rgba(59, 130, 246, 0.45);
  z-index: 90;
  transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.3s ease;
}

.scroll-top-btn:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 28px rgba(59, 130, 246, 0.55);
}

.scroll-top-btn svg {
  width: 22px;
  height: 22px;
}

@media (max-width: 600px) {
  .scroll-top-btn {
    bottom: 20px;
    right: 20px;
    width: 44px;
    height: 44px;
  }

  .scroll-top-btn svg {
    width: 20px;
    height: 20px;
  }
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
