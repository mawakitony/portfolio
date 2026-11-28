<template>
  <section class="contact-shell">
    <div class="contact-card">
      <div class="contact-info">
        <p class="eyebrow">{{ t("contact.eyebrow") }}</p>
        <h1 class="title">{{ t("contact.title") }}</h1>
        <p class="muted">
          {{ t("contact.intro") }}
        </p>
        <div class="info-list">
          <div class="info-item">
            <span class="icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 21s-7-5.4-7-11a7 7 0 1 1 14 0c0 5.6-7 11-7 11z"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                />
                <circle cx="12" cy="10" r="3" fill="currentColor" />
              </svg>
            </span>
            <div>
              <strong>{{ t("contact.address") }}</strong>
              <p class="muted">
                <a
                  :href="mapsHref"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {{ address }}
                </a>
              </p>
            </div>
          </div>
          <div class="info-item">
            <span class="icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M4 6h16v12H4z"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                />
                <path
                  d="M4 7l8 6 8-6"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                />
              </svg>
            </span>
            <div>
              <strong>{{ t("contact.email") }}</strong>
              <p class="muted">
                <a :href="`mailto:${profile.row?.email || ''}`">{{ profile.row?.email }}</a>
              </p>
            </div>
          </div>
          <div class="info-item">
            <span class="icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M4 5l3-1 4 8-2 1c1 2 3 4 5 5l1-2 8 4-1 3c-5 1-12-6-18-12z"
                  fill="currentColor"
                />
              </svg>
            </span>
            <div>
              <strong>{{ t("contact.phone") }}</strong>
              <p class="muted">
                <a :href="profile.row?.phone_href || undefined">{{ profile.row?.phone }}</a>
              </p>
            </div>
          </div>
        </div>
        <div class="socials">
          <span class="muted">{{ t("contact.socials") }}</span>
          <div class="social-row">
            <SocialLinks :links="socials" />
          </div>
        </div>
      </div>

      <div class="contact-form">
        <h3>{{ t("contact.formTitle") }}</h3>
        <form class="form" @submit.prevent="submitForm">
          <div class="hp" aria-hidden="true">
            <label>
              {{ t("contact.honeypot") }}
              <input v-model="form.botcheck" type="text" tabindex="-1" autocomplete="off" />
            </label>
          </div>
          <div class="grid">
            <label>
              {{ t("contact.name") }}
              <input v-model="form.nom" type="text" required :disabled="status === 'sending'" />
            </label>
            <label>
              {{ t("contact.emailLabel") }}
              <input v-model="form.email" type="email" required :disabled="status === 'sending'" />
            </label>
          </div>
          <label>
            {{ t("contact.subject") }}
            <input v-model="form.sujet" type="text" required :disabled="status === 'sending'" />
          </label>
          <label>
            {{ t("contact.message") }}
            <textarea v-model="form.message" rows="5" required :disabled="status === 'sending'"></textarea>
          </label>
          <button class="button" type="submit" :disabled="status === 'sending'">
            {{ status === "sending" ? t("contact.sending") : t("contact.send") }}
          </button>
          <p v-if="status === 'success'" class="success" role="status">{{ t("contact.success") }}</p>
          <p v-else-if="status === 'error'" class="error" role="alert">{{ t("contact.error") }}</p>
        </form>
      </div>
    </div>

    <div class="map-card">
      <iframe
        :title="t('contact.mapTitle')"
        loading="lazy"
        referrerpolicy="no-referrer-when-downgrade"
        :src="mapEmbed"
      ></iframe>
    </div>
  </section>
</template>

<script setup>
import { computed, reactive, ref } from "vue";
import { useI18n } from "vue-i18n";
import SocialLinks from "../components/SocialLinks.vue";
import { localized } from "../lib/content";
import { useProfileStore, useSettingsStore, useSocialLinksStore } from "../stores";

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

const form = reactive({
  nom: "",
  email: "",
  sujet: "",
  message: "",
  botcheck: "",
});

const status = ref("idle");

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
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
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
.contact-shell {
  display: grid;
  gap: 24px;
}

.contact-card {
  display: grid;
  gap: 24px;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  background: rgba(15, 23, 42, 0.65);
  border-radius: 16px;
  padding: 28px;
  border: 1px solid rgba(148, 163, 184, 0.2);
  backdrop-filter: blur(14px);
  box-shadow: 0 24px 50px rgba(2, 6, 23, 0.55);
}

.contact-info .title {
  margin: 8px 0 12px;
}

.eyebrow {
  color: #93c5fd;
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 2px;
  font-size: 12px;
}

.info-list {
  display: grid;
  gap: 14px;
  margin: 20px 0;
}

.info-item {
  display: flex;
  gap: 12px;
  align-items: center;
}

.info-item a {
  color: rgba(226, 232, 240, 0.7);
  transition: color 0.2s ease;
}

.info-item a:hover {
  color: #93c5fd;
}

.icon {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: rgba(59, 130, 246, 0.2);
  color: #bfdbfe;
  border: 1px solid rgba(59, 130, 246, 0.3);
}

.icon svg {
  width: 20px;
  height: 20px;
}

.contact-form {
  background: rgba(2, 6, 23, 0.45);
  border-radius: 14px;
  padding: 20px;
  border: 1px solid rgba(148, 163, 184, 0.2);
}

.form {
  display: grid;
  gap: 16px;
  margin-top: 12px;
  position: relative;
}

.hp {
  position: absolute;
  left: -10000px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

.form .button:disabled {
  opacity: 0.7;
  cursor: progress;
}

.grid {
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
}

input,
textarea {
  width: 100%;
  margin-top: 6px;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.2);
  background: rgba(15, 23, 42, 0.8);
  color: inherit;
}

.socials {
  margin-top: 14px;
}

.social-row {
  display: flex;
  gap: 10px;
  margin-top: 8px;
}

.social-pill {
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

.social-pill:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(59, 130, 246, 0.3);
  border-color: rgba(59, 130, 246, 0.5);
}

.social-pill svg {
  width: 18px;
  height: 18px;
}

.map-card {
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid rgba(148, 163, 184, 0.2);
  box-shadow: 0 20px 40px rgba(2, 6, 23, 0.45);
}

.map-card iframe {
  width: 100%;
  height: 320px;
  border: 0;
}

.success {
  color: #34d399;
}

.error {
  color: #f87171;
}

@media (max-width: 600px) {
  .contact-card {
    padding: 20px;
  }

  .contact-form {
    padding: 16px;
  }
}
</style>
