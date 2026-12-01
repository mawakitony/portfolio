<template>
  <section v-if="items.length || alwaysShow" class="testimonials" data-reveal>
    <SectionHeader v-if="eyebrow || title" :eyebrow="eyebrow" :title="title" />

    <div v-if="items.length" class="stage">
      <span class="quote-mark" aria-hidden="true">“</span>

      <article class="quote-card">
        <p class="quote-text">{{ displayQuote }}</p>
        <button
          v-if="needsExpand"
          type="button"
          class="read-more"
          :aria-expanded="expanded"
          @click="expanded = !expanded"
        >
          {{ expanded ? t("testimonials.collapse") : t("testimonials.readMore") }}
          <span aria-hidden="true">{{ expanded ? "∧" : "∨" }}</span>
        </button>
      </article>

      <div class="author-card">
        <div class="author-copy">
          <strong>{{ current.author_name }}</strong>
          <span v-if="authorMeta">{{ authorMeta }}</span>
        </div>
        <a
          v-if="current.website_url"
          class="author-link"
          :href="current.website_url"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ websiteHost(current.website_url) }}
          <span aria-hidden="true">↗</span>
        </a>
        <div class="dots" role="tablist" :aria-label="t('testimonials.carousel')">
          <button
            v-for="(item, index) in items"
            :key="item.slug || item.id || index"
            type="button"
            role="tab"
            :aria-selected="index === active"
            :aria-label="t('testimonials.goTo', { n: index + 1 })"
            @click="select(index)"
          ></button>
        </div>
      </div>

      <div class="avatars" role="group" :aria-label="t('testimonials.carousel')">
        <button
          v-for="(item, index) in items"
          :key="`av-${item.slug || item.id || index}`"
          type="button"
          class="avatar"
          :class="{ active: index === active }"
          :aria-pressed="index === active"
          :aria-label="item.author_name"
          @click="select(index)"
        >
          <img
            v-if="avatarSrc(item)"
            :src="avatarSrc(item)"
            :alt="item.author_name"
            :width="item.avatar_width || 56"
            :height="item.avatar_height || 56"
            loading="lazy"
            decoding="async"
          />
          <span v-else>{{ initials(item.author_name) }}</span>
        </button>
      </div>
    </div>

    <div class="submit-row">
      <Button type="button" variant="ghost" @click="open = true">{{ t("testimonials.leave") }}</Button>
    </div>

    <dialog ref="dialog" class="submit-dialog" @cancel.prevent="close">
      <form class="submit-form" @submit.prevent="submit">
        <header>
          <h2>{{ t("testimonials.formTitle") }}</h2>
          <button type="button" class="close" :aria-label="t('site.close')" @click="close">×</button>
        </header>
        <p class="hint">{{ t("testimonials.formHint") }}</p>
        <label class="hp">
          {{ t("contact.honeypot") }}
          <input v-model="form.botcheck" type="text" tabindex="-1" autocomplete="off" />
        </label>
        <label>
          {{ t("testimonials.name") }}
          <input v-model="form.name" type="text" required maxlength="80" autocomplete="name" :disabled="status === 'sending'" />
        </label>
        <label>
          {{ t("testimonials.role") }}
          <input v-model="form.role" type="text" maxlength="120" :disabled="status === 'sending'" />
        </label>
        <label>
          {{ t("testimonials.company") }}
          <input v-model="form.company" type="text" maxlength="120" :disabled="status === 'sending'" />
        </label>
        <label>
          {{ t("testimonials.website") }}
          <input v-model="form.website" type="url" maxlength="240" placeholder="https://" :disabled="status === 'sending'" />
        </label>
        <label>
          {{ t("testimonials.quote") }}
          <textarea v-model="form.quote" rows="5" required minlength="12" maxlength="1200" :disabled="status === 'sending'"></textarea>
        </label>
        <Button type="submit" :disabled="status === 'sending'">
          {{ status === "sending" ? t("testimonials.sending") : t("testimonials.send") }}
        </Button>
        <p v-if="status === 'error'" class="note error" role="alert">{{ t("testimonials.error") }}</p>
      </form>
    </dialog>

    <dialog ref="thanksDialog" class="thanks-dialog" @cancel.prevent="closeThanks">
      <div class="thanks-card">
        <h2>{{ t("testimonials.successTitle") }}</h2>
        <p>{{ t("testimonials.successBody") }}</p>
        <Button type="button" @click="closeThanks">{{ t("testimonials.successClose") }}</Button>
      </div>
    </dialog>
  </section>
