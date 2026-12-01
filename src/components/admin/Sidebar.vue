<template>
  <aside class="admin-side" :class="{ 'is-open': open }">
    <p class="admin-brand">Administration</p>
    <div v-for="group in groups" :key="group.label" class="admin-group">
      <p>{{ group.label }}</p>
      <button
        v-for="item in group.items"
        :key="item.id"
        type="button"
        :aria-current="current === item.id ? 'page' : undefined"
        @click="$emit('navigate', item.id)"
      >
        {{ item.label }}
      </button>
    </div>
    <div class="admin-side-foot">
      <ThemeToggle />
      <a :href="home" target="_blank" rel="noopener noreferrer">Voir le site</a>
      <button type="button" @click="$emit('logout')">Déconnexion</button>
    </div>
  </aside>
</template>

<script setup>
import ThemeToggle from "../ThemeToggle.vue";

defineProps({
  current: { type: String, default: "dashboard" },
  open: { type: Boolean, default: false },
});

defineEmits(["navigate", "logout"]);

const groups = [
  {
    label: "Général",
    items: [
      { id: "dashboard", label: "Tableau de bord" },
      { id: "profile", label: "Profil" },
      { id: "settings", label: "Réglages" },
    ],
  },
  {
    label: "Contenu",
    items: [
      { id: "projects", label: "Projets" },
      { id: "posters", label: "Affiches" },
      { id: "videos", label: "Vidéos" },
      { id: "services", label: "Services" },
      { id: "stats", label: "Chiffres clés" },
      { id: "testimonials", label: "Témoignages" },
      { id: "contact_messages", label: "Messages" },
    ],
  },
  {
    label: "Compétences et parcours",
    items: [
      { id: "skill_categories", label: "Catégories" },
      { id: "skills", label: "Compétences" },
      { id: "certificates", label: "Certificats" },
      { id: "social_links", label: "Réseaux" },
    ],
  },
];

const base = import.meta.env.BASE_URL || "/";
const home = base.endsWith("/") ? base : `${base}/`;
</script>
