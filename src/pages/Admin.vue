<template>
  <AdminLayout>
    <template #nav="{ close }">
      <Sidebar
        :active="sectionId"
        @navigate="(id) => { close(); openSection(id); }"
        @logout="logout"
      />
    </template>

    <template v-if="isDashboard">
      <PageHeader title="Tableau de bord" description="Contenus publiés, brouillons et dernières modifications.">
        <button type="button" class="adm-btn adm-btn-primary" @click="goCreate('projects')">Ajouter un projet</button>
        <button type="button" class="adm-btn adm-btn-ghost" @click="goCreate('posters')">Ajouter une affiche</button>
      </PageHeader>
      <p v-if="listError" class="adm-error" role="alert">{{ listError }}</p>
      <Skeleton v-if="loading" :count="6" />
      <template v-else>
        <div class="adm-stats">
          <article v-for="stat in stats" :key="stat.id" class="adm-stat">
            <h2>{{ stat.label }}</h2>
            <p>{{ labelCount(stat.published, "publié", "publiés") }}</p>
            <p>{{ labelCount(stat.drafts, "brouillon", "brouillons") }}</p>
            <button type="button" class="adm-btn adm-btn-ghost" @click="openSection(stat.id)">Ouvrir</button>
          </article>
        </div>
        <section class="adm-recent">
          <h2>Derniers éléments modifiés</h2>
          <p v-if="!recent.length" class="adm-hint">Aucune modification pour le moment.</p>
          <ul v-else>
            <li v-for="item in recent" :key="`${item.sectionId}-${item.id}`">
              <button type="button" @click="openRecent(item)">{{ item.label }}</button>
              <span>{{ item.section }}</span>
              <StatusBadge :published="item.published" />
              <time :datetime="item.updatedAt">{{ item.updated }}</time>
            </li>
          </ul>
        </section>
      </template>
    </template>

    <template v-else-if="!current">
      <EmptyState title="Section inconnue" text="Cette adresse ne correspond à aucune section." action="Retour au tableau de bord" @action="openSection('tableau')" />
    </template>

    <template v-else>
      <PageHeader :title="current.label" :description="current.single ? 'Enregistrez les champs français et anglais.' : 'Recherchez, filtrez, puis modifiez les éléments.'" />
      <div v-if="sectionId === 'skills' || sectionId === 'skill_categories'" class="adm-switch" role="group" aria-label="Compétences">
        <button type="button" :aria-current="sectionId === 'skills' ? 'page' : undefined" @click="openSection('skills')">Compétences</button>
        <button type="button" :aria-current="sectionId === 'skill_categories' ? 'page' : undefined" @click="openSection('skill_categories')">Catégories</button>
      </div>
      <p v-if="listError" class="adm-error" role="alert">{{ listError }}</p>
      <DataList
        v-else-if="!current.single && !draft"
        :items="listItems"
        :query="query"
        :filter="statusFilter"
        :loading="loading"
        :filtered="isFiltered"
        @update:query="query = $event"
        @update:filter="statusFilter = $event"
        @create="startCreate"
        @edit="editById"
        @toggle="toggleById"
        @up="moveById($event, -1)"
        @down="moveById($event, 1)"
        @remove="askDeleteById"
      />
      <Skeleton v-else-if="loading && !draft" />
      <form v-if="draft" class="adm-form" @submit.prevent="submit">
        <div v-if="!current.single" class="adm-actions">
          <button type="button" class="adm-btn adm-btn-ghost" @click="closeForm">Retour à la liste</button>
        </div>
        <h2>{{ draft.id ? "Modifier" : "Créer" }}</h2>
        <div v-if="hasPairs" class="adm-tabs" role="tablist" aria-label="Langue des champs">
          <button type="button" role="tab" :aria-selected="langTab === 'fr'" @click="langTab = 'fr'">Français</button>
          <button type="button" role="tab" :aria-selected="langTab === 'en'" @click="langTab = 'en'">Anglais</button>
        </div>
        <FormField label="Slug" :count="textCount(draft.slug)">
          <input v-model="draft.slug" type="text" autocomplete="off" />
        </FormField>

        <template v-for="group in groups" :key="group.id">
          <div v-if="group.kind === 'pair'" class="adm-pair" :class="{ 'is-en': langTab === 'en' }">
            <FormField class="is-fr" :label="group.fr.label" :required="!!group.fr.required" :count="group.fr.type === 'textarea' ? null : textCount(draft[group.fr.key])">
              <textarea v-if="group.fr.type === 'textarea'" v-model="draft[group.fr.key]" rows="5" :required="group.fr.required"></textarea>
              <input v-else v-model="draft[group.fr.key]" type="text" :required="group.fr.required" />
            </FormField>
            <FormField class="is-en" :label="group.en.label" :hint="draft[group.en.key] ? '' : 'Anglais vide'" :warn="!draft[group.en.key]" :count="group.en.type === 'textarea' ? null : textCount(draft[group.en.key])">
              <textarea v-if="group.en.type === 'textarea'" v-model="draft[group.en.key]" rows="5"></textarea>
              <input v-else v-model="draft[group.en.key]" type="text" />
            </FormField>
          </div>

          <FormField v-else-if="group.field.type === 'textarea'" :label="group.field.label" :required="!!group.field.required" :hint="enHint(group.field)" :warn="isEmptyEn(group.field)">
            <textarea v-model="draft[group.field.key]" rows="5" :required="group.field.required"></textarea>
          </FormField>
          <FormField v-else-if="group.field.type === 'number'" :label="group.field.label">
            <input v-model.number="draft[group.field.key]" type="number" min="0" :max="group.field.key === 'stars' ? 5 : 100" />
          </FormField>
          <FormField v-else-if="group.field.type === 'checkbox'" :label="group.field.label" check :checked="!!draft[group.field.key]" @update:checked="draft[group.field.key] = $event" />
          <FormField v-else-if="group.field.type === 'tags'" :label="group.field.label" :count="textCount(tagsText)">
            <input v-model="tagsText" type="text" placeholder="Figma, Vue, CSS" />
          </FormField>
          <FormField v-else-if="group.field.type === 'category'" :label="group.field.label" required>
            <select v-model="draft.category_id" required>
              <option value="">Choisir</option>
              <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name_fr }}</option>
            </select>
          </FormField>
          <ImageUploader
            v-else-if="group.field.type === 'image'"
            :label="group.field.label"
            :preview="preview(draft[group.field.path])"
            :progress="progress"
            :error="uploadError"
            @select="onImage($event, group.field)"
            @reject="onReject"
          />
          <ImageUploader
            v-else-if="group.field.type === 'file'"
            :label="group.field.label"
            :accept="group.field.accept"
            :image="false"
            :file-label="draft[group.field.nameKey] || draft[group.field.path]"
            :progress="progress"
            :error="uploadError"
            @select="onFile($event, group.field)"
            @reject="onReject"
          />
          <FormField v-else :label="group.field.label" :required="!!group.field.required" :count="textCount(draft[group.field.key])" :hint="enHint(group.field)" :warn="isEmptyEn(group.field)">
            <input v-model="draft[group.field.key]" type="text" :required="group.field.required" />
          </FormField>
        </template>

        <fieldset v-if="current.video" class="adm-fieldset">
          <legend>Source</legend>
          <label class="adm-choice"><input v-model="draft.source" type="radio" value="url" /> URL (recommandé)</label>
          <label class="adm-choice"><input v-model="draft.source" type="radio" value="file" /> Fichier</label>
          <FormField v-if="draft.source === 'url'" label="URL YouTube ou Vimeo" required>
            <input v-model="draft.url" type="url" required />
          </FormField>
          <ImageUploader
            v-else
            label="Fichier MP4"
            accept="video/mp4"
            :image="false"
            :file-label="draft.file_path || ''"
            :progress="progress"
            :warning="videoWarning"
            :error="uploadError"
            @select="onVideo"
            @reject="onReject"
          />
          <ImageUploader
            label="Poster (obligatoire)"
            :preview="preview(draft.poster_path)"
            :progress="progress"
            :error="uploadError"
            @select="onPoster"
            @reject="onReject"
          />
          <FormField label="Placement">
            <select v-model="draft.placement">
              <option value="embed">Lecture au clic</option>
              <option value="hero">Fond de page</option>
            </select>
          </FormField>
          <FormField v-if="draft.placement === 'hero'" label="Page" required>
            <select v-model="draft.page" required>
              <option value="about">À propos</option>
              <option value="skills">Compétences</option>
              <option value="projects">Projets</option>
            </select>
          </FormField>
        </fieldset>

        <div v-if="current.gallery && draft.id">
          <h2>Galerie</h2>
          <ImageUploader label="Ajouter une image" :progress="progress" :error="uploadError" @select="addGalleryImage" @reject="onReject" />
          <ul class="adm-list">
            <li v-for="(image, index) in gallery" :key="image.id" class="adm-row">
              <img v-if="preview(image.image_path)" :src="preview(image.image_path)" alt="" class="adm-thumb" />
              <span v-else class="adm-thumb adm-thumb-empty" aria-hidden="true"></span>
              <p class="adm-row-title">Image {{ index + 1 }}</p>
              <div class="adm-actions">
                <button type="button" class="adm-btn adm-btn-ghost" :disabled="index === 0" @click="moveGallery(image, -1)">Monter</button>
                <button type="button" class="adm-btn adm-btn-ghost" :disabled="index === gallery.length - 1" @click="moveGallery(image, 1)">Descendre</button>
                <button type="button" class="adm-btn adm-btn-danger" @click="askDelete(image, 'gallery')">Supprimer</button>
              </div>
            </li>
          </ul>
        </div>

        <FormField label="Publié" check :checked="!!draft.is_published" @update:checked="draft.is_published = $event" />
        <div class="adm-savebar">
          <p v-if="formError" class="adm-error" role="alert">{{ formError }}</p>
          <p v-else-if="dirty" class="adm-hint">Modifications non enregistrées</p>
          <span v-else></span>
          <button type="submit" class="adm-btn adm-btn-primary" :disabled="saving">{{ saving ? "Enregistrement…" : "Enregistrer" }}</button>
        </div>
      </form>
    </template>

    <template #overlay>
      <Toast :message="toast.message" :tone="toast.tone" />
      <ConfirmDialog :open="!!pending" :message="confirmMessage" @confirm="confirmDelete" @cancel="pending = null" />
    </template>
  </AdminLayout>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { onBeforeRouteLeave, onBeforeRouteUpdate, useRoute, useRouter } from "vue-router";
