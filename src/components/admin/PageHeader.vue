<template>
  <header class="adm-page-head">
    <div>
      <h1>{{ title }}</h1>
      <p v-if="description" class="adm-lead">{{ description }}</p>
    </div>
    <div class="adm-page-actions">
      <slot />
    </div>
  </header>
</template>

<script setup>
import "./admin.css";

defineProps({
  title: { type: String, required: true },
  description: { type: String, default: "" },
});
</script>
