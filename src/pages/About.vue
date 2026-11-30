<template>
  <div ref="pageRef" class="public-page about">
    <section class="about-lead">
      <div class="about-lead-grid">
        <div class="about-intro">
          <SectionHeader as="h1" motion="hero" :eyebrow="t('about.badge')" :title="t('about.heroTitle')" />
          <p v-if="heroIntro" class="public-lead">{{ heroIntro }}</p>
          <ul v-if="infoPills.length" class="about-info-pills">
            <li v-for="pill in infoPills" :key="pill">{{ pill }}</li>
          </ul>
        </div>

        <aside ref="portraitCol" class="about-portrait-col">
          <div ref="portraitStage" class="portrait-stage" :class="{ 'is-ready': portraitReady, 'is-static': portraitStatic }">
            <div ref="portraitFrame" class="portrait-frame" aria-hidden="true"></div>
            <div ref="portraitClip" class="portrait-clip">
              <img
                v-if="photo"
                ref="portraitImg"
                class="portrait-img"
                :src="photo"
                :width="photoWidth"
                :height="photoHeight"
                :alt="t('about.photoAlt')"
                decoding="async"
                fetchpriority="high"
                loading="eager"
              />
              <div v-else class="portrait-fallback" aria-hidden="true">MA</div>
            </div>
            <ul class="portrait-pills" aria-label="">
              <li ref="pillLome" class="portrait-pill">{{ t("about.pillLome") }}</li>
              <li ref="pillAvailable" class="portrait-pill is-available">
                <span class="pulse" aria-hidden="true"></span>
                {{ t("about.pillAvailable") }}
              </li>
            </ul>
          </div>
        </aside>

        <section v-if="bioParagraphs.length" class="about-story">
          <SectionHeader :eyebrow="t('about.storyEyebrow')" :title="t('about.storyTitle')" />
          <p
            v-for="(paragraph, index) in bioParagraphs"
            :key="index"
            class="public-copy"
            :class="{ 'is-lede': index === 0 }"
          >
            {{ paragraph }}
          </p>
        </section>
      </div>
    </section>

    <section class="about-bring" data-reveal>
      <SectionHeader :eyebrow="t('about.bringEyebrow')" :title="t('about.bringTitle')" />
      <ol class="bring-grid" data-reveal-stagger>
        <li v-for="item in bringItems" :key="item.num">
          <span class="bring-num">{{ item.num }}</span>
          <h3>{{ item.title }}</h3>
          <p>{{ item.text }}</p>
        </li>
      </ol>
    </section>

    <section
      v-if="loadingCerts || certificates.length"
      ref="pathSection"
      class="about-path"
      data-reveal
    >
      <SectionHeader :eyebrow="t('about.parcoursEyebrow')" :title="t('about.parcoursTitle')" />
      <p class="public-copy">{{ t("about.parcoursDesc") }}</p>
      <div v-if="certificates.length" class="path-track">
        <div class="path-line" aria-hidden="true">
          <span ref="pathProgress" class="path-progress"></span>
        </div>
        <ol class="path-steps">
          <li
            v-for="(item, index) in certificates"
            :key="item.slug || item.title"
            ref="pathItems"
            class="path-step"
            :class="{ 'is-active': activeStep === index }"
          >
            <span class="path-dot" aria-hidden="true"></span>
            <Eyebrow>{{ item.date }}</Eyebrow>
            <h3>{{ item.title }}</h3>
            <p>
              {{ item.place }}<span v-if="item.location"> — {{ item.location }}</span>
            </p>
            <p v-if="item.description">{{ item.description }}</p>
            <a
              v-if="item.pdfHref"
              :href="item.pdfHref"
              target="_blank"
              rel="noopener noreferrer"
            >{{ t("about.downloadCert") }}</a>
          </li>
        </ol>
      </div>
    </section>

    <section v-if="stackGroups.length" class="about-stack" data-reveal>
      <SectionHeader :eyebrow="t('about.stackEyebrow')" :title="t('about.stackTitle')" />
      <div class="stack-groups" data-reveal-stagger>
        <div v-for="group in stackGroups" :key="group.slug" class="stack-group">
          <h3>{{ group.label }}</h3>
          <ul>
            <li v-for="skill in group.items" :key="skill.slug || skill.name">
              <span class="stack-tile">
                <img v-if="skill.icon" :src="skill.icon" alt="" width="28" height="28" loading="lazy" decoding="async" />
              </span>
              <span>{{ skill.name }}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section v-if="quotes.length" class="about-quotes" data-reveal>
      <SectionHeader :eyebrow="t('about.testimonialsEyebrow')" :title="t('about.testimonialsTitle')" />
      <p class="public-copy">{{ t("about.testimonialsDesc") }}</p>
      <div class="quote-grid" data-reveal-stagger>
        <blockquote v-for="quote in quotes" :key="quote.slug || quote.id">
          <p>{{ localized(quote, "quote", locale) }}</p>
          <footer>
            <img
              v-if="quote.avatar_path"
              :src="assetUrl(quote.avatar_path, testimonials.origin)"
              :width="quote.avatar_width || 48"
              :height="quote.avatar_height || 48"
              :alt="t('about.witnessAlt')"
              loading="lazy"
              decoding="async"
            />
            <span>
              {{ quote.author_name }}
              <span v-if="localized(quote, 'role', locale)"> — {{ localized(quote, "role", locale) }}</span>
              <span v-if="quote.company">, {{ quote.company }}</span>
            </span>
          </footer>
        </blockquote>
      </div>
    </section>

    <section class="about-cta" data-reveal>
      <SectionHeader :eyebrow="t('about.ctaEyebrow')" :title="t('about.ctaTitle')" />
      <div class="cta-actions">
        <Button to="/contact" arrow>{{ t("about.cta") }}</Button>
        <a
          class="wa-btn"
          :href="whatsappHref"
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20">
            <path
              d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.865 9.865 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"
              fill="currentColor"
            />
          </svg>
          {{ t("about.ctaWhatsapp") }}
        </a>
      </div>
      <SocialLinks v-if="socials.length" :links="socials" pill-class="about-social" />
    </section>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { useReveal } from "../composables/useReveal";
