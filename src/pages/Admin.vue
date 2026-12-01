<template>
  <AdminLayout v-model:open="menuOpen" :current="sectionId" @navigate="openSection" @logout="logout">
    <template v-if="sectionId === 'dashboard'">
      <PageHeader title="Tableau de bord" />
      <p v-if="listError" class="field-error" role="alert">{{ listError }}</p>
      <Skeleton v-if="dashLoading" />
      <div v-else>
        <p v-if="missingEnglish" class="warn" role="status">
          {{ missingEnglish }} champ{{ missingEnglish > 1 ? "s" : "" }} anglais vide{{ missingEnglish > 1 ? "s" : "" }}.
        </p>
        <div class="dash-grid">
          <article v-for="item in counts" :key="item.id" class="dash-card">
            <span>{{ item.label }}</span>
            <strong>{{ item.published }}</strong>
            <span>{{ item.drafts }} brouillon{{ item.drafts > 1 ? "s" : "" }}</span>
          </article>
        </div>
        <FormSection title="Dernières modifications">
          <div class="recent">
            <button v-for="item in recent" :key="`${item.section}-${item.id}`" type="button" @click="openRecent(item)">
              {{ item.title }} — {{ item.label }}
            </button>
            <p v-if="!recent.length">Aucune modification pour le moment.</p>
          </div>
        </FormSection>
        <FormSection title="Ajouts fréquents">
          <div class="shortcut-row">
            <button v-for="item in shortcuts" :key="item.id" type="button" @click="openSection(item.id, true)">
              {{ item.add }}
            </button>
          </div>
        </FormSection>
      </div>
    </template>

    <template v-else-if="current">
      <PageHeader :title="current.label" :action="showForm || current.single ? '' : addLabel" @action="startCreate" />
      <p v-if="listError" class="field-error" role="alert">{{ listError }}</p>
      <Skeleton v-else-if="loading" />
      <form v-else-if="showForm && draft" class="admin-form" @submit.prevent="submit">
        <FormSection title="Contenu">
          <FormField label="Slug">
            <input v-model="draft.slug" type="text" />
          </FormField>
          <template v-for="group in contentGroups" :key="group.key">
            <LangPair v-if="group.en">
              <template #fr>
                <FieldControl :field="group.fr" :draft="draft" :tags-text="tagsText" :categories="categories" @update:tags-text="tagsText = $event" />
              </template>
              <template #en>
                <FieldControl :field="group.en" :draft="draft" :tags-text="tagsText" :categories="categories" />
                <p v-if="missingPair(group)" class="en-gap">Champ anglais vide</p>
              </template>
            </LangPair>
            <FieldControl
              v-else
              :field="group.fr"
              :draft="draft"
              :tags-text="tagsText"
              :categories="categories"
              @update:tags-text="tagsText = $event"
            />
          </template>
        </FormSection>

        <FormSection v-if="mediaFields.length || current.video || current.gallery" title="Médias">
          <ImageUploader
            v-for="field in mediaFields.filter((item) => item.type === 'image')"
            :key="field.path"
            :label="field.label"
            :src="preview(draft[field.path])"
            :busy="uploadKey === field.path"
            :progress="uploadProgress"
            :warning="uploadNote"
            :portrait="portraitPath === field.path"
            @select="onImageFile(field, $event)"
            @reject="formError = $event"
          />
          <FormField v-for="field in mediaFields.filter((item) => item.type === 'file')" :key="field.path" :label="field.label">
            <input type="file" :accept="field.accept" @change="onFile($event, field)" />
            <small v-if="draft[field.path]" class="field-meta">{{ draft[field.nameKey] || draft[field.path] }}</small>
          </FormField>

          <template v-if="current.video">
            <label class="check"><input v-model="draft.source" type="radio" value="url" /> URL (recommandé)</label>
            <label class="check"><input v-model="draft.source" type="radio" value="file" /> Fichier</label>
            <FormField v-if="draft.source === 'url'" label="URL YouTube ou Vimeo">
              <input v-model="draft.url" type="url" required />
            </FormField>
            <FormField v-else label="Fichier MP4">
              <input type="file" accept="video/mp4" @change="onVideo" />
            </FormField>
            <p v-if="videoWarning" class="warn" role="status">{{ videoWarning }}</p>
            <ImageUploader
              label="Poster (obligatoire)"
              :src="preview(draft.poster_path)"
              :busy="uploadKey === 'poster'"
              :progress="uploadProgress"
              @select="onPosterFile"
              @reject="formError = $event"
            />
            <FormField label="Placement">
              <select v-model="draft.placement">
                <option value="embed">Lecture au clic</option>
                <option value="hero">Fond de page</option>
              </select>
            </FormField>
            <FormField v-if="draft.placement === 'hero'" label="Page">
              <select v-model="draft.page" required>
                <option value="about">À propos</option>
                <option value="skills">Compétences</option>
                <option value="projects">Projets</option>
              </select>
            </FormField>
          </template>

          <template v-if="current.gallery && draft.id">
            <ImageUploader label="Ajouter une image à la galerie" :busy="uploadKey === 'gallery'" :progress="uploadProgress" @select="addGalleryFile" @reject="formError = $event" />
            <article v-for="(image, index) in gallery" :key="image.id" class="item-row">
              <img v-if="preview(image.image_path)" :src="preview(image.image_path)" alt="" />
              <span v-else class="item-fallback"></span>
              <div class="item-actions">
                <button type="button" class="admin-btn ghost" :disabled="index === 0" @click="moveGallery(image, -1)">Monter</button>
                <button type="button" class="admin-btn ghost" :disabled="index === gallery.length - 1" @click="moveGallery(image, 1)">Descendre</button>
                <button type="button" class="admin-btn danger" @click="askDelete(image, 'gallery')">Supprimer</button>
              </div>
            </article>
          </template>
        </FormSection>

        <FormSection v-if="!current.single" title="Publication">
          <label class="check">
            <input v-model="draft.is_published" type="checkbox" />
            Publié
          </label>
        </FormSection>

        <p v-if="formError" class="field-error" role="alert">{{ formError }}</p>
        <SaveBar :saving="saving" @cancel="cancelEdit" />
      </form>
      <EmptyState v-else-if="!rows.length" title="Aucun élément pour le moment." :action="addLabel" @action="startCreate" />
      <ItemList
        v-else
        :items="listItems"
        :query="query"
        :status="status"
        :inbox="Boolean(current?.inbox)"
        @update:query="query = $event"
        @update:status="status = $event"
        @edit="startEditById"
        @move="moveById"
        @toggle="toggleById"
        @remove="askDeleteById"
      />
    </template>

    <ConfirmDialog :open="deleteOpen" :name="deleteName" @confirm="confirmDelete" @cancel="closeDelete" />
  </AdminLayout>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { onBeforeRouteLeave, useRoute, useRouter } from "vue-router";
