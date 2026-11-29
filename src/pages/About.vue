<template>
  <div ref="pageRef" class="public-page">
    <section class="about-hero" data-reveal>
      <div>
        <SectionHeader as="h1" :eyebrow="t('about.badge')" :title="title" />
        <p v-for="(paragraph, index) in bioParagraphs" :key="index" class="public-copy">{{ paragraph }}</p>
        <div class="public-actions">
          <Button to="/contact" arrow @click="trackStart('about')">{{ t("site.start") }}</Button>
        </div>
      </div>
      <img
        v-if="photo"
        class="portrait"
        :src="photo"
        :width="profile.row?.photo_width || 600"
        :height="profile.row?.photo_height || 600"
        :alt="t('home.photoAlt')"
        decoding="async"
      />
    </section>

    <section v-if="video.src" data-reveal>
      <video
        :src="video.src"
        :poster="video.poster"
        :width="video.width || 1280"
        :height="video.height || 720"
        muted
        playsinline
        loop
        :autoplay="!reduce"
        preload="metadata"
      ></video>
    </section>

    <section v-if="loadingCerts || certificates.length" data-reveal>
      <SectionHeader :eyebrow="t('about.parcoursEyebrow')" :title="t('about.parcoursTitle')" />
      <p class="public-copy">{{ t("about.parcoursDesc") }}</p>
      <ol v-if="certificates.length" class="certs" data-reveal-stagger>
        <li v-for="item in certificates" :key="item.slug || item.title">
          <Eyebrow>{{ item.date }}</Eyebrow>
          <h3>{{ item.title }}</h3>
          <p>{{ item.place }}<span v-if="item.location"> — {{ item.location }}</span></p>
          <p v-if="item.description">{{ item.description }}</p>
          <a v-if="item.pdfHref" :href="item.pdfHref" target="_blank" rel="noopener noreferrer">{{ t("about.downloadCert") }}</a>
        </li>
      </ol>
    </section>

    <section v-if="quotes.length" data-reveal>
      <SectionHeader :eyebrow="t('about.testimonialsEyebrow')" :title="t('about.testimonialsTitle')" />
      <blockquote v-for="quote in quotes" :key="quote.slug || quote.id">
        <p>{{ localized(quote, "quote", locale) }}</p>
        <footer>{{ quote.author_name }}</footer>
      </blockquote>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { trackStart } from "../lib/analytics";
import { useReveal } from "../composables/useReveal";
import { useI18n } from "vue-i18n";
import Button from "../components/ui/Button.vue";
import Eyebrow from "../components/ui/Eyebrow.vue";
import SectionHeader from "../components/ui/SectionHeader.vue";
import { assetUrl, localized } from "../lib/content";
import { useCertificatesStore, useProfileStore, useTestimonialsStore, useVideosStore } from "../stores";

const { t, locale } = useI18n();
const pageRef = ref(null);
useReveal(pageRef);
const profile = useProfileStore();
const certificatesStore = useCertificatesStore();
const testimonials = useTestimonialsStore();
const videos = useVideosStore();
const reduce = ref(false);

const title = computed(() => t("about.heroTitle", { name: profile.row?.full_name || "" }));
const bioParagraphs = computed(() =>
  localized(profile.row, "bio", locale.value).split(/\n\n+/).map((item) => item.trim()).filter(Boolean)
);
const photo = computed(() => assetUrl(profile.row?.photo_path, profile.origin));
const video = computed(() => {
  const row = videos.items.find((item) => item.placement === "hero" && item.page === "about" && item.is_published !== false);
  if (!row) return { src: "", poster: "" };
  return {
    src: row.source === "url" ? row.url || "" : assetUrl(row.file_path, videos.origin),
    poster: assetUrl(row.poster_path, videos.origin),
    width: row.poster_width,
    height: row.poster_height,
  };
});
const loadingCerts = computed(() => ["idle", "loading"].includes(certificatesStore.status));
const certificates = computed(() =>
  certificatesStore.items
    .filter((item) => item.is_published !== false)
    .map((item) => ({
      slug: item.slug,
      date: localized(item, "issued_label", locale.value),
      title: localized(item, "title", locale.value),
      place: localized(item, "organization", locale.value),
      location: localized(item, "location", locale.value),
      description: localized(item, "description", locale.value),
      pdfHref: assetUrl(item.pdf_path, certificatesStore.origin),
    }))
);
const quotes = computed(() => testimonials.items.filter((item) => item.is_published !== false));

onMounted(() => {
  reduce.value = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
});
</script>

<style scoped>
.about-hero {
  display: grid;
  gap: 32px;
  align-items: start;
}

.public-copy + .public-copy {
  margin-top: 14px;
}

.public-actions {
  margin-top: 24px;
}

.portrait {
  width: min(320px, 100%);
  height: auto;
  border-radius: var(--radius-card);
}

video {
  width: 100%;
  height: auto;
  border-radius: var(--radius-card);
  background: var(--surface-2);
}

.certs {
  display: grid;
  gap: 16px;
  margin: 28px 0 0;
  padding: 0;
  list-style: none;
}

.certs li,
blockquote {
  display: grid;
  gap: 8px;
  padding: 24px;
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--surface);
}

.certs h3 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.6rem;
  letter-spacing: -0.03em;
}

.certs p,
blockquote p {
  margin: 0;
  color: var(--ink-soft);
  font-size: var(--text-body);
  line-height: 1.5;
}

.certs a {
  width: max-content;
  color: var(--accent);
  font-weight: 600;
}

blockquote footer {
  font-weight: 600;
}

@media (min-width: 960px) {
  .about-hero {
    grid-template-columns: minmax(0, 1.2fr) auto;
  }
}
</style>