import { ensureScrollTrigger, onMotionReady } from "../composables/useSmoothScroll";
import { useI18n } from "vue-i18n";
import Button from "../components/ui/Button.vue";
import Eyebrow from "../components/ui/Eyebrow.vue";
import SectionHeader from "../components/ui/SectionHeader.vue";
import SocialLinks from "../components/SocialLinks.vue";
import { assetUrl, localized } from "../lib/content";
import { fallbackBundle } from "../data/fallback";
import {
  useCertificatesStore,
  usePostersStore,
  useProfileStore,
  useProjectsStore,
  useSkillCategoriesStore,
  useSkillsStore,
  useSocialLinksStore,
  useTestimonialsStore,
} from "../stores";

const { t, locale } = useI18n();
const pageRef = ref(null);
useReveal(pageRef);

const profile = useProfileStore();
const certificatesStore = useCertificatesStore();
const testimonials = useTestimonialsStore();
const socialStore = useSocialLinksStore();
const skillsStore = useSkillsStore();
const categoriesStore = useSkillCategoriesStore();
const projectsStore = useProjectsStore();
const postersStore = usePostersStore();

const profileRow = computed(() => profile.row || fallbackBundle.profile);
const profileOrigin = computed(() => (profile.row ? profile.origin : "local"));

const portraitCol = ref(null);
const portraitStage = ref(null);
const portraitFrame = ref(null);
const portraitClip = ref(null);
const portraitImg = ref(null);
const pillLome = ref(null);
const pillAvailable = ref(null);
const pathSection = ref(null);
const pathProgress = ref(null);
const pathItems = ref([]);
const portraitReady = ref(false);
const portraitStatic = ref(true);
const activeStep = ref(-1);

