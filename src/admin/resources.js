const pair = (base, label) => [
  { key: `${base}_fr`, label: `${label} (FR)`, required: base === "title" || base === "name" },
  { key: `${base}_en`, label: `${label} (EN)` },
];

const image = {
  type: "image",
  path: "image_path",
  sm: "image_sm_path",
  width: "image_width",
  height: "image_height",
  smWidth: "image_sm_width",
  label: "Image",
};

const caseStudy = [
  ...pair("title", "Titre"),
  ...pair("description", "Description"),
  ...pair("context", "Contexte"),
  ...pair("problem", "Problème"),
  ...pair("solution", "Solution"),
  ...pair("result", "Résultat"),
];

export const resources = [
  {
    id: "profile",
    table: "profile",
    label: "Profil",
    single: true,
    fields: [
      { key: "full_name", label: "Nom", required: true },
      ...pair("job_title", "Titre"),
      ...pair("hero_tag", "Accroche courte"),
      { key: "hero_intro_fr", label: "Introduction (FR)", type: "textarea" },
      { key: "hero_intro_en", label: "Introduction (EN)", type: "textarea" },
      { key: "bio_fr", label: "Biographie (FR)", type: "textarea" },
      { key: "bio_en", label: "Biographie (EN)", type: "textarea" },
      { key: "email", label: "E-mail" },
      { key: "phone", label: "Téléphone" },
      { key: "phone_href", label: "Lien téléphone" },
      { key: "github_url", label: "GitHub" },
      { type: "image", path: "photo_path", width: "photo_width", height: "photo_height", label: "Photo" },
    ],
  },
  {
    id: "settings",
    table: "settings",
    label: "Réglages",
    single: true,
    fields: pair("address", "Adresse"),
  },
  {
    id: "services",
    table: "services",
    label: "Services",
    fields: [...pair("title", "Titre"), ...pair("description", "Description").map((field) => ({ ...field, type: "textarea" }))],
  },
  {
    id: "stats",
    table: "stats",
    label: "Chiffres clés",
    fields: [
      { key: "value", label: "Valeur", type: "number", required: true, step: "any" },
      { key: "suffix", label: "Suffixe" },
      ...pair("label", "Libellé").map((field) => (field.key.endsWith("_fr") ? { ...field, required: true } : field)),
    ],
  },
  {
    id: "projects",
    table: "projects",
    label: "Projets",
    gallery: true,
    fields: [
      ...caseStudy.map((field) => (field.key.startsWith("description") || field.key.startsWith("context") || field.key.startsWith("problem") || field.key.startsWith("solution") || field.key.startsWith("result") ? { ...field, type: "textarea" } : field)),
      ...pair("role", "Rôle"),
      { key: "technologies", label: "Technologies", type: "tags" },
      { key: "demo_url", label: "URL de démo" },
      { key: "repo_url", label: "URL du dépôt" },
      image,
    ],
  },
  {
    id: "posters",
    table: "posters",
    label: "Affiches",
    fields: [
      ...caseStudy.map((field) => (field.key.startsWith("title") ? field : { ...field, type: "textarea" })),
      image,
    ],
  },
  {
    id: "videos",
    table: "videos",
    label: "Vidéos",
    video: true,
    fields: pair("title", "Titre"),
  },
  {
    id: "skill_categories",
    table: "skill_categories",
    label: "Catégories",
    fields: pair("name", "Nom"),
  },
  {
    id: "skills",
    table: "skills",
    label: "Compétences",
    fields: [
      { key: "category_id", label: "Catégorie", type: "category", required: true },
      ...pair("name", "Nom"),
      { key: "level", label: "Niveau (0-100)", type: "number" },
      { key: "icon_url", label: "URL de l'icône" },
      { key: "icon_bg", label: "Fond clair", type: "checkbox" },
    ],
  },
  {
    id: "certificates",
    table: "certificates",
    label: "Certificats",
    fields: [
      ...pair("title", "Titre"),
      ...pair("issued_label", "Date"),
      ...pair("organization", "Organisme"),
      ...pair("location", "Lieu"),
      { key: "description_fr", label: "Description (FR)", type: "textarea" },
      { key: "description_en", label: "Description (EN)", type: "textarea" },
      { type: "file", path: "pdf_path", nameKey: "pdf_filename", accept: "application/pdf", folder: "pdf", label: "PDF" },
    ],
  },
  {
    id: "testimonials",
    table: "testimonials",
    label: "Témoignages",
    fields: [
      { key: "author_name", label: "Nom", required: true },
      ...pair("role", "Rôle"),
      { key: "company", label: "Société" },
      { key: "website_url", label: "Site web" },
      { key: "quote_fr", label: "Citation (FR)", type: "textarea" },
      { key: "quote_en", label: "Citation (EN)", type: "textarea" },
      ...pair("highlight", "Extrait en évidence"),
      { key: "stars", label: "Étoiles (0-5)", type: "number" },
      { type: "image", path: "avatar_path", width: "avatar_width", height: "avatar_height", label: "Portrait" },
    ],
  },
  {
    id: "contact_messages",
    table: "contact_messages",
    label: "Messages",
    inbox: true,
    fields: [
      { key: "name", label: "Nom", required: true },
      { key: "email", label: "E-mail", required: true },
      { key: "subject", label: "Sujet" },
      { key: "message", label: "Message", type: "textarea", required: true },
    ],
  },
  {
    id: "social_links",
    table: "social_links",
    label: "Réseaux",
    fields: [
      { key: "platform", label: "Plateforme", required: true },
      { key: "url", label: "URL", required: true },
      ...pair("label", "Libellé"),
    ],
  },
];

export function blankRow(resource) {
  const row = { is_published: resource.inbox ? false : true, position: 0, slug: "" };
  for (const field of resource.fields) {
    if (field.type === "image") {
      row[field.path] = "";
      if (field.sm) row[field.sm] = "";
    } else if (field.type === "file") {
      row[field.path] = "";
      if (field.nameKey) row[field.nameKey] = "";
    } else if (field.type === "tags") {
      row[field.key] = [];
    } else if (field.type === "checkbox") {
      row[field.key] = false;
    } else if (field.type === "number") {
      row[field.key] = field.key === "stars" ? 5 : 0;
    } else if (field.key) {
      row[field.key] = "";
    }
  }
  if (resource.video) {
    Object.assign(row, {
      source: "url",
      url: "",
      file_path: null,
      poster_path: "",
      placement: "embed",
      page: "",
    });
  }
  return row;
}
