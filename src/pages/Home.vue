<template>
  <section class="hero hero-shell">
    <div class="hero-grid">
      <div class="hero-info">
        <p class="hero-eyebrow animate-in">{{ t("home.eyebrow") }}</p>
        <div v-if="profile.status === 'loading' || profile.status === 'idle'" class="content-skeleton" aria-busy="true">
          <span></span><span></span><span></span>
        </div>
        <h1 class="hero-title hero-brand-name animate-in" style="--delay: 0.05s">
          {{ profileName }}
        </h1>
        <p class="hero-role animate-in" style="--delay: 0.1s">
          {{ jobTitle }}
        </p>
        <p class="hero-tag animate-in" style="--delay: 0.15s">
          {{ heroTag }}
        </p>
        <p class="hero-copy animate-in" style="--delay: 0.2s">
          {{ heroIntro }}
        </p>
        <div class="hero-actions animate-in" style="--delay: 0.25s">
          <RouterLink to="/contact" class="button">
            {{ t("home.contactMe") }}
          </RouterLink>
          <RouterLink to="/mes-projets" class="button secondary">
            {{ t("home.viewProjects") }}
          </RouterLink>
          <a
            v-if="cvHref"
            class="button secondary"
            :href="cvHref"
            target="_blank"
            rel="noopener noreferrer"
          >
            CV
          </a>
        </div>
        <div class="hero-socials animate-in" style="--delay: 0.3s">
          <SocialLinks :links="socials" />
        </div>
      </div>
      <div class="hero-visual animate-in" style="--delay: 0.15s">
        <div class="ring"></div>
        <div class="ring ring-glow"></div>
        <div class="photo-frame">
          <img
            :src="heroImage"
            :alt="t('home.photoAlt')"
            :width="profile.row?.photo_width || 600"
            :height="profile.row?.photo_height || 600"
            loading="eager"
            fetchpriority="high"
            decoding="async"
          />
        </div>
      </div>
    </div>
    <div class="hero-glow"></div>
  </section>

  <section class="services">
    <p class="hero-eyebrow">{{ t("home.servicesEyebrow") }}</p>
    <h2 class="glow-text">{{ t("home.servicesTitle") }}</h2>
    <div v-if="servicesStore.status === 'loading' || servicesStore.status === 'idle'" class="content-skeleton" aria-busy="true">
      <span></span><span></span><span></span>
    </div>
    <div class="grid three service-grid">
      <div
        v-for="(service, index) in services"
        :key="service.slug || service.id"
        class="card service-card"
        :class="'step-service-' + ((index % 3) + 1)"
      >
        <div class="service-step-badge">{{ String(index + 1).padStart(2, "0") }}</div>
        <div class="service-icon">
          <svg v-if="index % 3 === 0" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 6h16v8H4zM8 18h8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <svg v-else-if="index % 3 === 1" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 20h16M7 17l5-10 5 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <svg v-else viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 5h16v14H4zM4 9h16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </div>
        <h3>{{ localized(service, "title", locale) }}</h3>
        <p class="muted">{{ localized(service, "description", locale) }}</p>
        <RouterLink to="/competences" class="link">{{ t("home.seeMore") }}</RouterLink>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from "vue";
import { RouterLink } from "vue-router";
import { useI18n } from "vue-i18n";
import SocialLinks from "../components/SocialLinks.vue";
import { assetUrl, localized } from "../lib/content";
import { useProfileStore, useServicesStore, useSocialLinksStore } from "../stores";

const { t, locale } = useI18n();
const profile = useProfileStore();
const servicesStore = useServicesStore();
const socialStore = useSocialLinksStore();

const profileName = computed(() => profile.row?.full_name || "");
const jobTitle = computed(() => localized(profile.row, "job_title", locale.value));
const heroTag = computed(() => localized(profile.row, "hero_tag", locale.value));
const heroIntro = computed(() => localized(profile.row, "hero_intro", locale.value));
const cvHref = computed(() => assetUrl(profile.row?.cv_path, profile.origin));
const services = computed(() => servicesStore.items.filter((item) => item.is_published !== false));
const socials = computed(() =>
  socialStore.items
    .filter((item) => item.is_published !== false)
    .map((item) => ({ ...item, label: localized(item, "label", locale.value) }))
);
const heroImage = computed(() => assetUrl(profile.row?.photo_path, profile.origin) || "");
</script>