let stopReady = () => {};
let portraitContext;
let pathContext;
let pathObserver;

const heroIntro = computed(() => localized(profileRow.value, "hero_intro", locale.value));
const bioParagraphs = computed(() =>
  localized(profileRow.value, "bio", locale.value)
    .split(/\n\n+/)
    .map((item) => item.trim())
    .filter(Boolean)
);
const photo = computed(() => assetUrl(profileRow.value?.photo_path, profileOrigin.value));
const photoWidth = computed(() => profileRow.value?.photo_width || 600);
const photoHeight = computed(() => profileRow.value?.photo_height || 600);

const publishedProjects = computed(() => {
  const pendingProjects = ["idle", "loading"].includes(projectsStore.status);
  const pendingPosters = ["idle", "loading"].includes(postersStore.status);
  const sitesSource = projectsStore.items.length
    ? projectsStore.items
    : pendingProjects
      ? fallbackBundle.projects
      : [];
  const postersSource = postersStore.items.length
    ? postersStore.items
    : pendingPosters
      ? fallbackBundle.posters
      : [];
  return (
    sitesSource.filter((item) => item.is_published !== false).length +
    postersSource.filter((item) => item.is_published !== false).length
  );
});

const infoPills = computed(() => {
  const pills = [t("about.pillLome"), t("home.proofLang")];
  const count = publishedProjects.value;
  if (count > 0) {
    pills.push(count === 1 ? t("home.proofProject") : t("about.projectsCount", { n: count }));
  }
  return pills;
});

const bringItems = computed(() =>
  [1, 2, 3, 4].map((n) => ({
    num: String(n).padStart(2, "0"),
    title: t(`about.bring${n}Title`),
    text: t(`about.bring${n}Text`),
  }))
);

const loadingCerts = computed(() => ["idle", "loading"].includes(certificatesStore.status));
const certificates = computed(() => {
  const source = certificatesStore.items.length
    ? certificatesStore.items
    : loadingCerts.value
      ? fallbackBundle.certificates
      : [];
  const origin = certificatesStore.items.length ? certificatesStore.origin : "local";
  return source
    .filter((item) => item.is_published !== false)
    .map((item) => ({
      slug: item.slug,
      date: localized(item, "issued_label", locale.value),
      title: localized(item, "title", locale.value),
      place: localized(item, "organization", locale.value),
      location: localized(item, "location", locale.value),
      description: localized(item, "description", locale.value),
      pdfHref: assetUrl(item.pdf_path, origin),
    }));
});

const stackGroups = computed(() => {
  const pendingCats = ["idle", "loading"].includes(categoriesStore.status);
  const pendingSkills = ["idle", "loading"].includes(skillsStore.status);
  const categories = categoriesStore.items.length
    ? categoriesStore.items
    : pendingCats
      ? fallbackBundle.skillCategories
      : [];
  const skills = skillsStore.items.length
    ? skillsStore.items
    : pendingSkills
      ? fallbackBundle.skills
      : [];
  return categories
    .filter((item) => item.is_published !== false)
    .map((category) => ({
      slug: category.slug,
      label: localized(category, "name", locale.value),
      items: skills
        .filter((item) => item.is_published !== false)
        .filter((item) =>
          item.category_id && category.id
            ? item.category_id === category.id
            : item.category_slug === category.slug
        )
        .filter((item) => item.icon_url)
        .map((item) => ({
          slug: item.slug,
          name: localized(item, "name", locale.value),
          icon: item.icon_url,
        })),
    }))
    .filter((group) => group.items.length);
});

const quotes = computed(() => testimonials.items.filter((item) => item.is_published !== false));

const whatsappHref = computed(() => {
  const link = socialStore.items.find(
    (item) => item.is_published !== false && item.platform === "whatsapp" && item.url
  );
  return link?.url || "https://wa.me/22870546096";
});

