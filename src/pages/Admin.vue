<template>
  <section class="admin">
    <header class="admin-bar">
      <h1>Administration</h1>
      <button type="button" class="admin-btn ghost" @click="logout">Déconnexion</button>
    </header>
    <nav class="admin-nav" aria-label="Types de contenu">
      <button
        v-for="item in resources"
        :key="item.id"
        type="button"
        :class="{ active: current.id === item.id }"
        @click="openSection(item.id)"
      >
        {{ item.label }}
      </button>
    </nav>

    <p v-if="loading" class="admin-status">Chargement…</p>
    <p v-else-if="listError" class="admin-status error" role="alert">{{ listError }}</p>

    <div v-else class="admin-layout">
      <div class="admin-list">
        <button v-if="!current.single" type="button" class="admin-btn" @click="startCreate">Nouveau</button>
        <article v-for="(entry, index) in rows" :key="entry.id" class="admin-card">
          <div>
            <strong>{{ labelOf(entry) }}</strong>
            <p>{{ entry.is_published ? "Publié" : "Brouillon" }}</p>
          </div>
          <div class="admin-actions">
            <button type="button" :disabled="index === 0" @click="move(entry, -1)" aria-label="Monter">↑</button>
            <button type="button" :disabled="index === rows.length - 1" @click="move(entry, 1)" aria-label="Descendre">↓</button>
            <button type="button" @click="togglePublished(entry)">{{ entry.is_published ? "Dépublier" : "Publier" }}</button>
            <button type="button" @click="startEdit(entry)">Modifier</button>
            <button v-if="!current.single" type="button" @click="askDelete(entry)">Supprimer</button>
          </div>
        </article>
        <p v-if="!rows.length" class="admin-status">Aucun élément.</p>
      </div>

      <form v-if="draft" class="admin-form" @submit.prevent="submit">
        <h2>{{ draft.id ? "Modifier" : "Créer" }}</h2>
        <label>
          Slug
          <input v-model="draft.slug" type="text" />
        </label>
        <div class="admin-pairs">
          <template v-for="field in current.fields" :key="field.key || field.path">
            <label v-if="field.type === 'textarea'" class="wide">
              {{ field.label }}
              <textarea v-model="draft[field.key]" :required="field.required" rows="4"></textarea>
            </label>
            <label v-else-if="field.type === 'number'">
              {{ field.label }}
              <input v-model.number="draft[field.key]" type="number" min="0" :step="field.step || '1'" :max="field.max ?? (field.key === 'stars' ? 5 : field.step ? undefined : 100)" :required="field.required" />
            </label>
            <label v-else-if="field.type === 'checkbox'" class="check">
              <input v-model="draft[field.key]" type="checkbox" />
              {{ field.label }}
            </label>
            <label v-else-if="field.type === 'tags'" class="wide">
              {{ field.label }}
              <input v-model="tagsText" type="text" placeholder="Figma, Vue, CSS" />
            </label>
            <label v-else-if="field.type === 'category'">
              {{ field.label }}
              <select v-model="draft.category_id" required>
                <option value="">Choisir</option>
                <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name_fr }}</option>
              </select>
            </label>
            <div v-else-if="field.type === 'image'" class="wide">
              <label>
                {{ field.label }}
                <input type="file" accept="image/*" @change="onImage($event, field)" />
              </label>
              <img v-if="preview(draft[field.path])" :src="preview(draft[field.path])" alt="" class="admin-preview" />
            </div>
            <div v-else-if="field.type === 'file'" class="wide">
              <label>
                {{ field.label }}
                <input type="file" :accept="field.accept" @change="onFile($event, field)" />
              </label>
              <p v-if="draft[field.path]">{{ draft[field.nameKey] || draft[field.path] }}</p>
            </div>
            <label v-else>
              {{ field.label }}
              <input v-model="draft[field.key]" type="text" :required="field.required" />
            </label>
          </template>
        </div>

        <fieldset v-if="current.video" class="wide">
          <legend>Source</legend>
          <label class="check"><input v-model="draft.source" type="radio" value="url" /> URL (recommandé)</label>
          <label class="check"><input v-model="draft.source" type="radio" value="file" /> Fichier</label>
          <label v-if="draft.source === 'url'">
            URL YouTube ou Vimeo
            <input v-model="draft.url" type="url" required />
          </label>
          <label v-else>
            Fichier MP4
            <input type="file" accept="video/mp4" @change="onVideo" />
          </label>
          <p v-if="videoWarning" class="admin-status error" role="status">{{ videoWarning }}</p>
          <label>
            Poster (obligatoire)
            <input type="file" accept="image/*" @change="onPoster" />
          </label>
          <img v-if="preview(draft.poster_path)" :src="preview(draft.poster_path)" alt="" class="admin-preview" />
          <label>
            Placement
            <select v-model="draft.placement">
              <option value="embed">Lecture au clic</option>
              <option value="hero">Fond de page</option>
            </select>
          </label>
          <label v-if="draft.placement === 'hero'">
            Page
            <select v-model="draft.page" required>
              <option value="about">À propos</option>
              <option value="skills">Compétences</option>
              <option value="projects">Projets</option>
            </select>
          </label>
        </fieldset>

        <div v-if="current.gallery && draft.id" class="wide">
          <h3>Galerie</h3>
          <label>
            Ajouter une image
            <input type="file" accept="image/*" @change="addGalleryImage" />
          </label>
          <article v-for="(image, index) in gallery" :key="image.id" class="admin-card">
            <img v-if="preview(image.image_path)" :src="preview(image.image_path)" alt="" class="admin-preview" />
            <div class="admin-actions">
              <button type="button" :disabled="index === 0" @click="moveGallery(image, -1)">↑</button>
              <button type="button" :disabled="index === gallery.length - 1" @click="moveGallery(image, 1)">↓</button>
              <button type="button" @click="removeGallery(image)">Supprimer</button>
            </div>
          </article>
        </div>

        <label class="check">
          <input v-model="draft.is_published" type="checkbox" />
          Publié
        </label>
        <p v-if="formError" class="admin-status error" role="alert">{{ formError }}</p>
        <p v-if="saved" class="admin-status ok" role="status">Enregistré.</p>
        <button type="submit" class="admin-btn" :disabled="saving">{{ saving ? "Enregistrement…" : "Enregistrer" }}</button>
      </form>
    </div>

    <dialog ref="dialog" class="admin-dialog">
      <p>Supprimer « {{ pendingLabel }} » ? Cette action retire aussi les fichiers associés.</p>
      <div class="admin-actions">
        <button type="button" class="admin-btn" @click="confirmDelete">Supprimer</button>
        <button type="button" class="admin-btn ghost" @click="dialog.close()">Annuler</button>
      </div>
    </dialog>
  </section>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { blankRow, resources } from "../admin/resources";
