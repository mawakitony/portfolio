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
                  href="https://www.google.com/maps/search/Ago%C3%A8+Tel%C3%A9ssou,+Lom%C3%A9,+Togo"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Agoè Teléssou, Lomé, Togo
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
                <a :href="`mailto:${profil.email}`">{{ profil.email }}</a>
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
                <a href="tel:+22870546096">+228 70-54-60-96</a>
              </p>
            </div>
          </div>
        </div>
        <div class="socials">
          <span class="muted">{{ t("contact.socials") }}</span>
          <div class="social-row">
            <a
              href="https://x.com/tony_kemzy?t=hdJksj-aYSVvpryViuC87Q"
              class="social-pill"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 4l7.2 8.5L6 20h3l5-5.4L18.8 20H21l-7.6-9L19.5 4h-3l-4.4 4.8L8 4H5z" fill="currentColor" />
              </svg>
            </a>
            <a
              href="https://www.linkedin.com/in/mawaki-assiki/"
              class="social-pill"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" fill="currentColor" />
              </svg>
            </a>
            <a
              href="https://www.instagram.com/tony.assiki"
              class="social-pill"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z" fill="none" stroke="currentColor" stroke-width="1.6" />
                <circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
              </svg>
            </a>
            <a
              href="https://wa.me/22870546096"
              class="social-pill"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.865 9.865 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" fill="currentColor" />
              </svg>
            </a>
            <a
              href="https://github.com/mawakitony"
              class="social-pill"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.3-3.4-1.3-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.6 1 1.6 1 .9 1.6 2.4 1.1 3 .8.1-.7.4-1.1.7-1.4-2.2-.2-4.5-1.1-4.5-4.9 0-1.1.4-2 1-2.7-.1-.2-.4-1.2.1-2.5 0 0 .8-.3 2.7 1a9.3 9.3 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.3.2 2.3.1 2.5.6.7 1 1.6 1 2.7 0 3.8-2.3 4.7-4.5 4.9.4.3.8.9.8 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 12 2z" fill="currentColor" />
              </svg>
            </a>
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
        src="https://maps.google.com/maps?q=Ago%C3%A8+Tel%C3%A9ssou,+Lom%C3%A9,+Togo&output=embed"
      ></iframe>
    </div>
  </section>
</template>

<script setup>
import { reactive, ref } from "vue";
import { useI18n } from "vue-i18n";
import { profil } from "../data/static";

const { t } = useI18n();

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
