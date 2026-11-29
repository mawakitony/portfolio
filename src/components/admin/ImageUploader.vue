<template>
  <div class="adm-drop" :class="{ 'is-over': over }" @dragover.prevent="over = true" @dragleave.prevent="over = false" @drop.prevent="onDrop">
    <span class="adm-field-label">{{ label }}</span>
    <p class="adm-hint">Glisser-déposer un fichier, ou le choisir. Limite : {{ maxLabel }}.</p>
    <input ref="input" type="file" :accept="accept" :disabled="busy" @change="onChange" />
    <img v-if="shown && image" :src="shown" alt="" class="adm-preview" />
    <p v-else-if="shownLabel" class="adm-hint">{{ shownLabel }}</p>
    <div v-if="progress > 0" class="adm-progress" role="progressbar" :aria-valuenow="Math.round(progress)" aria-valuemin="0" aria-valuemax="100">
      <span :style="{ width: `${Math.min(100, progress)}%` }"></span>
    </div>
    <p v-if="warning" class="adm-hint warn" role="status">{{ warning }}</p>
    <p v-if="error" class="adm-error" role="alert">{{ error }}</p>
  </div>
</template>

<script setup>
import { computed, onUnmounted, ref } from "vue";
import "./admin.css";

const props = defineProps({
  label: { type: String, default: "Image" },
  accept: { type: String, default: "image/*" },
  preview: { type: String, default: "" },
  fileLabel: { type: String, default: "" },
  progress: { type: Number, default: 0 },
  error: { type: String, default: "" },
  warning: { type: String, default: "" },
  maxBytes: { type: Number, default: 10485760 },
  maxLabel: { type: String, default: "10 Mo" },
  image: { type: Boolean, default: true },
});

const emit = defineEmits(["select", "reject"]);
const over = ref(false);
const input = ref(null);
const localUrl = ref("");
const localName = ref("");
const busy = computed(() => props.progress > 0 && props.progress < 100);
const shown = computed(() => props.preview || localUrl.value);
const shownLabel = computed(() => localName.value || props.fileLabel);

function take(file) {
  if (!file || busy.value) return;
  if (file.size > props.maxBytes) {
    emit("reject", `Ce fichier dépasse ${props.maxLabel}, la limite du stockage.`);
    if (input.value) input.value.value = "";
    return;
  }
  if (localUrl.value) URL.revokeObjectURL(localUrl.value);
  localName.value = file.name;
  localUrl.value = props.image && file.type.startsWith("image/") ? URL.createObjectURL(file) : "";
  emit("select", file);
  if (input.value) input.value.value = "";
}

function onChange(event) {
  take(event.target.files?.[0]);
}

function onDrop(event) {
  over.value = false;
  take(event.dataTransfer?.files?.[0]);
}

onUnmounted(() => {
  if (localUrl.value) URL.revokeObjectURL(localUrl.value);
});
</script>