const socials = computed(() =>
  socialStore.items
    .filter((item) => item.is_published !== false && item.platform !== "whatsapp")
    .map((item) => ({ ...item, label: localized(item, "label", locale.value) }))
);

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function finePointer() {
  return window.matchMedia("(pointer: fine)").matches;
}

function onScreen(el) {
  if (!el) return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
}

function setupPortraitMotion(gsap) {
  const stage = portraitStage.value;
  const clip = portraitClip.value;
  const frame = portraitFrame.value;
  const img = portraitImg.value;
  const pills = [pillLome.value, pillAvailable.value].filter(Boolean);
  if (!stage || !clip) return;

  const alreadyVisible = onScreen(stage);
  portraitStatic.value = alreadyVisible || reducedMotion();

  if (portraitStatic.value) {
    portraitReady.value = true;
    clip.style.clipPath = "inset(0)";
    if (img) img.style.transform = "scale(1)";
    if (frame) frame.style.transform = "translate(16px, 16px)";
    pills.forEach((pill) => {
      pill.style.opacity = "1";
      pill.style.transform = "scale(1)";
    });
  } else {
    gsap.set(clip, { clipPath: "inset(100% 0 0 0)" });
    if (img) gsap.set(img, { scale: 1.15 });
    if (frame) gsap.set(frame, { x: 16, y: 40 });
    pills.forEach((pill) => gsap.set(pill, { opacity: 0, scale: 0.8 }));
    portraitReady.value = true;
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.to(clip, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2 }, 0);
    if (img) tl.to(img, { scale: 1, duration: 1.6, ease: "expo.out" }, 0);
    if (frame) tl.to(frame, { x: 16, y: 16, duration: 0.9 }, 0.15);
    pills.forEach((pill, index) => {
      tl.to(pill, { opacity: 1, scale: 1, duration: 0.7 }, 0.35 + index * 0.1);
    });
  }

  if (reducedMotion() || !finePointer() || window.innerWidth < 1024) return;

  ensureScrollTrigger().then((ScrollTrigger) => {
    if (!portraitCol.value || !img) return;
    portraitContext?.revert();
    portraitContext = gsap.context(() => {
      gsap.fromTo(
        img,
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: portraitCol.value,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
      pills.forEach((pill, index) => {
        gsap.to(pill, {
          y: index % 2 === 0 ? -6 : 6,
          duration: 4,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          scrollTrigger: {
            trigger: pill,
            start: "top bottom",
            end: "bottom top",
            toggleActions: "play pause play pause",
          },
        });
      });
    }, portraitStage.value);
    ScrollTrigger.refresh();
  });
}

function setupPathMotion(gsap, ScrollTrigger) {
  const section = pathSection.value;
  const progress = pathProgress.value;
  const items = pathItems.value || [];
  if (!section || !progress || !items.length || reducedMotion()) return;

  pathContext?.revert();
  pathContext = gsap.context(() => {
    gsap.set(progress, { scaleY: 0, transformOrigin: "top center" });
    gsap.to(progress, {
      scaleY: 1,
      ease: "none",
      scrollTrigger: {
        trigger: section,
        start: "top 70%",
        end: "bottom 60%",
        scrub: true,
      },
    });

    items.forEach((item, index) => {
      gsap.fromTo(
        item,
        { y: 24, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.8,
          delay: index * 0.08,
          ease: "expo.out",
          scrollTrigger: {
            trigger: item,
            start: "top 88%",
            once: true,
            onEnter: () => {
              activeStep.value = index;
            },
          },
        }
      );
      ScrollTrigger.create({
        trigger: item,
        start: "top 55%",
        end: "bottom 45%",
        onEnter: () => {
          activeStep.value = index;
        },
        onEnterBack: () => {
          activeStep.value = index;
        },
      });
    });
  }, section);
  ScrollTrigger.refresh();
}

