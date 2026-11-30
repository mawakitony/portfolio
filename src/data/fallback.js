import { competences, parcours, projets, projetsGraphisme } from "./static";
import { PROJECT_EN_BY_ID } from "../i18n/projectEn";
import fr from "../i18n/fr";
import en from "../i18n/en";

const PROJECT_SLUGS = {
  1: "fraternite-paris",
  2: "leo-patisserie",
  3: "ezagne",
  4: "portfolio-personnel",
  5: "e-commerce-ui",
  6: "dashboard-analytics",
  7: "refonte-vitrine",
  101: "logo-e-commande",
  102: "affiche-tony",
  103: "affiche-print",
  104: "salon-beaute",
  105: "serie-graphique-test",
  106: "affiche-nicole",
  107: "vente-habits",
  108: "gtc",
  109: "affiche-cynthia",
};

const CATEGORY_SLUGS = {
  Design: "design",
  Développement: "developpement",
  "Motion & 3D": "motion-3d",
};

const CATEGORY_EN = {
  Design: "Design",
  Développement: "Development",
  "Motion & 3D": "Motion & 3D",
};

function workRow(item, index) {
  const enItem = PROJECT_EN_BY_ID[item.id] || {};
  return {
    slug: PROJECT_SLUGS[item.id],
    position: index,
    is_published: true,
    title_fr: item.titre,
    title_en: enItem.titre || item.titre,
    description_fr: item.description || "",
    description_en: enItem.description || item.description || "",
    context_fr: item.contexte || "",
    context_en: enItem.contexte || item.contexte || "",
    problem_fr: item.probleme || "",
    problem_en: enItem.probleme || item.probleme || "",
    solution_fr: item.solution || "",
    solution_en: enItem.solution || item.solution || "",
    result_fr: item.resultat || "",
    result_en: enItem.resultat || item.resultat || "",
    role_fr: "",
    role_en: "",
    technologies: [],
    demo_url: item.lien_demo,
    repo_url: item.lien_github,
    image_path: item.image,
    image_sm_path: item.imageSm,
    image_width: item.imageWidth,
    image_height: item.imageHeight,
    image_sm_width: item.imageSmWidth,
    alt_fr: item.titre,
    alt_en: enItem.titre || item.titre,
  };
}

const certSlugs = ["jpope-ezagne-2024", "ccsk-v4-1", "networking-essentials"];