</template>

<script setup>
import { computed, nextTick, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import Button from "./ui/Button.vue";
import SectionHeader from "./ui/SectionHeader.vue";
import { assetUrl, localized } from "../lib/content";
import { supabase } from "../lib/supabase";

const props = defineProps({
  items: { type: Array, default: () => [] },
  eyebrow: { type: String, default: "" },
  title: { type: String, default: "" },
  origin: { type: String, default: "remote" },
  alwaysShow: { type: Boolean, default: false },
});

const { t, locale } = useI18n();
const active = ref(0);
const expanded = ref(false);
const CONTACT_MAIL = "assikimawaki@gmail.com";
const open = ref(false);
const dialog = ref(null);
const thanksDialog = ref(null);
const status = ref("idle");
const form = reactive({
  name: "",
  role: "",
  company: "",
  website: "",
  quote: "",
  botcheck: "",
});

const current = computed(() => props.items[active.value] || props.items[0] || {});
const fullQuote = computed(() => localized(current.value, "quote", locale.value) || "");
const shortQuote = computed(() => {
  const highlight = localized(current.value, "highlight", locale.value);
  if (highlight) return highlight;
  if (fullQuote.value.length <= 110) return fullQuote.value;
  return `${fullQuote.value.slice(0, 96).trim()}…`;
});
const needsExpand = computed(() => fullQuote.value.length > 110 || Boolean(localized(current.value, "highlight", locale.value)));
const displayQuote = computed(() => (expanded.value ? fullQuote.value : shortQuote.value));
const authorMeta = computed(() => {
  const role = localized(current.value, "role", locale.value);
  const company = current.value.company;
  if (role && company) return `${role} @ ${company}`.toUpperCase();
  if (role) return role.toUpperCase();
  if (company) return company.toUpperCase();
  return "";
});

watch(
  () => props.items.length,
  (length) => {
    if (active.value >= length) active.value = 0;
  }
);

watch(active, () => {
  expanded.value = false;
});

watch(open, async (value) => {
  await nextTick();
  if (!dialog.value) return;
  if (value && !dialog.value.open) {
    status.value = "idle";
    dialog.value.showModal();
  } else if (!value && dialog.value.open) {
    dialog.value.close();
  }
});

function select(index) {
  active.value = index;
}

function avatarSrc(item) {
  return assetUrl(item.avatar_path, props.origin);
}

function initials(name) {
  return String(name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function websiteHost(url) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function close() {
  open.value = false;
}

function closeThanks() {
  thanksDialog.value?.close();
}

async function openThanks() {
  await nextTick();
  thanksDialog.value?.showModal();
}

async function submit() {
  if (form.botcheck) return;
  status.value = "sending";
  try {
    const name = form.name.trim();
    const role = form.role.trim();
    const company = form.company.trim();
    const website = form.website.trim();
    const quote = form.quote.trim();
    const body = [
      `Nom : ${name}`,
      role ? `Rôle : ${role}` : "",
      company ? `Société : ${company}` : "",
      website ? `Site : ${website}` : "",
      "",
      quote,
    ]
      .filter((line, index, lines) => line || lines[index - 1] !== "")
      .join("\n");
    if (supabase) {
      const { error } = await supabase.rpc("submit_testimonial", {
        p_author_name: name,
        p_quote: quote,
        p_role: role,
        p_company: company,
        p_website_url: website,
      });
      if (error) console.warn("[testimonial]", error.message || error);
    }

    const mailto = `mailto:${CONTACT_MAIL}?subject=${encodeURIComponent("Témoignage")}&body=${encodeURIComponent(body)}`;
    const opener = window.open(mailto, "_blank");
    if (!opener) window.location.href = mailto;

    form.name = "";
    form.role = "";
    form.company = "";
    form.website = "";
    form.quote = "";
    status.value = "idle";
    open.value = false;
    await openThanks();
  } catch {
    status.value = "error";
  }
}
</script>

<style scoped>
.testimonials {
  display: grid;
  gap: 28px;
}

.stage {
  position: relative;
  display: grid;
  gap: 0;
  padding: 8px 0 24px;
}

.quote-mark {
  position: absolute;
  top: -8px;
  left: 8px;
  z-index: 2;
  font-family: var(--font-serif);
  font-size: clamp(5rem, 14vw, 8rem);
  line-height: 0.7;
  color: color-mix(in srgb, var(--accent) 75%, #d97706);
  pointer-events: none;
}

.quote-card {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 28px;
  min-height: 220px;
  padding: 56px 28px 72px;
  border-radius: 28px;
  background: color-mix(in srgb, var(--surface) 88%, var(--paper));
  border: 1px solid var(--line);
}

.quote-text {
  margin: 0;
  max-width: 48ch;
  justify-self: start;
  text-align: left;
  font-family: var(--font-serif);
  font-size: clamp(1rem, 1.8vw, 1.2rem);
  font-style: italic;
  font-weight: 400;
  line-height: 1.5;
  letter-spacing: -0.015em;
  color: var(--ink);
  text-wrap: pretty;
}

.read-more {
  justify-self: start;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--ink-soft);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
}

.author-card {
  position: relative;
  z-index: 2;
  display: grid;
  gap: 10px;
  width: min(100%, 420px);
  margin: -42px 16px 0 auto;
  padding: 18px 18px 14px;
  border-radius: 18px;
  background: var(--ink);
  color: var(--paper);
}

.author-copy {
  display: grid;
  gap: 4px;
}

.author-copy strong {
  font-family: var(--font-display);
  font-size: 1.05rem;
  letter-spacing: -0.02em;
}

.author-copy span {
  color: color-mix(in srgb, var(--paper) 62%, transparent);
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.08em;
}

.author-link {
  justify-self: end;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: color-mix(in srgb, var(--accent) 55%, #f87171);
  font-size: 0.875rem;
  font-weight: 600;
}

.dots {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 4px;
}

.dots button {
  width: 7px;
  height: 7px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: color-mix(in srgb, var(--paper) 35%, transparent);
  cursor: pointer;
}

.dots button[aria-selected="true"] {
  background: var(--paper);
}

.avatars {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 18px;
}

.avatar {
  width: 52px;
  height: 52px;
  padding: 0;
  overflow: hidden;
  border: 2px solid transparent;
  border-radius: 50%;
  background: var(--surface-2);
  color: var(--ink-soft);
  font-family: var(--font-display);
  font-weight: 600;
  cursor: pointer;
  opacity: 0.55;
  filter: grayscale(0.35);
}

.avatar.active {
  border-color: color-mix(in srgb, var(--accent) 70%, #d97706);
  opacity: 1;
  filter: none;
}

.avatar img,
.avatar span {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.submit-row {
  display: flex;
  justify-content: flex-start;
}

.submit-dialog {
  width: min(520px, calc(100vw - 32px));
  padding: 0;
  border: 0;
  border-radius: 24px;
  background: var(--paper);
  color: var(--ink);
}

.submit-dialog::backdrop {
  background: color-mix(in srgb, var(--ink) 45%, transparent);
}

.submit-form {
  display: grid;
  gap: 14px;
  padding: 22px;
}

.submit-form header {
  display: flex;
  align-items: start;
  justify-content: space-between;
  gap: 12px;
}

.submit-form h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.6rem;
  letter-spacing: -0.03em;
}

.close {
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 50%;
  background: var(--surface-2);
  color: var(--ink);
  font-size: 1.4rem;
  line-height: 1;
  cursor: pointer;
}

.hint {
  margin: 0;
  color: var(--ink-soft);
  font-size: 0.95rem;
  line-height: 1.45;
}

.submit-form label {
  display: grid;
  gap: 6px;
  font-weight: 600;
  font-size: 0.9rem;
}

.submit-form input,
.submit-form textarea {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid var(--line-strong);
  border-radius: 14px;
  background: var(--surface);
  color: var(--ink);
}

.hp {
  position: absolute;
  left: -9999px;
  opacity: 0;
  pointer-events: none;
}

.note {
  margin: 0;
  font-size: 0.9rem;
}

.note.error {
  color: var(--danger, #b91c1c);
}

.thanks-dialog {
  width: min(420px, calc(100vw - 32px));
  padding: 0;
  border: 0;
  border-radius: 24px;
  background: var(--paper);
  color: var(--ink);
}

.thanks-dialog::backdrop {
  background: color-mix(in srgb, var(--ink) 45%, transparent);
}

.thanks-card {
  display: grid;
  gap: 14px;
  padding: 28px 24px;
  text-align: center;
}

.thanks-card h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.75rem;
  letter-spacing: -0.03em;
}

.thanks-card p {
  margin: 0;
  color: var(--ink-soft);
  line-height: 1.5;
}

@media (min-width: 720px) {
  .quote-card {
    padding: 48px 40px 72px;
  }

  .quote-text {
    max-width: 52ch;
  }
}
</style>