import { blankRow, resources } from "../admin/resources";
import { deleteRow, listAll, removeStorageFiles, saveRow, swapPosition } from "../lib/adminApi";
import { storagePublicUrl } from "../lib/supabase";
import { uploadFile, uploadImagePair } from "../lib/mediaUpload";
import { useAuthStore } from "../stores/auth";
import AdminLayout from "../components/admin/AdminLayout.vue";
import Sidebar from "../components/admin/Sidebar.vue";
import PageHeader from "../components/admin/PageHeader.vue";
import DataList from "../components/admin/DataList.vue";
import FormField from "../components/admin/FormField.vue";
import ImageUploader from "../components/admin/ImageUploader.vue";
import ConfirmDialog from "../components/admin/ConfirmDialog.vue";
import Toast from "../components/admin/Toast.vue";
import EmptyState from "../components/admin/EmptyState.vue";
import StatusBadge from "../components/admin/StatusBadge.vue";
import Skeleton from "../components/admin/Skeleton.vue";

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const rows = ref([]);
const categories = ref([]);
const gallery = ref([]);
const draft = ref(null);
const tagsText = ref("");
const loading = ref(false);
const saving = ref(false);
const listError = ref("");
const formError = ref("");
const uploadError = ref("");
const videoWarning = ref("");
const pending = ref(null);
const pendingKind = ref("row");
const query = ref("");
const statusFilter = ref("all");
const langTab = ref("fr");
const progress = ref(0);
const baseline = ref("");
const stats = ref([]);
const recent = ref([]);
const toast = ref({ message: "", tone: "ok" });
let toastTimer = 0;
let progressTimer = 0;
let intent = null;

