<template>
  <p v-if="message" class="adm-toast" :class="tone" :role="tone === 'error' ? 'alert' : 'status'">{{ message }}</p>
</template>

<script setup>
import "./admin.css";

defineProps({
  message: { type: String, default: "" },
  tone: { type: String, default: "ok" },
});
</script>