<style scoped>
.hero-shell {
  position: relative;
  padding: 48px;
  width: 100%;
  border-radius: 20px;
  background: radial-gradient(ellipse 80% 60% at 70% 20%, rgba(59, 130, 246, 0.2), transparent 50%),
    radial-gradient(circle at top right, rgba(59, 130, 246, 0.12), transparent 45%),
    linear-gradient(160deg, rgba(15, 23, 42, 0.9), rgba(2, 6, 23, 0.98));
  border: 1px solid rgba(148, 163, 184, 0.18);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.2);
  overflow: hidden;
}

.hero-grid {
  display: grid;
  gap: 32px;
  align-items: center;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  position: relative;
  z-index: 2;
}

.animate-in {
  animation: fade-slide-in 0.6s ease-out forwards;
  animation-delay: var(--delay, 0s);
  opacity: 0;
}

@keyframes fade-slide-in {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.hero-eyebrow {
  color: #93c5fd;
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 2px;
  font-size: 12px;
}

.hero-title {
  font-size: clamp(32px, 5vw, 64px);
  letter-spacing: 0.02em;
  text-transform: capitalize;
  margin: 12px 0 2px;
  font-weight: 700;
}

.hero-brand-name {
  background: linear-gradient(
    120deg,
    #f8fafc 0%,
    #e2e8f0 20%,
    #bfdbfe 40%,
    #93c5fd 60%,
    #60a5fa 80%,
    #bfdbfe 100%
  );
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 0 28px rgba(59, 130, 246, 0.35));
  animation: shimmer-text 5s ease-in-out infinite, brand-reveal 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  animation-delay: var(--delay, 0s), var(--delay, 0s);
}

@keyframes brand-reveal {
  from {
    opacity: 0;
    transform: translateY(24px);
    letter-spacing: 0;
  }
  to {
    opacity: 1;
    transform: translateY(0);
    letter-spacing: 0.02em;
  }
}

@keyframes shimmer-text {
  0%, 100% {
    background-position: 0% center;
  }
  50% {
    background-position: 100% center;
  }
}

.hero-role {
  font-size: 20px;
  color: #93c5fd;
  letter-spacing: 1px;
  font-weight: 700;
  text-transform: uppercase;
}

.hero-tag {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 3px;
  color: rgba(226, 232, 240, 0.6);
  margin-top: 6px;
}

.hero-copy {
  margin-top: 16px;
  color: rgba(226, 232, 240, 0.8);
  max-width: 520px;
  line-height: 1.7;
}

.hero-actions {
  display: flex;
  gap: 12px;
  margin: 24px 0 18px;
  flex-wrap: wrap;
}

.hero-actions .button {
  padding: 12px 24px;
  font-size: 15px;
  border-radius: 10px;
  font-family: inherit;
  cursor: pointer;
  border: none;
}

.hero-actions .button:not(.secondary) {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  box-shadow: 0 4px 14px rgba(59, 130, 246, 0.35);
}

.hero-actions .button:not(.secondary):hover {
  box-shadow: 0 8px 24px rgba(59, 130, 246, 0.5);
}

.hero-actions .button.secondary {
  background: rgba(59, 130, 246, 0.1);
  border: 1px solid rgba(59, 130, 246, 0.4);
  color: #93c5fd;
}

.hero-actions .button.secondary:hover {
  background: rgba(59, 130, 246, 0.2);
  border-color: rgba(59, 130, 246, 0.6);
}

.hero-socials {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 20px;
}

.social-pill {
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: rgba(59, 130, 246, 0.15);
  color: #bfdbfe;
  font-weight: 600;
  border: 1px solid rgba(59, 130, 246, 0.3);
  transition: transform 0.2s ease, background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
}

.social-pill:hover {
  transform: translateY(-3px) scale(1.05);
  background: rgba(59, 130, 246, 0.3);
  color: #fff;
  box-shadow: 0 6px 16px rgba(59, 130, 246, 0.35);
}

.social-pill svg {
  width: 18px;
  height: 18px;
}

.hero-visual.animate-in {
  animation: fade-scale-in 0.8s ease-out forwards;
  animation-delay: var(--delay, 0s);
}