import { blankRow, resources } from "../admin/resources";
import { deleteRow, listAll, removeStorageFiles, saveRow, swapPosition } from "../lib/adminApi";
import { storagePublicUrl } from "../lib/supabase";
import { uploadFile, uploadImagePair } from "../lib/mediaUpload";
import { useAuthStore } from "../stores/auth";
import AdminLayout from "../components/admin/AdminLayout.vue";
import PageHeader from "../components/admin/PageHeader.vue";
import FormSection from "../components/admin/FormSection.vue";
import FormField from "../components/admin/FormField.vue";
import FieldControl from "../components/admin/FieldControl.vue";
import LangPair from "../components/admin/LangPair.vue";
import ImageUploader from "../components/admin/ImageUploader.vue";
import ItemList from "../components/admin/ItemList.vue";
import EmptyState from "../components/admin/EmptyState.vue";
import Skeleton from "../components/admin/Skeleton.vue";
import SaveBar from "../components/admin/SaveBar.vue";
import ConfirmDialog from "../components/admin/ConfirmDialog.vue";
import { pushToast } from "../components/admin/toastState";

const ADD = {
  projects: "Ajouter un projet",
  posters: "Ajouter une affiche",
  videos: "Ajouter une vidéo",
  services: "Ajouter un service",
  stats: "Ajouter un chiffre",
  testimonials: "Ajouter un témoignage",
  contact_messages: "Ajouter un message",
  skill_categories: "Ajouter une catégorie",
  skills: "Ajouter une compétence",
  certificates: "Ajouter un certificat",
  social_links: "Ajouter un réseau",
};

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const rows = ref([]);
const categories = ref([]);
const gallery = ref([]);
const draft = ref(null);
const tagsText = ref("");
const baseline = ref("");
const loading = ref(false);
const saving = ref(false);
const editing = ref(false);
const listError = ref("");
const formError = ref("");
const videoWarning = ref("");
const uploadNote = ref("");
const uploadKey = ref("");
const uploadProgress = ref(0);
const portraitPath = ref("");
const menuOpen = ref(false);
const query = ref("");
const status = ref("all");
const deleteOpen = ref(false);
const deleteName = ref("cet élément");
const deleteTarget = ref(null);
const deleteOrigin = ref(null);
const dashLoading = ref(false);
const counts = ref([]);
const recent = ref([]);
const missingEnglish = ref(0);

