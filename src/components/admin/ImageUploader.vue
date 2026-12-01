<template>
  <div
    class="uploader"
    :class="{ 'is-over': over }"
    @dragover.prevent="over = true"
    @dragleave="over = false"
    @drop.prevent="onDrop"
  >
    <span>{{ label }}</span>
    <img v-if="src" :src="src" alt="" />
    <p v-if="warning">{{ warning }}</p>
    <p v-if="portrait">Image en portrait : privilégiez un format paysage pour un rendu optimal dans le hero.</p>
    <progress v-if="busy" :value="progress" max="100">{{ progress }} %</progress>
    <button type="button" class="admin-btn ghost" @click="input?.click()">Choisir un fichier</button>
    <input ref="input" type="file" :accept="accept" hidden @change="onChange" />
  </div>
</template>

<script setup>
import { ref } from "vue";

defineProps({
  label: { type: String, default: "Image" },
  src: { type: String, default: "" },
  accept: { type: String, default: "image/*" },
  busy: { type: Boolean, default: false },
  progress: { type: Number, default: 0 },
  warning: { type: String, default: "" },
  portrait: { type: Boolean, default: false },
});

const emit = defineEmits(["select", "reject"]);
const input = ref(null);
const over = ref(false);

function take(file) {
  if (!file) return;
  if (file.size > 25 * 1024 * 1024) {
    emit("reject", "Ce fichier est trop lourd (plus de 25 Mo).");
    return;
  }
  emit("select", file);
}

function onDrop(event) {
  over.value = false;
  take(event.dataTransfer?.files?.[0]);
}

function onChange(event) {
  take(event.target.files?.[0]);
  event.target.value = "";
}
</script>
