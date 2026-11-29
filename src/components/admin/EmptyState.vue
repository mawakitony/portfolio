<template>
  <div class="adm-empty">
    <p class="adm-row-title">{{ title }}</p>
    <p v-if="text" class="adm-hint">{{ text }}</p>
    <button v-if="action" type="button" class="adm-btn adm-btn-primary" @click="emit('action')">{{ action }}</button>
  </div>
</template>

<script setup>
import "./admin.css";

defineProps({
  title: { type: String, required: true },
  text: { type: String, default: "" },
  action: { type: String, default: "" },
});

const emit = defineEmits(["action"]);
</script>