import { deleteRow, listAll, removeStorageFiles, saveRow, swapPosition } from "../lib/adminApi";
import { storagePublicUrl } from "../lib/supabase";
import { uploadFile, uploadImagePair } from "../lib/mediaUpload";
import { useAuthStore } from "../stores/auth";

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
const saved = ref(false);
const videoWarning = ref("");
const pending = ref(null);
const dialog = ref(null);

const current = computed(() => resources.find((item) => item.id === route.params.section) || resources[0]);
const pendingLabel = computed(() => (pending.value ? labelOf(pending.value) : ""));

function labelOf(entry) {
  return entry.full_name || entry.title_fr || entry.name_fr || entry.label_fr || entry.author_name || entry.platform || entry.slug || "Sans titre";
}

function preview(path) {
  return storagePublicUrl(path);
}

function openSection(id) {
  draft.value = null;
  router.push({ name: "admin", params: { section: id } });
}

async function reload() {
  loading.value = true;
  listError.value = "";
  try {
    rows.value = await listAll(current.value.table);
    if (current.value.id === "skills") categories.value = await listAll("skill_categories");
    if (current.value.single && rows.value[0] && !draft.value) startEdit(rows.value[0]);
    if (current.value.single && !rows.value.length) startCreate();
  } catch {
    listError.value = "Impossible de charger cette liste.";
  } finally {
    loading.value = false;
  }
}