const sectionId = computed(() => route.params.section || "tableau");
const isDashboard = computed(() => sectionId.value === "tableau");
const current = computed(() => resources.find((item) => item.id === sectionId.value) || null);
const isFiltered = computed(() => Boolean(query.value.trim()) || statusFilter.value !== "all");
const reorderEnabled = computed(() => !isFiltered.value);
const groups = computed(() => groupFields(current.value?.fields || []));
const hasPairs = computed(() => groups.value.some((group) => group.kind === "pair"));
const visibleRows = computed(() => {
  const needle = query.value.trim().toLowerCase();
  return rows.value.filter((entry) => {
    if (statusFilter.value === "published" && !entry.is_published) return false;
    if (statusFilter.value === "draft" && entry.is_published) return false;
    if (!needle) return true;
    return labelOf(entry).toLowerCase().includes(needle);
  });
});
const listItems = computed(() => visibleRows.value.map((entry) => {
  const index = rows.value.findIndex((item) => item.id === entry.id);
  return {
    id: entry.id,
    title: labelOf(entry),
    published: !!entry.is_published,
    updated: formatDate(entry.updated_at),
    thumb: preview(entry.image_path || entry.photo_path || entry.poster_path || entry.avatar_path),
    canUp: reorderEnabled.value && index > 0,
    canDown: reorderEnabled.value && index >= 0 && index < rows.value.length - 1,
    showReorder: reorderEnabled.value,
  };
}));
const dirty = computed(() => Boolean(draft.value) && serialize() !== baseline.value);
const confirmMessage = computed(() => {
  if (!pending.value) return "";
  if (pendingKind.value === "gallery") return "Supprimer cette image ? Cette action retire aussi les fichiers associés.";
  return `Supprimer « ${labelOf(pending.value)} » ? Cette action retire aussi les fichiers associés.`;
});

