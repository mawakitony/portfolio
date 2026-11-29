<template>
  <div class="adm-root">
    <div class="adm-shell">
      <div class="adm-topbar">
        <button type="button" class="adm-btn adm-btn-ghost adm-menu-btn" :aria-expanded="open" aria-controls="admin-sidebar" @click="open = !open">
          {{ open ? "Fermer" : "Menu" }}
        </button>
        <strong>Administration</strong>
      </div>
      <aside id="admin-sidebar" class="adm-sidebar" :class="{ 'is-open': open }">
        <slot name="nav" :close="close" />
      </aside>
      <button v-if="open" type="button" class="adm-backdrop" aria-label="Fermer le menu" @click="close"></button>
      <div class="adm-main">
        <slot />
      </div>
    </div>
    <slot name="overlay" />
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from "vue";
import "./admin.css";

const open = ref(false);

function close() {
  open.value = false;
}

function onKey(event) {
  if (event.key === "Escape") close();
}

onMounted(() => window.addEventListener("keydown", onKey));
onUnmounted(() => window.removeEventListener("keydown", onKey));
</script>
