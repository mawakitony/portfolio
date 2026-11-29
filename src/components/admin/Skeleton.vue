<template>
  <div class="adm-skeleton" aria-hidden="true">
    <span v-for="index in count" :key="index"></span>
  </div>
</template>

<script setup>
import "./admin.css";

defineProps({
  count: { type: Number, default: 4 },
});
</script>