const sectionId = computed(() => route.params.section || "dashboard");
const current = computed(() => resources.find((item) => item.id === sectionId.value) || null);
const addLabel = computed(() => ADD[current.value?.id] || "Ajouter");
const showForm = computed(() => Boolean(current.value?.single || editing.value));
const shortcuts = [
  { id: "projects", add: ADD.projects },
  { id: "posters", add: ADD.posters },
  { id: "videos", add: ADD.videos },
  { id: "testimonials", add: ADD.testimonials },
];

const contentGroups = computed(() => groupFields((current.value?.fields || []).filter((field) => field.type !== "image" && field.type !== "file")));
const mediaFields = computed(() => (current.value?.fields || []).filter((field) => field.type === "image" || field.type === "file"));
const dirty = computed(() => Boolean(draft.value) && JSON.stringify({ row: draft.value, tags: tagsText.value }) !== baseline.value);
const listItems = computed(() => rows.value.filter((row) => {
  const title = labelOf(row).toLowerCase();
  if (query.value.trim() && !title.includes(query.value.trim().toLowerCase())) return false;
  if (status.value === "published" && !row.is_published) return false;
  if (status.value === "draft" && row.is_published) return false;
  return true;
}).map((row) => ({
  id: row.id,
  title: current.value?.inbox && row.subject
    ? `${labelOf(row)} — ${row.subject}`
    : labelOf(row),
  published: row.is_published !== false,
  when: current.value?.inbox && row.email
    ? `${row.email} · ${relative(row.created_at || row.updated_at)}`
    : relative(row.updated_at || row.created_at),
  thumb: preview(row.image_sm_path || row.image_path || row.photo_path || row.poster_path || row.avatar_path),
})));

function groupFields(fields) {
  const groups = [];
  for (let index = 0; index < fields.length; index += 1) {
    const field = fields[index];
    const next = fields[index + 1];
    const base = field.key?.endsWith("_fr") ? field.key.slice(0, -3) : "";
    if (base && next?.key === `${base}_en`) {
      groups.push({ key: base, fr: field, en: next });
      index += 1;
    } else {
      groups.push({ key: field.key || field.path || String(index), fr: field, en: null });
    }
  }
  return groups;
}

function labelOf(entry) {
  const value = [
    entry?.title_fr,
    entry?.name_fr,
    entry?.label_fr,
    entry?.full_name,
    entry?.author_name,
    entry?.name,
    entry?.subject,
    entry?.platform,
  ]
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .find(Boolean);
  return value || "cet élément";
}

function preview(path) {
  return storagePublicUrl(path);
}

