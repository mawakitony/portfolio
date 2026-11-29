<template>
  <section class="adm-auth">
    <form v-if="mode === 'login'" @submit.prevent="submit">
      <h1>Mawaki Assiki — Administration</h1>
      <p class="adm-lead">Réservé à l'administrateur du portfolio.</p>
      <FormField label="E-mail">
        <input v-model="email" type="email" autocomplete="username" required :disabled="sending" />
      </FormField>
      <FormField label="Mot de passe">
        <input v-model="password" type="password" autocomplete="current-password" required :disabled="sending" />
      </FormField>
      <p v-if="error" class="adm-error" role="alert">{{ error }}</p>
      <button type="submit" class="adm-btn adm-btn-primary" :disabled="sending">{{ sending ? "Connexion…" : "Se connecter" }}</button>
      <button type="button" class="adm-link" @click="showForgot">Mot de passe oublié</button>
    </form>

    <form v-else @submit.prevent="sendReset">
      <h1>Mot de passe oublié</h1>
      <p class="adm-lead">Indiquez l'e-mail du compte. Un lien arrivera pour choisir un nouveau mot de passe.</p>
      <FormField label="E-mail">
        <input v-model="email" type="email" autocomplete="username" required :disabled="sending" />
      </FormField>
      <p v-if="info" class="adm-hint" role="status">{{ info }}</p>
      <p v-if="error" class="adm-error" role="alert">{{ error }}</p>
      <button type="submit" class="adm-btn adm-btn-primary" :disabled="sending">{{ sending ? "Envoi…" : "Envoyer le lien" }}</button>
      <button type="button" class="adm-link" @click="mode = 'login'">Retour à la connexion</button>
    </form>
  </section>
</template>

<script setup>
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import FormField from "../components/admin/FormField.vue";
import { supabase } from "../lib/supabase";
import { useAuthStore } from "../stores/auth";

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const mode = ref(route.query.oubli === "1" ? "forgot" : "login");
const email = ref("");
const password = ref("");
const error = ref("");
const info = ref("");
const sending = ref(false);

function showForgot() {
  mode.value = "forgot";
  error.value = "";
  info.value = "";
}

async function submit() {
  error.value = "";
  sending.value = true;
  try {
    await auth.signIn(email.value.trim(), password.value);
    router.push(typeof route.query.next === "string" ? route.query.next : { name: "admin" });
  } catch (caught) {
    error.value = caught?.message === "not-admin" ? "Ce compte n'est pas administrateur." : "E-mail ou mot de passe incorrect.";
  } finally {
    sending.value = false;
  }
}

async function sendReset() {
  error.value = "";
  info.value = "";
  if (!supabase) {
    error.value = "La connexion au service est indisponible.";
    return;
  }
  sending.value = true;
  try {
    const redirectTo = `${window.location.origin}/reinitialiser-mot-de-passe`;
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.value.trim(), { redirectTo });
    if (resetError) throw resetError;
    info.value = "Si un compte correspond à cet e-mail, un lien de réinitialisation a été envoyé.";
  } catch {
    error.value = "L'envoi de l'e-mail a échoué. Réessayez dans un instant.";
  } finally {
    sending.value = false;
  }
}
</script>