@keyframes fade-scale-in {
  from {
    opacity: 0;
    transform: scale(0.92);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.hero-visual {
  display: grid;
  place-items: center;
  position: relative;
  min-height: 320px;
}

.ring {
  position: absolute;
  width: min(320px, 70vw);
  height: min(320px, 70vw);
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.4);
  box-shadow: 0 0 40px rgba(59, 130, 246, 0.4), inset 0 0 20px rgba(59, 130, 246, 0.08);
  animation: float-slow 7s ease-in-out infinite;
}

.ring-glow {
  border: 2px solid rgba(59, 130, 246, 0.6);
  filter: blur(0.2px);
  animation-delay: 1.2s;
}

.photo-frame {
  width: min(300px, 68vw);
  aspect-ratio: 1 / 1;
  display: grid;
  place-items: center;
  position: relative;
  z-index: 2;
}

.photo-frame img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 20px 40px rgba(2, 6, 23, 0.6));
}

.hero-glow {
  position: absolute;
  inset: -40%;
  background: radial-gradient(ellipse 60% 50% at 80% 30%, rgba(59, 130, 246, 0.2), transparent 50%);
  opacity: 0.5;
  z-index: 1;
  pointer-events: none;
}

@media (max-width: 900px) {
  .hero-shell {
    padding: 36px;
  }

  .hero-title {
    letter-spacing: 3px;
  }
}

@media (max-width: 600px) {
  .hero-shell {
    padding: 28px;
  }

  .hero-title {
    font-size: clamp(26px, 8vw, 42px);
    letter-spacing: 2px;
  }

  .hero-visual {
    min-height: 240px;
  }

  .ring {
    width: min(240px, 70vw);
    height: min(240px, 70vw);
  }
}

.services {
  margin-top: 56px;
  padding-top: 48px;
  border-top: 1px solid rgba(148, 163, 184, 0.12);
}

.services .hero-eyebrow {
  margin-bottom: 4px;
}

.services .glow-text {
  font-size: clamp(24px, 4vw, 32px);
  font-weight: 700;
  margin-bottom: 28px;
}

.service-card {
  display: grid;
  gap: 14px;
  padding: 24px;
  transition: border-color 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease;
  position: relative;
  overflow: hidden;
}

.service-card::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
}

.step-service-1::before { background: linear-gradient(90deg, #fbbf24, #f59e0b); }
.step-service-2::before { background: linear-gradient(90deg, #fb923c, #ea580c); }
.step-service-3::before { background: linear-gradient(90deg, #38bdf8, #0ea5e9); }

.service-step-badge {
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 2px;
  width: fit-content;
  padding: 4px 10px;
  border-radius: 6px;
}

.step-service-1 .service-step-badge { background: rgba(251, 191, 36, 0.25); color: #fbbf24; }
.step-service-2 .service-step-badge { background: rgba(251, 146, 60, 0.25); color: #fb923c; }
.step-service-3 .service-step-badge { background: rgba(56, 189, 248, 0.25); color: #38bdf8; }

.service-card:hover {
  border-color: rgba(59, 130, 246, 0.35);
  transform: translateY(-4px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.35);
}

.service-card h3 {
  font-size: 18px;
  font-weight: 700;
  color: #e2e8f0;
  margin: 0;
}

.service-card .muted {
  font-size: 14px;
  line-height: 1.6;
}

.service-card .link {
  display: inline-block;
  background: none;
  border: none;
  color: #93c5fd;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  padding: 0;
  margin-top: 4px;
  text-align: left;
  text-decoration: none;
  transition: color 0.2s ease, transform 0.2s ease;
}

.service-card .link:hover {
  color: #bfdbfe;
  transform: translateX(4px);
}

.service-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: rgba(59, 130, 246, 0.2);
  color: #bfdbfe;
  font-weight: 700;
  border: 1px solid rgba(59, 130, 246, 0.3);
}

.service-icon svg {
  width: 24px;
  height: 24px;
}

.service-grid .card {
  animation: fade-slide-in 0.5s ease-out forwards;
  opacity: 0;
}

.service-grid .card:nth-child(1) { animation-delay: 0.1s; }
.service-grid .card:nth-child(2) { animation-delay: 0.2s; }
.service-grid .card:nth-child(3) { animation-delay: 0.3s; }

</style>