function relative(value) {
  if (!value) return "Date inconnue";
  const then = new Date(value).getTime();
  if (Number.isNaN(then)) return "Date inconnue";
  const delta = Date.now() - then;
  const minute = 60000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (delta < minute) return "à l'instant";
  if (delta < hour) return `il y a ${Math.floor(delta / minute)} min`;
  if (delta < day) return `il y a ${Math.floor(delta / hour)} h`;
  if (delta < 7 * day) return `il y a ${Math.floor(delta / day)} j`;
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
}

function remember() {
  baseline.value = JSON.stringify({ row: draft.value, tags: tagsText.value });
}

function missingPair(group) {
  const fr = String(draft.value?.[group.fr.key] || "").trim();
  const en = String(draft.value?.[group.en.key] || "").trim();
  return Boolean(fr) && !en;
}

function emptyEnglish(resource, row) {
  return resource.fields.filter((field) => field.key?.endsWith("_en") && !String(row[field.key] || "").trim() && String(row[field.key.replace(/_en$/, "_fr")] || "").trim()).length;
}

function openSection(id, creating = false) {
  if (id === "dashboard") {
    router.push({ name: "admin" });
    return;
  }
  router.push({
    name: "admin",
    params: { section: id },
    query: creating === true ? { nouveau: "1" } : {},
  });
}

function openRecent(item) {
  createOnOpen.value = false;
  router.push({ name: "admin", params: { section: item.section } });
}

async function reload() {
  if (!current.value) return;
  loading.value = true;
  listError.value = "";
  try {
    rows.value = await listAll(current.value.table);
    if (current.value.id === "skills") categories.value = await listAll("skill_categories");
    if (current.value.single && rows.value[0]) startEdit(rows.value[0]);
    else if (current.value.single) startCreate();
  } catch {
    listError.value = "Impossible de charger cette liste.";
  } finally {
    loading.value = false;
  }
}

async function loadDashboard() {
  dashLoading.value = true;
  try {
    const packs = await Promise.all(resources.map(async (resource) => ({ resource, data: await listAll(resource.table) })));
    counts.value = packs.map(({ resource, data }) => ({
      id: resource.id,
      label: resource.label,
      published: data.filter((row) => row.is_published !== false).length,
      drafts: data.filter((row) => row.is_published === false).length,
    }));
    recent.value = packs
      .flatMap(({ resource, data }) => data.map((row) => ({
        id: row.id,
        section: resource.id,
        label: resource.label,
        title: labelOf(row),
        updated: row.updated_at || row.created_at || "",
      })))
      .sort((a, b) => String(b.updated).localeCompare(String(a.updated)))
      .slice(0, 5);
    missingEnglish.value = packs.reduce((sum, pack) => sum + pack.data.reduce((inner, row) => inner + emptyEnglish(pack.resource, row), 0), 0);
  } catch {
    listError.value = "Impossible de charger le tableau de bord.";
  } finally {
    dashLoading.value = false;
  }
}

function startCreate() {
  draft.value = blankRow(current.value);
  tagsText.value = "";
  gallery.value = [];
  formError.value = "";
  videoWarning.value = "";
  uploadNote.value = "";
  portraitPath.value = "";
  editing.value = true;
  remember();
}

function startEdit(entry) {
  draft.value = { ...entry, technologies: entry.technologies || [] };
  tagsText.value = Array.isArray(entry.technologies) ? entry.technologies.join(", ") : "";
  formError.value = "";
  videoWarning.value = "";
  uploadNote.value = "";
  portraitPath.value = "";
  editing.value = true;
  remember();
  if (current.value.gallery) loadGallery(entry.id);
}

function startEditById(id) {
  const entry = rows.value.find((item) => item.id === id);
  if (entry) startEdit(entry);
}

async function loadGallery(projectId) {
  const all = await listAll("project_images");
  gallery.value = all.filter((image) => image.project_id === projectId);
}

