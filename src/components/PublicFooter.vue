<template>
  <footer class="site-footer ink-grain">
    <div class="site-footer-top">
      <RouterLink to="/contact" class="site-footer-cta" :aria-label="t('site.start')">
        <span>{{ t("footer.startShort") }}</span>
        <svg class="cta-arrow" viewBox="0 0 16 16" width="22" height="22" aria-hidden="true">
          <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </RouterLink>
      <nav :aria-label="t('footer.quickLinks')">
        <NavAnchor to="/mes-projets">{{ t("site.navProjects") }}</NavAnchor>
        <NavAnchor to="/#offres">{{ t("site.navOffers") }}</NavAnchor>
        <NavAnchor to="/#processus">{{ t("site.navProcess") }}</NavAnchor>
        <NavAnchor to="/a-propos">{{ t("site.navAbout") }}</NavAnchor>
        <NavAnchor to="/contact">{{ t("nav.contact") }}</NavAnchor>
      </nav>
      <div class="site-social-block">
        <p>{{ t("footer.social") }}</p>
        <div class="site-socials">
          <SocialLinks :links="links" pill-class="site-social" />
          <button type="button" class="site-top" :aria-label="t('app.scrollTop')" @click="toTop">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 19V6M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </div>
    <p class="site-wordmark">
      <span class="sr-only">Mawaki Assiki</span>
      <Wordmark text="Mawaki Assiki" reveal wave />
    </p>
    <div class="site-footer-bar">
      <span>{{ t("footer.copyright", { year }) }}</span>
      <div>
        <RouterLink to="/mentions-legales">{{ t("footer.legal") }}</RouterLink>
        <RouterLink to="/politique-de-confidentialite">{{ t("footer.privacy") }}</RouterLink>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { RouterLink } from "vue-router";
import { useI18n } from "vue-i18n";
import NavAnchor from "./NavAnchor.vue";
import SocialLinks from "./SocialLinks.vue";
import Wordmark from "./ui/Wordmark.vue";
import { getLenis } from "../composables/useSmoothScroll";

defineProps({
  links: { type: Array, default: () => [] },
});

const { t } = useI18n();
const year = new Date().getFullYear();

function toTop() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(0, { duration: reduce ? 0 : 0.8, immediate: reduce });
    return;
  }
  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
}
</script>

<style scoped>
.site-footer {
  position: relative;
  overflow: hidden;
  margin-top: 80px;
  padding: 48px 0 24px;
  background: var(--ink-section);
  color: var(--ink-section-text);
  border-top: 1px solid var(--ink-section-edge, transparent);
}

.site-footer-top,
.site-wordmark,
.site-footer-bar {
  position: relative;
  z-index: 1;
  width: min(1180px, calc(100% - 32px));
  margin: 0 auto;
}

.site-footer-top {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 32px;
  align-items: start;
}

.site-footer-cta {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 200px;
  height: 200px;
  padding: 32px;
  border-radius: 50%;
  background: var(--accent);
  color: var(--accent-contrast);
  font-family: var(--font-display);
  font-size: 1.35rem;
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1;
  text-align: center;
  transition: transform 0.4s var(--ease), background-color 0.4s var(--ease);
}

.cta-arrow {
  flex: 0 0 auto;
  transition: transform 0.45s var(--ease);
}

.site-footer nav,
.site-footer-bar div {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 18px;
}

.site-footer a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: var(--ink-section-text);
}

.site-footer nav a,
.site-footer-bar a {
  position: relative;
}

.site-footer nav a::after,
.site-footer-bar a::after {
  content: "";
  position: absolute;
  left: 0;
  bottom: 8px;
  width: 100%;
  height: 1px;
  background: currentColor;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.4s var(--ease);
}

.site-footer p:not(.site-wordmark) {
  margin: 0 0 8px;
  color: color-mix(in srgb, var(--ink-section-text) 72%, transparent);
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.sr-only {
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

.site-wordmark {
  position: relative;
  margin-top: 28px;
  font-family: var(--font-display);
  font-size: clamp(2.4rem, 8vw, 7rem);
  font-weight: 600;
  letter-spacing: -0.045em;
  line-height: 0.85;
  white-space: nowrap;
}

.site-top {
  display: none;
  align-items: center;
  justify-content: center;
  border: 1px solid color-mix(in srgb, var(--ink-section-text) 20%, transparent);
  border-radius: 50%;
  background: transparent;
  color: var(--ink-section-text);
  cursor: pointer;
}

.site-top svg {
  width: 22px;
  height: 22px;
}

.site-top:focus-visible {
  outline: 2px solid var(--ink-section-text);
  outline-offset: 3px;
}

.site-socials {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.site-footer-bar {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid color-mix(in srgb, var(--ink-section-text) 16%, transparent);
  color: color-mix(in srgb, var(--ink-section-text) 72%, transparent);
  font-size: 0.95rem;
}

.site-footer-bar div {
  align-items: baseline;
}

.site-footer-bar a {
  align-items: baseline;
}

:deep(.site-social) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: 1px solid color-mix(in srgb, var(--ink-section-text) 20%, transparent);
  border-radius: 50%;
  color: var(--ink-section-text);
  transition: transform 0.4s var(--ease), border-color 0.4s var(--ease);
}

:deep(.site-social svg) {
  width: 18px;
  height: 18px;
}

@media (max-width: 767px) {
  .site-footer-top,
  .site-wordmark,
  .site-footer-bar {
    width: min(1180px, calc(100% - 40px));
  }

  .site-socials {
    display: grid;
    grid-template-columns: repeat(5, 56px);
    justify-content: center;
    gap: 10px;
  }

  .site-top,
  :deep(.site-social) {
    display: inline-flex;
    width: 56px;
    height: 56px;
    margin: 0;
  }

  .site-wordmark {
    font-size: clamp(1.65rem, 7vw, 2.75rem);
  }

  .site-footer-bar {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    font-family: var(--font-mono);
    font-size: 12px;
    scroll-margin-bottom: calc(96px + env(safe-area-inset-bottom, 0px));
  }

  .site-footer-bar div {
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
  }

  .site-wordmark {
    scroll-margin-bottom: calc(96px + env(safe-area-inset-bottom, 0px));
  }
}

@media (max-width: 800px) {
  .site-footer-top {
    grid-template-columns: 1fr;
    display: grid;
  }
}

@media (hover: hover) {
  .site-footer-cta:hover,
  .site-footer-cta:focus-visible {
    background: var(--accent-hover);
    transform: scale(1.04);
  }

  .site-footer-cta:hover .cta-arrow,
  .site-footer-cta:focus-visible .cta-arrow {
    transform: rotate(-45deg);
  }

  .site-footer nav a:hover::after,
  .site-footer nav a:focus-visible::after,
  .site-footer-bar a:hover::after,
  .site-footer-bar a:focus-visible::after {
    transform: scaleX(1);
  }

  :deep(.site-social:hover),
  :deep(.site-social:focus-visible) {
    border-color: var(--ink-section-text);
    transform: translateY(-2px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .site-footer-cta,
  .cta-arrow {
    transition: none;
  }
}
</style>
