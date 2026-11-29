<template>
  <label class="adm-field" :class="{ check, wide }">
    <input v-if="check" class="adm-check" type="checkbox" :checked="checked" @change="emit('update:checked', $event.target.checked)" />
    <span class="adm-field-label">
      {{ label }}
      <span v-if="required" class="adm-req" aria-hidden="true">*</span>
    </span>
    <slot v-if="!check" />
    <span v-if="hint" class="adm-hint" :class="{ warn: warn }">{{ hint }}</span>
    <span v-if="count !== null" class="adm-count">{{ count }} caractères</span>
  </label>
</template>

<script setup>
import "./admin.css";

defineProps({
  label: { type: String, required: true },
  required: { type: Boolean, default: false },
  hint: { type: String, default: "" },
  warn: { type: Boolean, default: false },
  count: { type: Number, default: null },
  check: { type: Boolean, default: false },
  checked: { type: Boolean, default: false },
  wide: { type: Boolean, default: false },
});

const emit = defineEmits(["update:checked"]);
</script>