async function readSize(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return { width: image.naturalWidth, height: image.naturalHeight };
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function onImageFile(field, file) {
  if (!draft.value) return;
  uploadKey.value = field.path;
  uploadProgress.value = 25;
  uploadNote.value = file.size > 8 * 1024 * 1024 ? "Ce fichier est lourd. Il sera compressé, mais l'envoi peut prendre du temps." : "";
  portraitPath.value = "";
  if (current.value?.id === "projects" && field.path === "image_path") {
    const size = await readSize(file);
    if (size.height > size.width) portraitPath.value = field.path;
  }
  saving.value = true;
  formError.value = "";
  try {
    const previous = [draft.value[field.path], field.sm ? draft.value[field.sm] : ""];
    uploadProgress.value = 60;
    const uploaded = await uploadImagePair(file);
    draft.value[field.path] = uploaded.image_path;
    if (field.width) draft.value[field.width] = uploaded.image_width;
    if (field.height) draft.value[field.height] = uploaded.image_height;
    if (field.sm) draft.value[field.sm] = uploaded.image_sm_path;
    if (field.smWidth) draft.value[field.smWidth] = uploaded.image_sm_width;
    uploadProgress.value = 100;
    await removeStorageFiles(previous);
    pushToast("Image envoyée.");
  } catch {
    formError.value = "L'envoi de l'image a échoué.";
  } finally {
    saving.value = false;
    uploadKey.value = "";
  }
}

async function onFile(event, field) {
  const file = event.target.files?.[0];
  if (!file || !draft.value) return;
  if (file.size > 25 * 1024 * 1024) {
    formError.value = "Ce fichier est trop lourd (plus de 25 Mo).";
    event.target.value = "";
    return;
  }
  saving.value = true;
  try {
    const previous = draft.value[field.path];
    draft.value[field.path] = await uploadFile(file, field.folder);
    if (field.nameKey) draft.value[field.nameKey] = file.name;
    await removeStorageFiles([previous]);
    pushToast("Fichier envoyé.");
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
    pushToast("Vidéo envoyée.");
  } catch {
    formError.value = "L'envoi de la vidéo a échoué.";
  } finally {
    saving.value = false;
    event.target.value = "";
  }
}

async function onPosterFile(file) {
  if (!draft.value) return;
  uploadKey.value = "poster";
  uploadProgress.value = 30;
  saving.value = true;
  try {
    const previous = draft.value.poster_path;
    uploadProgress.value = 70;
    const uploaded = await uploadImagePair(file);
    draft.value.poster_path = uploaded.image_path;
    draft.value.poster_width = uploaded.image_width;
    draft.value.poster_height = uploaded.image_height;
    uploadProgress.value = 100;
    await removeStorageFiles([previous, uploaded.image_sm_path]);
    pushToast("Poster envoyé.");
  } catch {
    formError.value = "L'envoi du poster a échoué.";
  } finally {
    saving.value = false;
    uploadKey.value = "";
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
    draft.value = { ...savedRow, technologies: savedRow.technologies || [] };
    remember();
    pushToast("Enregistré.");
    if (!current.value.single) await reload();
    if (current.value.gallery && draft.value.id) await loadGallery(draft.value.id);
  } catch {
    formError.value = "L'enregistrement a échoué. Vérifiez les champs obligatoires.";
  } finally {
    saving.value = false;
  }
}

function cancelEdit() {
  if (dirty.value && !window.confirm("Des modifications ne sont pas enregistrées. Quitter quand même ?")) return;
  formError.value = "";
  if (current.value?.single) {
    const saved = JSON.parse(baseline.value || "{}");
    draft.value = saved.row || draft.value;
    tagsText.value = saved.tags || "";
    remember();
    return;
  }
  editing.value = false;
  draft.value = null;
}

async function toggleById(id) {
  const entry = rows.value.find((item) => item.id === id);
  if (!entry || current.value?.single) return;
  await saveRow(current.value.table, { ...entry, is_published: !entry.is_published });
  pushToast(entry.is_published ? "Dépublié." : "Publié.");
  await reload();
}

async function moveById(id, direction) {
  const index = rows.value.findIndex((item) => item.id === id);
  const entry = rows.value[index];
  const neighbor = rows.value[index + direction];
  if (!entry || !neighbor || current.value?.single) return;
  await swapPosition(current.value.table, entry, neighbor);
  pushToast("Ordre mis à jour.");
  await reload();
}

function askDeleteById(id) {
  const entry = rows.value.find((item) => item.id === id);
  if (!entry || current.value?.single) return;
  askDelete(entry, "row");
}

function askDelete(entry, kind) {
  deleteTarget.value = { kind, entry };
  deleteName.value = labelOf(entry);
  deleteOrigin.value = document.activeElement;
  deleteOpen.value = true;
}

function closeDelete() {
  deleteOpen.value = false;
  const origin = deleteOrigin.value;
  deleteTarget.value = null;
  deleteOrigin.value = null;
  origin?.focus?.();
}

async function confirmDelete() {
  const target = deleteTarget.value;
  if (!target || !current.value || (current.value.single && target.kind === "row")) return;
  deleteOpen.value = false;
  if (target.kind === "gallery") {
    await deleteRow("project_images", target.entry.id);
    await removeStorageFiles(fileKeys(target.entry));
    await loadGallery(draft.value.id);
  } else {
    const images = current.value.gallery && draft.value?.id === target.entry.id ? gallery.value : [];
    await deleteRow(current.value.table, target.entry.id);
    await removeStorageFiles([...fileKeys(target.entry), ...images.flatMap(fileKeys)]);
    editing.value = false;
    draft.value = null;
    await reload();
  }
  deleteTarget.value = null;
  pushToast("Élément supprimé.");
}

async function addGalleryFile(file) {
  if (!draft.value?.id) return;
  uploadKey.value = "gallery";
  uploadProgress.value = 40;
  saving.value = true;
  try {
    const uploaded = await uploadImagePair(file);
    uploadProgress.value = 100;
    await saveRow("project_images", {
      project_id: draft.value.id,
      position: gallery.value.length,
      is_published: true,
      alt_fr: draft.value.title_fr || "",
      alt_en: draft.value.title_en || "",
      ...uploaded,
    });
    await loadGallery(draft.value.id);
    pushToast("Image ajoutée à la galerie.");
  } catch {
    formError.value = "L'ajout à la galerie a échoué.";
  } finally {
    saving.value = false;
    uploadKey.value = "";
  }
}

async function moveGallery(image, direction) {
  const index = gallery.value.findIndex((item) => item.id === image.id);
  const neighbor = gallery.value[index + direction];
  if (!neighbor) return;
  await swapPosition("project_images", image, neighbor);
  await loadGallery(draft.value.id);
  pushToast("Ordre mis à jour.");
}

function onLeave(event) {
  if (!dirty.value) return;
  event.preventDefault();
  event.returnValue = "";
}

async function logout() {
  if (dirty.value && !window.confirm("Des modifications ne sont pas enregistrées. Quitter quand même ?")) return;
  await auth.signOut();
  router.push({ name: "login" });
}

watch(() => route.params.section, () => {
  query.value = "";
  status.value = "all";
  editing.value = false;
  draft.value = null;
  if (!route.params.section) loadDashboard();
  else if (!current.value) router.replace({ name: "admin" });
  else reload();
});

onBeforeRouteLeave(() => {
  if (!dirty.value) return true;
  return window.confirm("Des modifications ne sont pas enregistrées. Quitter quand même ?");
});

onMounted(async () => {
  window.addEventListener("beforeunload", onLeave);
  if (sectionId.value === "dashboard") {
    await loadDashboard();
    return;
  }
  await reload();
  if (route.query.nouveau === "1" && current.value && !current.value.single) {
    startCreate();
    router.replace({ name: "admin", params: { section: sectionId.value } });
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("beforeunload", onLeave);
});
</script>
