<template>
  <div>
    <div class="adm-toolbar">
      <label>
        <span class="adm-sr">Rechercher par titre</span>
        <input :value="query" type="search" placeholder="Rechercher par titre" @input="emit('update:query', $event.target.value)" />
      </label>
      <label>
        <span class="adm-sr">Filtrer par statut</span>
        <select :value="filter" @change="emit('update:filter', $event.target.value)">
          <option value="all">Tous</option>
          <option value="published">Publié</option>
          <option value="draft">Brouillon</option>
        </select>
      </label>
      <button v-if="!single" type="button" class="adm-btn adm-btn-primary" @click="emit('create')">Ajouter</button>
    </div>
    <Skeleton v-if="loading" />
    <EmptyState
      v-else-if="!items.length"
      :title="filtered ? 'Aucun résultat' : 'Aucun élément'"
      :text="filtered ? 'Modifiez la recherche ou le filtre.' : 'Ajoutez le premier élément de cette section.'"
      :action="filtered || single ? '' : 'Ajouter'"
      @action="emit('create')"
    />
    <ul v-else class="adm-list">
      <li v-for="item in items" :key="item.id" class="adm-row">
        <img v-if="item.thumb" :src="item.thumb" alt="" class="adm-thumb" />
        <span v-else class="adm-thumb adm-thumb-empty" aria-hidden="true"></span>
        <div>
          <p class="adm-row-title">{{ item.title }}</p>
          <div class="adm-row-meta">
            <StatusBadge :published="item.published" />
            <span>{{ item.updated }}</span>
          </div>
        </div>
        <div class="adm-actions">
          <button type="button" class="adm-btn adm-btn-ghost" @click="emit('edit', item.id)">Modifier</button>
          <button v-if="item.showReorder" type="button" class="adm-btn adm-btn-ghost" :disabled="!item.canUp" @click="emit('up', item.id)">Monter</button>
          <button v-if="item.showReorder" type="button" class="adm-btn adm-btn-ghost" :disabled="!item.canDown" @click="emit('down', item.id)">Descendre</button>
          <button type="button" class="adm-btn adm-btn-ghost" @click="emit('toggle', item.id)">{{ item.published ? "Dépublier" : "Publier" }}</button>
          <button v-if="!single" type="button" class="adm-btn adm-btn-danger" @click="emit('remove', item.id)">Supprimer</button>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup>
import "./admin.css";
import EmptyState from "./EmptyState.vue";
import Skeleton from "./Skeleton.vue";
import StatusBadge from "./StatusBadge.vue";

defineProps({
  items: { type: Array, default: () => [] },
  query: { type: String, default: "" },
  filter: { type: String, default: "all" },
  loading: { type: Boolean, default: false },
  filtered: { type: Boolean, default: false },
  single: { type: Boolean, default: false },
});

const emit = defineEmits(["update:query", "update:filter", "create", "edit", "toggle", "up", "down", "remove"]);
</script>
