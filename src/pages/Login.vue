<template>
  <section class="login-section">
    <div class="login-glow"></div>
    <section class="card login-card">
      <div class="login-accent"></div>
      <h1 class="login-title">{{ t("login.title") }}</h1>
      <p class="login-desc">{{ t("login.intro") }}</p>
      <form class="login-form" @submit.prevent="submit">
        <label>
          {{ t("login.email") }}
          <input v-model="email" type="email" autocomplete="username" required :disabled="sending" />
        </label>
        <label>
          {{ t("login.password") }}
          <input v-model="password" type="password" autocomplete="current-password" required :disabled="sending" />
        </label>
        <p v-if="error" class="login-error" role="alert">{{ error }}</p>
        <button type="submit" class="button login-btn" :disabled="sending">
          {{ sending ? t("login.sending") : t("login.submit") }}
        </button>
      </form>
    </section>
  </section>
</template>

<script setup>
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { useAuthStore } from "../stores/auth";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const email = ref("");
const password = ref("");
const error = ref("");
const sending = ref(false);

async function submit() {
  error.value = "";
  sending.value = true;
  try {
    await auth.signIn(email.value.trim(), password.value);
    router.push(typeof route.query.next === "string" ? route.query.next : { name: "admin" });
  } catch (caught) {
    error.value = caught?.message === "not-admin" ? t("login.denied") : t("login.error");
  } finally {
    sending.value = false;
  }
}
</script>

<style scoped>
.login-section {
  position: relative;
  min-height: 60vh;
  display: grid;
  place-items: center;
  padding: 48px 24px;
}

.login-glow {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 120%;
  height: 120%;
  background: radial-gradient(ellipse at center, rgba(59, 130, 246, 0.1) 0%, transparent 60%);
  pointer-events: none;
}

.login-card {
  max-width: 420px;
  width: 100%;
  position: relative;
  overflow: hidden;
  padding: 32px;
  background: linear-gradient(160deg, rgba(15, 23, 42, 0.95), rgba(2, 6, 23, 0.98));
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.login-accent {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 4px;
  background: linear-gradient(90deg, #3b82f6, #60a5fa, #38bdf8);
}

.login-title {
  margin: 0 0 8px;
  font-size: 24px;
  font-weight: 700;
  color: #e2e8f0;
}

.login-desc {
  margin: 0 0 24px;
  font-size: 14px;
  color: rgba(226, 232, 240, 0.7);
  line-height: 1.6;
}

.login-form {
  display: grid;
  gap: 14px;
}

.login-form label {
  display: grid;
  gap: 6px;
  color: #e2e8f0;
  font-size: 14px;
}

.login-form input {
  min-height: 44px;
  border-radius: 10px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  background: #0f172a;
  color: #e2e8f0;
  padding: 8px 10px;
}

.login-error {
  margin: 0;
  color: #fecaca;
}

.login-btn {
  border: 0;
  cursor: pointer;
  display: inline-block;
  margin-top: 8px;
  padding: 14px 24px;
  font-size: 16px;
  font-weight: 600;
  text-align: center;
  text-decoration: none;
}
</style>