function startCreate() {
  draft.value = blankRow(current.value);
  tagsText.value = "";
  gallery.value = [];
  formError.value = "";
  saved.value = false;
  videoWarning.value = "";
}

function startEdit(entry) {
  draft.value = { ...entry, technologies: entry.technologies || [] };
  tagsText.value = Array.isArray(entry.technologies) ? entry.technologies.join(", ") : "";
  formError.value = "";
  saved.value = false;
  videoWarning.value = "";
  if (current.value.gallery) loadGallery(entry.id);
}

async function loadGallery(projectId) {
  const all = await listAll("project_images");
  gallery.value = all.filter((image) => image.project_id === projectId);
}

async function onImage(event, field) {
  const file = event.target.files?.[0];
  if (!file || !draft.value) return;
  saving.value = true;
  formError.value = "";
  try {
    const previous = [draft.value[field.path], field.sm ? draft.value[field.sm] : ""];
    const uploaded = await uploadImagePair(file);
    draft.value[field.path] = uploaded.image_path;
    if (field.width) draft.value[field.width] = uploaded.image_width;
    if (field.height) draft.value[field.height] = uploaded.image_height;
    if (field.sm) draft.value[field.sm] = uploaded.image_sm_path;
    if (field.smWidth) draft.value[field.smWidth] = uploaded.image_sm_width;
    await removeStorageFiles(previous);
  } catch {
    formError.value = "L'envoi de l'image a échoué.";
  } finally {
    saving.value = false;
    event.target.value = "";
  }
}

async function onFile(event, field) {
  const file = event.target.files?.[0];
  if (!file || !draft.value) return;
  saving.value = true;
  try {
    const previous = draft.value[field.path];
    draft.value[field.path] = await uploadFile(file, field.folder);
    if (field.nameKey) draft.value[field.nameKey] = file.name;
    await removeStorageFiles([previous]);
  } catch {
    formError.value = "L'envoi du fichier a échoué.";
  } finally {
    saving.value = false;
    event.target.value = "";
  }
}

async function onVideo(event) {
  const file = event.target.files?.[0];
  if (!file || !draft.value) return;
  videoWarning.value = file.size > 3 * 1024 * 1024
    ? "Ce fichier dépasse 3 Mo. Le mode URL (YouTube ou Vimeo) est recommandé."
    : "";
  if (file.size > 10 * 1024 * 1024) {
    formError.value = "Le fichier dépasse 10 Mo.";
    event.target.value = "";
    return;
  }
  saving.value = true;
  try {
    const previous = draft.value.file_path;
    draft.value.file_path = await uploadFile(file, "videos");
    draft.value.url = null;
    await removeStorageFiles([previous]);
  } catch {
    formError.value = "L'envoi de la vidéo a échoué.";
  } finally {
    saving.value = false;
    event.target.value = "";
  }
}

async function onPoster(event) {
  const file = event.target.files?.[0];
  if (!file || !draft.value) return;
  saving.value = true;
  try {
    const previous = draft.value.poster_path;
    const uploaded = await uploadImagePair(file);
    draft.value.poster_path = uploaded.image_path;
    draft.value.poster_width = uploaded.image_width;
    draft.value.poster_height = uploaded.image_height;
    await removeStorageFiles([previous, uploaded.image_sm_path]);
  } catch {
    formError.value = "L'envoi du poster a échoué.";
  } finally {
    saving.value = false;
    event.target.value = "";
  }
}

function fileKeys(entry) {
  return [entry.image_path, entry.image_sm_path, entry.photo_path, entry.avatar_path, entry.file_path, entry.poster_path, entry.pdf_path, entry.cv_path].filter(Boolean);
}

