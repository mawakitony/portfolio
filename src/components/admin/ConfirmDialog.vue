<template>
  <dialog ref="dialog" class="adm-dialog" @close="onClose">
    <p>{{ message }}</p>
    <div class="adm-actions">
      <button type="button" class="adm-btn adm-btn-danger" @click="emit('confirm')">{{ confirmLabel }}</button>
      <button type="button" class="adm-btn adm-btn-ghost" autofocus @click="emit('cancel')">Annuler</button>
    </div>
  </dialog>
</template>

<script setup>
import { ref, watch } from "vue";
import "./admin.css";

const props = defineProps({
  open: { type: Boolean, default: false },
  message: { type: String, default: "" },
  confirmLabel: { type: String, default: "Supprimer" },
});

const emit = defineEmits(["confirm", "cancel"]);
const dialog = ref(null);

watch(
  () => props.open,
  (value) => {
    const node = dialog.value;
    if (!node) return;
    if (value && !node.open) node.showModal();
    if (!value && node.open) node.close();
  }
);

function onClose() {
  if (props.open) emit("cancel");
}
</script>
