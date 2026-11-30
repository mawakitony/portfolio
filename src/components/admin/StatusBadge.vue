<template>
  <span class="status" :class="published ? 'is-on' : 'is-off'">{{ published ? "Publié" : "Brouillon" }}</span>
</template>

<script setup>
defineProps({
  published: { type: Boolean, default: false },
});
</script>