function labelOf(entry) {
  return entry.full_name || entry.title_fr || entry.name_fr || entry.author_name || entry.platform || entry.slug || "Sans titre";
}

function preview(path) {
  return storagePublicUrl(path);
}

function textCount(value) {
  return String(value ?? "").length;
}

function formatDate(value) {
  if (!value) return "Non daté";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Non daté";
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function labelCount(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural}`;
}

function groupFields(fields) {
  const result = [];
  for (let index = 0; index < fields.length; index += 1) {
    const field = fields[index];
    const next = fields[index + 1];
    if (field.key?.endsWith("_fr") && next?.key === field.key.replace(/_fr$/, "_en")) {
      result.push({ id: field.key, kind: "pair", fr: field, en: next });
      index += 1;
    } else {
      result.push({ id: field.key || field.path || field.label, kind: "single", field });
    }
  }
  return result;
}

function isEmptyEn(field) {
  return Boolean(field.key?.endsWith("_en") && !draft.value?.[field.key]);
}

function enHint(field) {
  return isEmptyEn(field) ? "Anglais vide" : "";
}

function serialize() {
  return JSON.stringify({ draft: draft.value, tags: tagsText.value });
}

function capture() {
  baseline.value = serialize();
}

function confirmLeave() {
  if (!dirty.value) return true;
  return window.confirm("Des modifications ne sont pas enregistrées. Quitter sans enregistrer ?");
}

function notify(tone, message) {
  toast.value = { tone, message };
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.value = { message: "", tone: "ok" };
  }, 3200);
}

function sizeMessage(error) {
  const text = String(error?.message || "");
  if (/size|large|payload|limit|exceed/i.test(text)) return "Ce fichier dépasse 10 Mo, la limite du stockage.";
  return "";
}

function onReject(message) {
  uploadError.value = message;
  formError.value = message;
  notify("error", message);
}

function startProgress() {
  progress.value = 12;
  window.clearInterval(progressTimer);
  progressTimer = window.setInterval(() => {
    if (progress.value < 90) progress.value += 7;
  }, 200);
}

function stopProgress() {
  window.clearInterval(progressTimer);
  progress.value = 100;
  window.setTimeout(() => {
    if (progress.value === 100) progress.value = 0;
  }, 400);
}

function openSection(id) {
  router.push({ name: "admin", params: { section: id } });
}

function goCreate(id) {
  intent = { type: "create", section: id };
  router.push({ name: "admin", params: { section: id } });
}

function openRecent(item) {
  intent = { type: "edit", section: item.sectionId, id: item.id };
  router.push({ name: "admin", params: { section: item.sectionId } });
}

function findRow(id) {
  return rows.value.find((item) => item.id === id);
}

async function loadDashboard() {
  loading.value = true;
  listError.value = "";
  try {
    const settled = await Promise.allSettled(resources.map(async (resource) => ({
      resource,
      items: await listAll(resource.table),
    })));
    const loaded = settled.filter((item) => item.status === "fulfilled").map((item) => item.value);
    if (loaded.length !== settled.length) listError.value = "Certaines sections n'ont pas pu être chargées.";
    stats.value = loaded.map(({ resource, items }) => ({
      id: resource.id,
      label: resource.label,
      published: items.filter((item) => item.is_published).length,
      drafts: items.filter((item) => !item.is_published).length,
    }));
    recent.value = loaded
      .flatMap(({ resource, items }) => items.map((item) => ({
        id: item.id,
        label: labelOf(item),
        section: resource.label,
        sectionId: resource.id,
        published: !!item.is_published,
        updatedAt: item.updated_at || "",
        updated: formatDate(item.updated_at),
      })))
      .sort((left, right) => String(right.updatedAt).localeCompare(String(left.updatedAt)))
      .slice(0, 8);
  } catch {
    listError.value = "Impossible de charger le tableau de bord.";
  } finally {
    loading.value = false;
  }
}

async function reload({ silent = false } = {}) {
  if (!current.value) return;
  if (!silent) loading.value = true;
  listError.value = "";
  try {
    rows.value = await listAll(current.value.table);
    if (current.value.id === "skills") categories.value = await listAll("skill_categories");
    if (current.value.single && rows.value[0] && !draft.value) startEdit(rows.value[0]);
    if (current.value.single && !rows.value.length && !draft.value) startCreate();
  } catch {
    listError.value = "Impossible de charger cette liste.";
  } finally {
    loading.value = false;
  }
}

function startCreate() {
  if (!current.value) return;
  draft.value = blankRow(current.value);
  tagsText.value = "";
  gallery.value = [];
  formError.value = "";
  uploadError.value = "";
  videoWarning.value = "";
  langTab.value = "fr";
  capture();
}

function applyRow(row) {
  const next = { ...row };
  if (current.value?.fields.some((field) => field.type === "tags")) next.technologies = row.technologies || [];
  return next;
}

function startEdit(entry) {
  draft.value = applyRow(entry);
  tagsText.value = Array.isArray(entry.technologies) ? entry.technologies.join(", ") : "";
  formError.value = "";
  uploadError.value = "";
  videoWarning.value = "";
  langTab.value = "fr";
  capture();
  if (current.value?.gallery) loadGallery(entry.id);
}

function editById(id) {
  const entry = findRow(id);
  if (entry) startEdit(entry);
}

function closeForm() {
  if (!confirmLeave()) return;
  draft.value = null;
  capture();
}

async function loadGallery(projectId) {
  const all = await listAll("project_images");
  gallery.value = all.filter((image) => image.project_id === projectId);
}

async function onImage(file, field) {
  if (!file || !draft.value) return;
  saving.value = true;
  formError.value = "";
  uploadError.value = "";
  startProgress();
  try {
    const previous = [draft.value[field.path], field.sm ? draft.value[field.sm] : ""];
    const uploaded = await uploadImagePair(file);
    draft.value[field.path] = uploaded.image_path;
    if (field.width) draft.value[field.width] = uploaded.image_width;
    if (field.height) draft.value[field.height] = uploaded.image_height;
    if (field.sm) draft.value[field.sm] = uploaded.image_sm_path;
    if (field.smWidth) draft.value[field.smWidth] = uploaded.image_sm_width;
    await removeStorageFiles(previous);
    notify("ok", "Image envoyée.");
  } catch (error) {
    const message = sizeMessage(error) || "L'envoi de l'image a échoué.";
    formError.value = message;
    uploadError.value = message;
    notify("error", message);
  } finally {
    saving.value = false;
    stopProgress();
  }
}

async function onFile(file, field) {
  if (!file || !draft.value) return;
  saving.value = true;
  uploadError.value = "";
  startProgress();
  try {
    const previous = draft.value[field.path];
    draft.value[field.path] = await uploadFile(file, field.folder);
    if (field.nameKey) draft.value[field.nameKey] = file.name;
    await removeStorageFiles([previous]);
    notify("ok", "Fichier envoyé.");
  } catch (error) {
    const message = sizeMessage(error) || "L'envoi du fichier a échoué.";
    formError.value = message;
    uploadError.value = message;
    notify("error", message);
  } finally {
    saving.value = false;
    stopProgress();
  }
}

async function onVideo(file) {
  if (!file || !draft.value) return;
  videoWarning.value = file.size > 3 * 1024 * 1024
    ? "Ce fichier dépasse 3 Mo. Le mode URL (YouTube ou Vimeo) est recommandé."
    : "";
  if (file.size > 10 * 1024 * 1024) {
    onReject("Ce fichier dépasse 10 Mo, la limite du stockage.");
    return;
  }
  saving.value = true;
  uploadError.value = "";
  startProgress();
  try {
    const previous = draft.value.file_path;
    draft.value.file_path = await uploadFile(file, "videos");
    draft.value.url = null;
    await removeStorageFiles([previous]);
    notify("ok", "Vidéo envoyée.");
  } catch (error) {
    const message = sizeMessage(error) || "L'envoi de la vidéo a échoué.";
    formError.value = message;
    uploadError.value = message;
    notify("error", message);
  } finally {
    saving.value = false;
    stopProgress();
  }
}

async function onPoster(file) {
  if (!file || !draft.value) return;
  saving.value = true;
  uploadError.value = "";
  startProgress();
  try {
    const previous = draft.value.poster_path;
    const uploaded = await uploadImagePair(file);
    draft.value.poster_path = uploaded.image_path;
    draft.value.poster_width = uploaded.image_width;
    draft.value.poster_height = uploaded.image_height;
    await removeStorageFiles([previous, uploaded.image_sm_path]);
    notify("ok", "Poster envoyé.");
  } catch (error) {
    const message = sizeMessage(error) || "L'envoi du poster a échoué.";
    formError.value = message;
    uploadError.value = message;
    notify("error", message);
  } finally {
    saving.value = false;
    stopProgress();
  }
}

function fileKeys(entry) {
  return [entry.image_path, entry.image_sm_path, entry.photo_path, entry.avatar_path, entry.file_path, entry.poster_path, entry.pdf_path, entry.cv_path].filter(Boolean);
}

async function submit() {
  if (!draft.value || !current.value) return;
  formError.value = "";
  if (current.value.video) {
    if (!draft.value.poster_path) {
      formError.value = "Le poster est obligatoire.";
      notify("error", formError.value);
      return;
    }
    if (draft.value.source === "url") {
      draft.value.file_path = null;
      if (!draft.value.url) {
        formError.value = "Indiquez l'URL de la vidéo.";
        notify("error", formError.value);
        return;
      }
    } else {
      draft.value.url = null;
      if (!draft.value.file_path) {
        formError.value = "Choisissez un fichier vidéo.";
        notify("error", formError.value);
        return;
      }
    }
    if (draft.value.placement !== "hero") draft.value.page = null;
  }
  if (Array.isArray(draft.value.technologies) || current.value.fields.some((field) => field.type === "tags")) {
    draft.value.technologies = tagsText.value.split(",").map((item) => item.trim()).filter(Boolean);
  }
  saving.value = true;
  try {
    const savedRow = await saveRow(current.value.table, draft.value);
    draft.value = applyRow(savedRow);
    if (Array.isArray(savedRow.technologies)) tagsText.value = savedRow.technologies.join(", ");
    capture();
    notify("ok", "Enregistré.");
    await reload({ silent: true });
  } catch {
    formError.value = "L'enregistrement a échoué. Vérifiez les champs obligatoires.";
    notify("error", formError.value);
  } finally {
    saving.value = false;
  }
}

async function togglePublished(entry) {
  try {
    await saveRow(current.value.table, { ...entry, is_published: !entry.is_published });
    notify("ok", entry.is_published ? "Élément dépublié." : "Élément publié.");
    await reload({ silent: true });
  } catch {
    notify("error", "Le changement de publication a échoué.");
  }
}

function toggleById(id) {
  const entry = findRow(id);
  if (entry) togglePublished(entry);
}

async function move(entry, direction) {
  const index = rows.value.findIndex((item) => item.id === entry.id);
  const neighbor = rows.value[index + direction];
  if (!neighbor) return;
  try {
    await swapPosition(current.value.table, entry, neighbor);
    notify("ok", "Ordre mis à jour.");
    await reload({ silent: true });
  } catch {
    notify("error", "Le réordonnancement a échoué.");
  }
}

function moveById(id, direction) {
  const entry = findRow(id);
  if (entry) move(entry, direction);
}

function askDelete(entry, kind = "row") {
  pending.value = entry;
  pendingKind.value = kind;
}

function askDeleteById(id) {
  const entry = findRow(id);
  if (entry) askDelete(entry, "row");
}

let deleting = false;

async function confirmDelete() {
  if (!pending.value || !current.value || deleting) return;
  deleting = true;
  const target = pending.value;
  const kind = pendingKind.value;
  try {
    if (kind === "gallery") {
      await deleteRow("project_images", target.id);
      await removeStorageFiles(fileKeys(target));
      await loadGallery(draft.value.id);
    } else {
      let images = [];
      if (current.value.gallery) {
        const all = await listAll("project_images");
        images = all.filter((image) => image.project_id === target.id);
      }
      await deleteRow(current.value.table, target.id);
      await removeStorageFiles([...fileKeys(target), ...images.flatMap(fileKeys)]);
      if (draft.value?.id === target.id) draft.value = null;
      await reload({ silent: true });
    }
    pending.value = null;
    notify("ok", "Élément supprimé.");
  } catch {
    notify("error", "La suppression a échoué.");
  } finally {
    deleting = false;
  }
}

async function addGalleryImage(file) {
  if (!file || !draft.value?.id) return;
  saving.value = true;
  uploadError.value = "";
  startProgress();
  try {
    const uploaded = await uploadImagePair(file);
    await saveRow("project_images", {
      project_id: draft.value.id,
      position: gallery.value.length,
      is_published: true,
      alt_fr: draft.value.title_fr || "",
      alt_en: draft.value.title_en || "",
      ...uploaded,
    });
    await loadGallery(draft.value.id);
    notify("ok", "Image ajoutée à la galerie.");
  } catch (error) {
    const message = sizeMessage(error) || "L'ajout à la galerie a échoué.";
    formError.value = message;
    uploadError.value = message;
    notify("error", message);
  } finally {
    saving.value = false;
    stopProgress();
  }
}

async function moveGallery(image, direction) {
  const index = gallery.value.findIndex((item) => item.id === image.id);
  const neighbor = gallery.value[index + direction];
  if (!neighbor) return;
  try {
    await swapPosition("project_images", image, neighbor);
    await loadGallery(draft.value.id);
    notify("ok", "Ordre de la galerie mis à jour.");
  } catch {
    notify("error", "Le réordonnancement a échoué.");
  }
}

async function logout() {
  if (!confirmLeave()) return;
  draft.value = null;
  capture();
  await auth.signOut();
  router.push({ name: "login" });
}

function onBeforeUnload(event) {
  if (!dirty.value) return;
  event.preventDefault();
  event.returnValue = "";
}

onBeforeRouteLeave(() => {
  if (confirmLeave()) return true;
  intent = null;
  return false;
});

onBeforeRouteUpdate(() => {
  if (confirmLeave()) return true;
  intent = null;
  return false;
});

watch(sectionId, async (section) => {
  query.value = "";
  statusFilter.value = "all";
  draft.value = null;
  gallery.value = [];
  const nextIntent = intent;
  intent = null;
  if (isDashboard.value) {
    await loadDashboard();
    return;
  }
  if (!current.value) {
    loading.value = false;
    listError.value = "";
    return;
  }
  await reload();
  if (nextIntent?.section !== section) return;
  if (nextIntent.type === "create" && !current.value.single) startCreate();
  if (nextIntent.type === "edit") {
    const entry = rows.value.find((item) => item.id === nextIntent.id);
    if (entry) startEdit(entry);
  }
}, { immediate: true });

onMounted(() => window.addEventListener("beforeunload", onBeforeUnload));
onUnmounted(() => {
  window.removeEventListener("beforeunload", onBeforeUnload);
  window.clearTimeout(toastTimer);
  window.clearInterval(progressTimer);
});
</script>
