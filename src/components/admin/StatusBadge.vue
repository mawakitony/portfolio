<template>
  <span class="adm-badge" :class="published ? 'on' : 'off'">{{ published ? "Publié" : "Brouillon" }}</span>
</template>

<script setup>
import "./admin.css";

defineProps({
  published: { type: Boolean, default: false },
});
</script>
