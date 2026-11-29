<template>
  <div class="adm-brand">
    Mawaki Assiki
    <small>Administration</small>
  </div>
  <nav class="adm-nav" aria-label="Sections">
    <button
      v-for="item in adminNav"
      :key="item.id"
      type="button"
      class="adm-nav-link"
      :aria-current="isCurrent(item) ? 'page' : undefined"
      @click="emit('navigate', item.id)"
    >
      {{ item.label }}
    </button>
  </nav>
  <div class="adm-side-foot">
    <a class="adm-nav-link" href="/" target="_blank" rel="noopener noreferrer">Voir le site</a>
    <button type="button" class="adm-nav-link" @click="emit('logout')">Déconnexion</button>
  </div>
</template>

<script setup>
import "./admin.css";
import { adminNav } from "../../admin/nav";

const props = defineProps({
  active: { type: String, default: "" },
});

const emit = defineEmits(["navigate", "logout"]);

function isCurrent(item) {
  return props.active === item.id || (item.match || []).includes(props.active);
}
</script>