function armPathMotion() {
  if (!pathSection.value || pathObserver) return;
  pathObserver = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      pathObserver?.disconnect();
      pathObserver = null;
      stopReady = onMotionReady(({ gsap }) => {
        ensureScrollTrigger().then((ScrollTrigger) => {
          if (!ScrollTrigger) return;
          setupPathMotion(gsap, ScrollTrigger);
        });
      });
    },
    { rootMargin: "300px 0px" }
  );
  pathObserver.observe(pathSection.value);
}

onMounted(async () => {
  await nextTick();

  if (reducedMotion() || onScreen(portraitStage.value)) {
    portraitStatic.value = true;
    portraitReady.value = true;
  }

  onMotionReady(({ gsap }) => {
    setupPortraitMotion(gsap);
  });

  armPathMotion();
});

onBeforeUnmount(() => {
  stopReady();
  pathObserver?.disconnect();
  portraitContext?.revert();
  pathContext?.revert();
});
</script>

<style scoped>
.about-lead-grid {
  display: grid;
  gap: 36px;
}

.about-intro {
  display: grid;
  gap: 20px;
  align-content: start;
}

.about-intro :deep(.ui-section-title) {
  max-width: 18ch;
}

.about-info-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.about-info-pills li,
.portrait-pill {
  padding: 8px 12px;
  border: 1px solid var(--line-strong);
  border-radius: 999px;
  background: var(--surface);
  color: var(--ink-soft);
  font-size: 0.875rem;
  line-height: 1.2;
}

.portrait-stage {
  position: relative;
  width: min(100%, 480px);
  margin-inline: auto;
  padding-bottom: 16px;
}

.portrait-frame {
  position: absolute;
  inset: 0;
  border-radius: 28px;
  background: var(--surface-2);
  transform: translate(16px, 16px);
  z-index: 0;
}

.portrait-clip {
  position: relative;
  z-index: 1;
  overflow: hidden;
  aspect-ratio: 4 / 5;
  border-radius: 28px;
  background: var(--surface-2);
  clip-path: inset(0);
}

.portrait-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 20%;
  transform-origin: center center;
  transition: transform 0.8s var(--ease, cubic-bezier(0.16, 1, 0.3, 1));
}

.portrait-fallback {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  font-family: var(--font-display);
  font-size: clamp(4rem, 18vw, 7rem);
  font-weight: 600;
  letter-spacing: -0.04em;
  color: var(--ink-soft);
}

.portrait-pills {
  position: absolute;
  inset: 0;
  z-index: 2;
  margin: 0;
  padding: 0;
  list-style: none;
  pointer-events: none;
}

.portrait-pill {
  position: absolute;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: calc(100% - 24px);
  box-shadow: 0 10px 28px color-mix(in srgb, var(--ink) 10%, transparent);
}

.portrait-pill:first-child {
  top: 18px;
  left: 12px;
}

.portrait-pill.is-available {
  right: 12px;
  bottom: 22px;
  left: auto;
}

.pulse {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 0 0 color-mix(in srgb, #22c55e 55%, transparent);
  animation: about-pulse 2.4s ease-out infinite;
}

@keyframes about-pulse {
  0% {
    box-shadow: 0 0 0 0 color-mix(in srgb, #22c55e 55%, transparent);
  }
  70% {
    box-shadow: 0 0 0 10px transparent;
  }
  100% {
    box-shadow: 0 0 0 0 transparent;
  }
}

.about-story {
  display: grid;
  gap: 16px;
  align-content: start;
}

.about-story .public-copy.is-lede {
  font-size: var(--text-lead);
  color: var(--ink);
}

.about-story .public-copy {
  max-width: 36rem;
  text-wrap: pretty;
}

.bring-grid {
  display: grid;
  gap: 16px;
  margin: 28px 0 0;
  padding: 0;
  list-style: none;
}

.bring-grid li {
  display: grid;
  gap: 10px;
  padding: 24px;
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--surface);
}

.bring-num {
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  letter-spacing: 0.08em;
  color: var(--accent);
}

.bring-grid h3 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.35rem;
  letter-spacing: -0.03em;
}

