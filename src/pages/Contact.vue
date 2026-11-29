<template>
  <div ref="pageRef" class="public-page">
    <section class="contact-grid" data-reveal>
      <div>
        <SectionHeader as="h1" :eyebrow="t('contact.eyebrow')" :title="t('contact.pageTitle')" />
        <p class="public-lead">{{ t("contact.intro") }}</p>
        <ul class="details">
          <li v-if="address">
            <span>{{ t("contact.address") }}</span>
            <a :href="mapsHref" target="_blank" rel="noopener noreferrer">{{ address }}</a>
          </li>
          <li v-if="profile.row?.email">
            <span>{{ t("contact.email") }}</span>
            <a :href="`mailto:${profile.row.email}`" @click="trackEvent('Email')">{{ profile.row.email }}</a>
          </li>
          <li v-if="profile.row?.phone">
            <span>{{ t("contact.phone") }}</span>
            <a :href="profile.row.phone_href || `tel:${profile.row.phone}`">{{ profile.row.phone }}</a>
          </li>
        </ul>
        <p>{{ t("contact.socials") }}</p>
        <SocialLinks :links="socials" pill-class="contact-social" />
      </div>

      <form class="public-form" @submit.prevent="submitForm">
        <h2>{{ t("contact.formTitle") }}</h2>
        <label class="hp">
          {{ t("contact.honeypot") }}
          <input v-model="form.botcheck" type="text" tabindex="-1" autocomplete="off" />
        </label>
        <label>
          {{ t("contact.name") }}
          <input v-model="form.nom" type="text" name="name" required autocomplete="name" :disabled="status === 'sending'" />
        </label>
        <label>
          {{ t("contact.emailLabel") }}
          <input v-model="form.email" type="email" name="email" required autocomplete="email" :disabled="status === 'sending'" />
        </label>
        <label>
          {{ t("contact.subject") }}
          <input v-model="form.sujet" type="text" name="subject" required :disabled="status === 'sending'" />
        </label>
        <label>
          {{ t("contact.message") }}
          <textarea v-model="form.message" name="message" rows="5" required :disabled="status === 'sending'"></textarea>
        </label>
        <Button type="submit" :disabled="status === 'sending'">
          {{ status === "sending" ? t("contact.sending") : t("contact.send") }}
        </Button>
        <p v-if="status === 'success'" class="public-note success" role="status">{{ t("contact.success") }}</p>
        <p v-else-if="status === 'error'" class="public-note error" role="alert">{{ t("contact.error") }}</p>
      </form>
    </section>

    <iframe
      v-if="address"
      class="map"
      :title="t('contact.mapTitle')"
      loading="lazy"
      referrerpolicy="no-referrer-when-downgrade"
      :src="mapEmbed"
    ></iframe>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from "vue";
import { useReveal } from "../composables/useReveal";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import SocialLinks from "../components/SocialLinks.vue";
import Button from "../components/ui/Button.vue";
import SectionHeader from "../components/ui/SectionHeader.vue";
import { trackEvent } from "../lib/analytics";
import { localized } from "../lib/content";
import { useProfileStore, useSettingsStore, useSocialLinksStore } from "../stores";

const route = useRoute();
const pageRef = ref(null);
useReveal(pageRef);
const { t, locale } = useI18n();
const profile = useProfileStore();
const settings = useSettingsStore();
const socialStore = useSocialLinksStore();
const address = computed(() => localized(settings.row, "address", locale.value));
const mapsHref = computed(() => `https://www.google.com/maps/search/${encodeURIComponent(address.value || "")}`);
const mapEmbed = computed(() => `https://maps.google.com/maps?q=${encodeURIComponent(address.value || "")}&output=embed`);
const socials = computed(() =>
  socialStore.items
    .filter((item) => item.is_published !== false)
    .map((item) => ({ ...item, label: localized(item, "label", locale.value) }))
);
const form = reactive({ nom: "", email: "", sujet: "", message: "", botcheck: "" });
const status = ref("idle");
const typeLabels = computed(() => ({
  landing: t("site.choiceLanding"),
  marketing: t("site.choiceMarketing"),
  redesign: t("site.choiceRedesign"),
  saas: t("site.choiceApp"),
}));

watch(
  () => [route.query.type, locale.value],
  () => {
    const label = typeLabels.value[String(route.query.type || "")];
    if (label) form.sujet = label;
  },
  { immediate: true }
);

const submitForm = async () => {
  if (form.botcheck) return;
  const accessKey = import.meta.env.VITE_WEB3FORMS_KEY;
  if (!accessKey) {
    status.value = "error";
    return;
  }
  status.value = "sending";
  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: accessKey,
        subject: form.sujet,
        name: form.nom,
        email: form.email,
        message: form.message,
        botcheck: form.botcheck,
      }),
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      status.value = "error";
      return;
    }
    const knownTypes = ["landing", "marketing", "redesign", "saas"];
    const selected = String(route.query.type || "");
    trackEvent("Contact form", { project: knownTypes.includes(selected) ? selected : "autre" });
    form.nom = "";
    form.email = "";
    form.sujet = "";
    form.message = "";
    status.value = "success";
  } catch {
    status.value = "error";
  }
};
</script>

<style scoped>
.contact-grid {
  display: grid;
  gap: 36px;
}

.details {
  display: grid;
  gap: 14px;
  margin: 24px 0;
  padding: 0;
  list-style: none;
}

.details span,
.contact-grid > div > p {
  display: block;
  color: var(--ink-soft);
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.details a {
  color: var(--ink);
  font-size: var(--text-body);
}

.public-form {
  padding: 28px;
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--surface);
}

.public-form h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 2rem;
  letter-spacing: -0.03em;
}

.map {
  width: 100%;
  height: 360px;
  border: 0;
  border-radius: var(--radius-card);
}

:deep(.contact-social) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  margin-right: 8px;
  border: 1px solid var(--line-strong);
  border-radius: 50%;
  color: var(--ink);
}

:deep(.contact-social svg) {
  width: 18px;
  height: 18px;
}

@media (min-width: 900px) {
  .contact-grid {
    grid-template-columns: 1fr 1fr;
    align-items: start;
  }
}
</style>
