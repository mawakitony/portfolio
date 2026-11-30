<template>
  <FormField v-if="field.type === 'textarea'" :label="field.label">
    <textarea ref="area" :value="draft[field.key]" rows="2" :required="field.required" @input="onText"></textarea>
  </FormField>
  <FormField v-else-if="field.type === 'number'" :label="field.label">
    <input
      :value="draft[field.key]"
      type="number"
      min="0"
      :step="field.step || '1'"
      :max="field.max ?? (field.key === 'stars' ? 5 : field.step ? undefined : 100)"
      :required="field.required"
      @input="draft[field.key] = $event.target.value === '' ? '' : Number($event.target.value)"
    />
  </FormField>
  <label v-else-if="field.type === 'checkbox'" class="check">
    <input v-model="draft[field.key]" type="checkbox" />
    {{ field.label }}
  </label>
  <FormField v-else-if="field.type === 'tags'" :label="field.label" hint="Séparez les valeurs par des virgules">
    <input :value="tagsText" type="text" placeholder="Figma, Vue, CSS" @input="$emit('update:tagsText', $event.target.value)" />
  </FormField>
  <FormField v-else-if="field.type === 'category'" :label="field.label">
    <select v-model="draft.category_id" required>
      <option value="">Choisir</option>
      <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name_fr }}</option>
    </select>
  </FormField>
  <FormField v-else :label="field.label">
    <input v-model="draft[field.key]" type="text" :required="field.required" />
  </FormField>
</template>

<script setup>
import { onMounted, ref, watch } from "vue";
import FormField from "./FormField.vue";

const props = defineProps({
  field: { type: Object, required: true },
  draft: { type: Object, required: true },
  tagsText: { type: String, default: "" },
  categories: { type: Array, default: () => [] },
});

defineEmits(["update:tagsText"]);

const area = ref(null);

function fit() {
  const el = area.value;
  if (!el) return;
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight}px`;
}

onMounted(fit);
watch(() => props.draft[props.field.key], fit);

function onText(event) {
  props.draft[props.field.key] = event.target.value;
  const el = event.target;
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight}px`;
}
</script>