async function submit() {
  if (!draft.value) return;
  formError.value = "";
  saved.value = false;
  if (current.value.video) {
    if (!draft.value.poster_path) {
      formError.value = "Le poster est obligatoire.";
      return;
    }
    if (draft.value.source === "url") {
      draft.value.file_path = null;
      if (!draft.value.url) {
        formError.value = "Indiquez l'URL de la vidéo.";
        return;
      }
    } else {
      draft.value.url = null;
      if (!draft.value.file_path) {
        formError.value = "Choisissez un fichier vidéo.";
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
    draft.value = { ...savedRow };
    saved.value = true;
    await reload();
  } catch {
    formError.value = "L'enregistrement a échoué. Vérifiez les champs obligatoires.";
  } finally {
    saving.value = false;
  }
}

async function togglePublished(entry) {
  await saveRow(current.value.table, { ...entry, is_published: !entry.is_published });
  await reload();
}

async function move(entry, direction) {
  const index = rows.value.findIndex((item) => item.id === entry.id);
  const neighbor = rows.value[index + direction];
  if (!neighbor) return;
  await swapPosition(current.value.table, entry, neighbor);
  await reload();
}

function askDelete(entry) {
  pending.value = entry;
  dialog.value?.showModal();
}

async function confirmDelete() {
  if (!pending.value) return;
  const images = current.value.gallery ? gallery.value : [];
  await deleteRow(current.value.table, pending.value.id);
  await removeStorageFiles([...fileKeys(pending.value), ...images.flatMap(fileKeys)]);
  dialog.value?.close();
  pending.value = null;
  draft.value = null;
  await reload();
}

async function addGalleryImage(event) {
  const file = event.target.files?.[0];
  if (!file || !draft.value?.id) return;
  saving.value = true;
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
  } catch {
    formError.value = "L'ajout à la galerie a échoué.";
  } finally {
    saving.value = false;
    event.target.value = "";
  }
}

async function moveGallery(image, direction) {
  const index = gallery.value.findIndex((item) => item.id === image.id);
  const neighbor = gallery.value[index + direction];
  if (!neighbor) return;
  await swapPosition("project_images", image, neighbor);
  await loadGallery(draft.value.id);
}

async function removeGallery(image) {
  await deleteRow("project_images", image.id);
  await removeStorageFiles(fileKeys(image));
  await loadGallery(draft.value.id);
}

async function logout() {
  await auth.signOut();
  router.push({ name: "login" });
}

watch(() => route.params.section, () => {
  draft.value = null;
  reload();
});

onMounted(reload);
</script>

<style scoped>
.admin {
  display: grid;
  gap: 20px;
  color: #e2e8f0;
}
.admin-bar,
.admin-card,
.admin-actions,
.admin-nav {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
}
.admin-bar {
  justify-content: space-between;
}
.admin-bar h1,
.admin-form h2,
.admin-form h3 {
  margin: 0;
}
.admin-nav button,
.admin-actions button,
.admin-btn {
  min-height: 44px;
  min-width: 44px;
  border-radius: 10px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  background: #1e293b;
  color: #e2e8f0;
  padding: 8px 12px;
}
.admin-nav button.active,
.admin-btn {
  background: #2563eb;
  border-color: #2563eb;
}
.admin-btn.ghost {
  background: transparent;
}
.admin-layout {
  display: grid;
  gap: 20px;
}
.admin-form,
.admin-card,
.admin-dialog {
  display: grid;
  gap: 12px;
  padding: 16px;
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.92);
  border: 1px solid rgba(148, 163, 184, 0.2);
}
.admin-pairs {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}
.admin-form label,
.admin-pairs label {
  display: grid;
  gap: 6px;
  font-size: 14px;
}
.admin-form input,
.admin-form textarea,
.admin-form select {
  width: 100%;
  min-height: 44px;
  border-radius: 10px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  background: #0f172a;
  color: #e2e8f0;
  padding: 8px 10px;
}
.admin-form textarea {
  min-height: 96px;
}
.check {
  display: flex !important;
  align-items: center;
  gap: 8px;
}
.wide {
  grid-column: 1 / -1;
}
.admin-preview {
  width: 120px;
  height: auto;
  border-radius: 8px;
}
.admin-status.error {
  color: #fecaca;
}
.admin-status.ok {
  color: #bbf7d0;
}
.admin-dialog {
  color: #e2e8f0;
  max-width: 420px;
}
.admin-dialog::backdrop {
  background: rgba(2, 6, 23, 0.72);
}
@media (max-width: 720px) {
  .admin-actions,
  .admin-card {
    align-items: stretch;
  }
  .admin-card {
    flex-direction: column;
  }
}
</style>