.bring-grid p {
  margin: 0;
  color: var(--ink-soft);
  font-size: var(--text-body);
  line-height: 1.5;
}

.path-track {
  position: relative;
  display: grid;
  gap: 0;
  margin-top: 32px;
  padding-left: 28px;
}

.path-line {
  position: absolute;
  top: 8px;
  bottom: 8px;
  left: 5px;
  width: 2px;
  background: var(--line);
  overflow: hidden;
}

.path-progress {
  display: block;
  width: 100%;
  height: 100%;
  background: var(--accent);
  transform: scaleY(0);
  transform-origin: top center;
}

.path-steps {
  display: grid;
  gap: 20px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.path-step {
  position: relative;
  display: grid;
  gap: 8px;
  padding: 20px 20px 20px 8px;
}

.path-dot {
  position: absolute;
  top: 28px;
  left: -27px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid var(--paper);
  background: var(--line-strong);
  box-shadow: 0 0 0 1px var(--line-strong);
}

.path-step.is-active .path-dot {
  background: var(--accent);
  box-shadow: 0 0 0 1px var(--accent);
}

.path-step h3 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.5rem;
  letter-spacing: -0.03em;
}

.path-step p {
  margin: 0;
  color: var(--ink-soft);
  font-size: var(--text-body);
  line-height: 1.5;
}

.path-step a {
  width: max-content;
  color: var(--accent);
  font-weight: 600;
}

.stack-groups {
  display: grid;
  gap: 28px;
  margin-top: 28px;
}

.stack-group h3 {
  margin: 0 0 14px;
  font-family: var(--font-display);
  font-size: 1.25rem;
  letter-spacing: -0.03em;
}

.stack-group ul {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.stack-group li {
  display: grid;
  justify-items: center;
  gap: 8px;
  width: 72px;
  color: var(--ink-soft);
  font-size: 0.75rem;
  text-align: center;
  line-height: 1.25;
}

.stack-tile {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 14px;
  background: var(--logo-tile);
  border: 1px solid var(--line);
}

.stack-tile img {
  display: block;
  width: 28px;
  height: 28px;
  object-fit: contain;
}

.quote-grid {
  display: grid;
  gap: 16px;
  margin-top: 28px;
}

.quote-grid blockquote {
  display: grid;
  gap: 16px;
  margin: 0;
  padding: 24px;
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--surface);
}

.quote-grid p {
  margin: 0;
  color: var(--ink-soft);
  font-size: var(--text-body);
  line-height: 1.5;
}

.quote-grid footer {
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 600;
}

.quote-grid footer img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.about-cta {
  display: grid;
  gap: 24px;
  padding: 36px 0 8px;
}

.cta-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.wa-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  padding: 0 18px;
  border-radius: 999px;
  background: var(--whatsapp);
  color: var(--whatsapp-contrast);
  font-weight: 600;
  text-decoration: none;
}

.wa-btn svg {
  flex: none;
}

.about-cta :deep(.about-social) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  margin-right: 8px;
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--ink);
  background: var(--surface);
}

.about-cta :deep(.about-social svg) {
  width: 18px;
  height: 18px;
}

@media (min-width: 720px) {
  .bring-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .quote-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1024px) {
  .about-lead-grid {
    grid-template-columns: minmax(0, 1.15fr) minmax(280px, 420px);
    grid-template-areas:
      "intro portrait"
      "story portrait";
    column-gap: 48px;
    row-gap: 48px;
    align-items: start;
  }

  .about-intro {
    grid-area: intro;
  }

  .about-portrait-col {
    grid-area: portrait;
    position: sticky;
    top: 88px;
    align-self: start;
  }

  .about-story {
    grid-area: story;
  }

  .portrait-stage {
    margin-inline: 0;
  }

  @media (hover: hover) and (pointer: fine) {
    .portrait-stage:hover .portrait-img {
      transform: scale(1.03);
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .pulse {
    animation: none;
  }

  .portrait-img {
    transition: none;
  }
}
</style>