export const fallbackBundle = {
  profile: {
    slug: "profil",
    position: 0,
    is_published: true,
    full_name: "Assiki Mawaki",
    job_title_fr: fr.profil.titre_professionnel,
    job_title_en: en.profil.titre_professionnel,
    hero_intro_fr: fr.profil.heroIntro,
    hero_intro_en: en.profil.heroIntro,
    hero_tag_fr: fr.home.heroTag,
    hero_tag_en: en.home.heroTag,
    bio_fr: fr.profil.bioParagraphs.join("\n\n"),
    bio_en: en.profil.bioParagraphs.join("\n\n"),
    email: "assikimawaki@gmail.com",
    phone: "+228 70-54-60-96",
    phone_href: "tel:+22870546096",
    photo_path: "avatar-600.webp",
    photo_width: 600,
    photo_height: 600,
    cv_path: null,
    github_url: "https://github.com/mawakitony",
  },
  settings: {
    slug: "reglages",
    position: 0,
    is_published: true,
    address_fr: "Agoè Teléssou, Lomé, Togo",
    address_en: "Agoè Teléssou, Lomé, Togo",
  },
  services: [
    {
      slug: "designer-ui-ux",
      position: 0,
      is_published: true,
      title_fr: fr.home.service1Title,
      title_en: en.home.service1Title,
      description_fr: fr.home.service1Desc,
      description_en: en.home.service1Desc,
    },
    {
      slug: "graphisme",
      position: 1,
      is_published: true,
      title_fr: fr.home.service2Title,
      title_en: en.home.service2Title,
      description_fr: fr.home.service2Desc,
      description_en: en.home.service2Desc,
    },
    {
      slug: "web-design",
      position: 2,
      is_published: true,
      title_fr: fr.home.service3Title,
      title_en: en.home.service3Title,
      description_fr: fr.home.service3Desc,
      description_en: en.home.service3Desc,
    },
  ],
  projects: projets.map(workRow),
  posters: projetsGraphisme.map(workRow),
  projectImages: [],
  videos: [
    {
      slug: "about-hero",
      position: 0,
      is_published: true,
      title_fr: "À propos",
      title_en: "About",
      source: "file",
      url: null,
      file_path: "videos/ttt-720.mp4",
      poster_path: "videos/ttt-poster.webp",
      poster_width: 1280,
      poster_height: 720,
      placement: "hero",
      page: "about",
    },
    {
      slug: "skills-hero",
      position: 1,
      is_published: true,
      title_fr: "Compétences",
      title_en: "Skills",
      source: "file",
      url: null,
      file_path: "videos/au-cli-720.mp4",
      poster_path: "videos/au-cli-poster.webp",
      poster_width: 1280,
      poster_height: 720,
      placement: "hero",
      page: "skills",
    },
  ],
  skillCategories: competences.map((category, index) => ({
    slug: CATEGORY_SLUGS[category.category],
    position: index,
    is_published: true,
    name_fr: category.category,
    name_en: CATEGORY_EN[category.category] || category.category,
  })),
  skills: competences.flatMap((category) =>
    category.items.map((item, index) => ({
      slug: `${CATEGORY_SLUGS[category.category]}-${item.name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}`,
      category_slug: CATEGORY_SLUGS[category.category],
      position: index,
      is_published: true,
      name_fr: item.name,
      name_en: item.name,
      level: item.level,
      icon_url: item.icon,
      icon_bg: Boolean(item.iconBg),
    }))
  ),
  certificates: parcours.map((item, index) => {
    const english = en.aboutParcours[index] || {};
    return {
      slug: certSlugs[index],
      position: index,
      is_published: true,
      title_fr: item.titre,
      title_en: english.title || item.titre,
      issued_label_fr: item.date,
      issued_label_en: english.date || item.date,
      organization_fr: item.lieu,
      organization_en: english.place || item.lieu,
      location_fr: item.localisation,
      location_en: english.location || item.localisation,
      description_fr: item.description,
      description_en: english.description || item.description,
      pdf_path: item.pdf,
      pdf_filename: item.pdfNomFichier,
    };
  }),
  testimonials: [
    {
      slug: "horatio",
      position: 0,
      is_published: false,
      author_name: "Horatio",
      role_fr: fr.about.testimonialRole,
      role_en: en.about.testimonialRole,
      company: "Interior Design Firm",
      quote_fr:
        "Un talent rare qui combine expertise technique et vision artistique. Notre site web a non seulement une apparence exceptionnelle, mais il offre également une expérience utilisateur fluide et intuitive.",
      quote_en:
        "A rare blend of technical skill and artistic vision. Our website not only has an exceptional look, but also a smooth, intuitive user experience.",
      highlight_fr: fr.about.testimonialHighlight,
      highlight_en: en.about.testimonialHighlight,
      avatar_path: "https://i.postimg.cc/rmmxsmbQ/Capture-d-ecran-2026-02-28-120529.png",
      avatar_width: 88,
      avatar_height: 88,
      stars: 5,
    },
  ],
  socialLinks: [
    {
      slug: "x",
      position: 0,
      is_published: true,
      platform: "x",
      url: "https://x.com/tony_kemzy?t=hdJksj-aYSVvpryViuC87Q",
      label_fr: "X",
      label_en: "X",
    },
    {
      slug: "linkedin",
      position: 1,
      is_published: true,
      platform: "linkedin",
      url: "https://www.linkedin.com/in/mawaki-assiki/",
      label_fr: "LinkedIn",
      label_en: "LinkedIn",
    },
    {
      slug: "instagram",
      position: 2,
      is_published: true,
      platform: "instagram",
      url: "https://www.instagram.com/tony.assiki",
      label_fr: "Instagram",
      label_en: "Instagram",
    },
    {
      slug: "whatsapp",
      position: 3,
      is_published: true,
      platform: "whatsapp",
      url: "https://wa.me/22870546096",
      label_fr: "WhatsApp",
      label_en: "WhatsApp",
    },
    {
      slug: "github",
      position: 4,
      is_published: true,
      platform: "github",
      url: "https://github.com/mawakitony",
      label_fr: "GitHub",
      label_en: "GitHub",
    },
  ],
};
