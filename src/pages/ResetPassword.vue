<template>
  <section class="adm-auth">
    <form v-if="ready" @submit.prevent="submit">
      <h1>Nouveau mot de passe</h1>
      <p class="adm-lead">Choisissez un mot de passe d'au moins 8 caractères.</p>
      <FormField label="Nouveau mot de passe">
        <input v-model="password" type="password" autocomplete="new-password" required minlength="8" :disabled="sending" />
      </FormField>
      <FormField label="Confirmation">
        <input v-model="confirmation" type="password" autocomplete="new-password" required minlength="8" :disabled="sending" />
      </FormField>
      <p v-if="info" class="adm-hint" role="status">{{ info }}</p>
      <p v-if="error" class="adm-error" role="alert">{{ error }}</p>
      <button type="submit" class="adm-btn adm-btn-primary" :disabled="sending || done">{{ sending ? "Enregistrement…" : "Enregistrer le mot de passe" }}</button>
      <RouterLink v-if="done" class="adm-link" to="/admin">Ouvrir l'administration</RouterLink>
      <RouterLink class="adm-link" to="/connexion">Retour à la connexion</RouterLink>
    </form>
    <form v-else @submit.prevent>
      <h1>Lien inutilisable</h1>
      <p v-if="checking" class="adm-lead">Vérification du lien…</p>
      <p v-else class="adm-error" role="alert">Ce lien est invalide ou expiré.</p>
      <RouterLink class="adm-link" to="/connexion?oubli=1">Demander un nouveau lien</RouterLink>
    </form>
  </section>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { RouterLink } from "vue-router";
import FormField from "../components/admin/FormField.vue";
import { supabase } from "../lib/supabase";

const password = ref("");
const confirmation = ref("");
const error = ref("");
const info = ref("");
const sending = ref(false);
const checking = ref(true);
const ready = ref(false);
const done = ref(false);

function clearAddress() {
  window.history.replaceState(null, "", window.location.pathname);
}

async function adoptRecovery() {
  if (!supabase) throw new Error("config");
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const accessToken = hash.get("access_token");
  const refreshToken = hash.get("refresh_token");
  if (accessToken && refreshToken) {
    const { error: sessionError } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    clearAddress();
    if (sessionError) throw sessionError;
    return;
  }
  const code = new URLSearchParams(window.location.search).get("code");
  if (code) {
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
    clearAddress();
    if (exchangeError) throw exchangeError;
    return;
  }
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("missing");
}

async function submit() {
  error.value = "";
  info.value = "";
  if (password.value.length < 8) {
    error.value = "Le mot de passe doit contenir au moins 8 caractères.";
    return;
  }
  if (password.value !== confirmation.value) {
    error.value = "Les deux mots de passe ne correspondent pas.";
    return;
  }
  sending.value = true;
  try {
    const { error: updateError } = await supabase.auth.updateUser({ password: password.value });
    if (updateError) throw updateError;
    done.value = true;
    info.value = "Mot de passe mis à jour. Vous pouvez vous connecter.";
    password.value = "";
    confirmation.value = "";
  } catch {
    error.value = "Le mot de passe n'a pas pu être mis à jour.";
  } finally {
    sending.value = false;
  }
}

onMounted(async () => {
  try {
    await adoptRecovery();
    ready.value = true;
  } catch {
    ready.value = false;
  } finally {
    checking.value = false;
  }
});
</script>
