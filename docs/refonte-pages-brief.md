# Brief refonte des pages et mode sombre — fait foi

> Le lire EN ENTIER avant de coder et le relire avant chaque commit. Quand le code diffère du brief, c'est le brief qui gagne. Trois sujets, dans cet ordre : 1 (mode sombre), 2 (À propos), 3 (Projets). Chaque sujet sur sa propre branche créée depuis main à jour, et fusionné avant de passer au suivant.

## Règles communes
- Identité : papier #F6F3EE, encre #15130F, accent #0D7251, polices Geist / Fraunces italique (un mot d'emphase par titre) / Geist Mono (libellés). Easing var(--ease) = cubic-bezier(.16,1,.3,1).
- AUCUN contenu inventé : textes, chiffres, clients, témoignages viennent de Supabase ou de l'utilisateur. Si un contenu manque, état vide propre ou section masquée, et le signaler dans le récapitulatif.
- Animations : chargées après le premier affichage (mêmes règles que le brief motion-v2), jamais de contenu déjà visible remis à invisible, sécurité de révélation à 1,5 s, recréées à chaque navigation, coupées en prefers-reduced-motion.
- Performance et accessibilité : JS initial public ≤ 93,5 Ko gzip ; Lighthouse mobile (1 chauffe + 5 passages en cache vide) sur chaque page modifiée, EN MODE CLAIR ET EN MODE SOMBRE : Performance médiane ≥ 90, Accessibilité 100, CLS < 0,05. Contrastes AA, clavier, focus visible, cibles ≥ 44 px.
- Textes publics en FR et EN. Un seul H1 par page. SEO (title, description, Open Graph) par page.
- Tests à 360, 390, 768, 1280 et 1440 px. Aucune modification de la sécurité Supabase (RLS, guard, auth).

---

## 1. Mode sombre sur tout le site (branche dark-mode)

### Inventaire d'abord
Lister toutes les couleurs écrites en dur (hex, rgb, noms) dans src/ (public ET admin), les SVG avec fill/stroke codés, les images ou dégradés qui supposent un fond clair. Tout doit passer par des tokens.

### Tokens
- Deux jeux de tokens sémantiques sur :root et [data-theme="dark"] : --bg, --surface-1, --surface-2, --text, --text-muted, --border, --accent, --accent-hover, --accent-contrast (texte sur l'accent), --ink-section (fond des sections encre : footer, « En chiffres »), --ink-section-text, --overlay, --shadow, --focus-ring.
- Clair : valeurs actuelles.
- Sombre, CHAUD (pas de noir bleuté) : point de départ --bg #121110, --surface-1 #1B1A17, --surface-2 #24221E, --text #F2EFE9, --text-muted ≈ #A9A398, --border = texte à 12 %, --ink-section #0A0908 (un cran plus sombre que le fond pour garder le contraste des sections encre), accent éclairci (point de départ #3FB58A ou proche) avec --accent-contrast lisible dessus. AJUSTER chaque valeur pour que TOUTES les combinaisons passent AA (texte normal 4,5:1, grand texte et composants 3:1) ; fournir le tableau des ratios mesurés.
- Ombres plus discrètes en sombre, voiles (deck-shade, overlays, lightbox) adaptés, grain moins visible (opacité ≈ .04).

### Fonctionnement
- Par défaut : prefers-color-scheme. Bouton bascule (soleil / lune, aria-label « Passer en mode sombre / clair », aria-pressed) dans le header desktop, dans le menu mobile et dans la barre latérale de l'admin. Choix mémorisé en localStorage (« clair », « sombre » ou « système »).
- AUCUN flash au chargement : petit script inline dans le <head> de index.html qui pose data-theme sur <html> AVANT le premier rendu ; <meta name="color-scheme" content="light dark"> ; <meta name="theme-color"> mis à jour selon le thème (barre du navigateur mobile).
- Transition de bascule : View Transitions API avec un cercle qui s'ouvre depuis le bouton (≈ 500 ms, var(--ease)) ; repli = changement instantané ; aucune animation en prefers-reduced-motion.
- Le noscript et le fond de html/body suivent le thème.

### Éléments à traiter spécifiquement
- Pile de cartes, BrowserFrame, PhoneFrame : cadres lisibles dans les deux modes ; les captures de projets ne sont pas modifiées.
- Logos Devicon du bandeau : certains sont noirs (GitHub, etc.) ; garder des tuiles claires en mode sombre ou appliquer une variante adaptée pour ces logos uniquement.
- CursorBadge, pastilles, boutons (pleins, contour), formulaires (champs, placeholders, erreurs), focus visibles.
- Admin : même jeu de tokens, y compris dialogues, toasts, badges, graphiques de l'onglet Visiteurs.
- Images Open Graph et favicon : inchangés.

---

## 2. Page À propos (branche about-v2)

### Contenu (depuis Supabase : profile, certificates, skills, stats, testimonials, social_links)
Ne rien inventer. Si la bio ne suffit pas à remplir une section, masquer la section et lister dans le récapitulatif ce que l'utilisateur doit rédiger.

### Structure
1. Hero À propos (H1) en deux colonnes sur desktop (≥ 1024 px) :
   - Gauche : surtitre mono (« À PROPOS »), H1 avec un mot en Fraunces italique (par exemple « Je conçois des sites qui *travaillent* pour vous. » : proposer 2 variantes FR/EN à l'utilisateur sans les imposer), introduction courte (profile.hero_intro), pastilles réelles (« Basé à Lomé », « FR / EN », nombre de projets publiés).
   - Droite : LE PORTRAIT (voir ci-dessous).
2. Mon histoire / mon approche : la bio (profile.bio_fr/en) en paragraphes de 60 à 70 caractères par ligne, avec un premier paragraphe plus grand (chapô). Sur desktop, la colonne du portrait reste collante (position: sticky, top sous le header) pendant que le texte défile, jusqu'à la fin de cette section.
3. Ce que j'apporte : 3 à 4 engagements tirés des services ou de la bio (si rien d'exploitable, section masquée et signalée).
4. Parcours : frise verticale des certificats (date, titre, organisme, lien PDF) ; la ligne se dessine au scroll (scaleY lié au scroll, scrub) et chaque étape apparaît (y 24→0, 0,8 s, décalage .08) ; point actif en accent.
5. Ma stack : logos des compétences regroupés par catégorie (tuiles 56 px), sans pourcentages.
6. Témoignages : seulement ceux publiés ; section masquée sinon.
7. Bloc final « Travaillons ensemble » : CTA principal vers /contact + WhatsApp + liens réseaux.

### Le portrait (exigence principale)
- Source : profile.photo_path (Supabase), servi en WebP avec srcset (600, 900, 1200 px), width/height explicites, fetchpriority high (c'est probablement le LCP de la page), loading eager.
- Cadrage : ratio 4:5, object-fit: cover, object-position réglable depuis l'admin (nouveau champ facultatif dans profile ? NON : ne pas modifier le schéma ; utiliser object-position: 50% 20% par défaut, cadrage centré sur le visage), coins arrondis ~28 px, largeur maximale 480 px sur desktop, pleine largeur (avec marges de 20 px) sur mobile, placé APRÈS le H1 et l'introduction sur mobile.
- Mise en scène : un cadre décalé derrière la photo (bloc --surface-2 décalé de 16 px en bas à droite, ou fine bordure accent), et 2 pastilles flottantes réelles posées sur les bords de la photo (« Basé à Lomé », « Disponible pour de nouveaux projets » UNIQUEMENT si l'utilisateur le confirme, sinon « FR / EN »).
- Animation d'entrée (si le portrait n'est pas déjà visible au premier affichage ; sinon état final direct, et JAMAIS de masquage d'un portrait déjà visible) : révélation par clip-path inset(100% 0 0 0) → inset(0) en 1,2 s expo.out, avec l'image intérieure qui passe de scale 1.15 à 1 en 1,6 s ; le cadre décalé glisse de 24 px vers sa place (0,9 s, décalé de .15) ; les pastilles apparaissent (scale .8→1, opacité, décalage .1). Pour préserver le LCP, la révélation ne doit pas commencer à opacité 0 : l'image est peinte dès le premier rendu, seul le clip-path évolue, et si le JS arrive après le premier affichage, pas de révélation.
- Animation au scroll (desktop, pointeur fin, mouvement non réduit) : parallaxe légère de l'image dans son cadre (yPercent −6 → 6, scrub), les pastilles flottent doucement (y ±6 px, 4 s, sine.inOut, en boucle limitée à l'écran visible).
- Survol (desktop) : l'image zoome à 1.03 en 0,8 s ; CursorBadge inactif ici.
- Mouvement réduit : photo fixe, pastilles fixes.
- Si aucune photo : bloc --surface-2 avec les initiales « MA » en grand, jamais un cadre vide.

---

## 3. Page Projets (branche projects-v2)

### Liste /mes-projets
- En-tête : surtitre mono, H1 avec mot en Fraunces italique, phrase d'introduction, compteur réel (« N projets »).
- Filtres en pastilles : « Tous », puis les types réels disponibles (Sites web / Affiches), puis les technologies les plus fréquentes (depuis projects.technologies, maximum 6). Filtre reflété dans l'URL (?filtre=…), annoncé en aria-live (« N projets affichés »).
- Projet mis en avant : le premier projet publié en grande carte pleine largeur (visuel 16:10 dans BrowserFrame, catégorie, titre, problème → résultat en une ligne, technologies, lien « Voir l'étude de cas »).
- Grille d'études de cas : 2 colonnes sur desktop, 1 sur mobile ; cartes CaseCard actuelles (relief, pastilles réelles, CursorBadge « VOIR »).
- Changement de filtre animé : GSAP Flip (plugin gratuit, chargé à la demande) ou équivalent ; les cartes sortantes s'estompent, les restantes glissent à leur nouvelle place (0,6 s expo.out) ; sans mouvement en prefers-reduced-motion.
- Affiches : section séparée, grille en maçonnerie (colonnes CSS), CursorBadge « OUVRIR », visionneuse accessible existante (focus piégé, Échap, flèches, balayage au doigt).
- État vide si un filtre ne donne rien, avec bouton « Voir tous les projets ».

### Page d'étude de cas /projets/:slug (NOUVELLE)
- Route dédiée, slug depuis Supabase ; 404 propre si le slug n'existe pas ou n'est pas publié. Les anciens liens /mes-projets#slug redirigent vers /projets/:slug.
- Structure : fil d'Ariane (Projets › Titre), H1 (titre), catégorie et technologies, visuel principal (BrowserFrame 16:10, priorité haute), puis sections Contexte, Problème, Solution, Résultat, Mon rôle (uniquement celles qui ont du contenu), galerie (project_images) avec visionneuse, liens « Voir le site » et « Voir le code » si demo_url / repo_url existent, puis « Projet suivant » (grande carte cliquable avec aperçu) et CTA « Un projet similaire ? Parlons-en ».
- Animations : titre mot par mot, visuel en révélation clip-path (mêmes règles LCP que le portrait), sections qui apparaissent au scroll, barre de progression de lecture fine en haut (scaleX lié au scroll, accent).
- SEO par projet : title « Titre | Mawaki Assiki », description tirée du problème ou de la description, Open Graph avec l'image du projet, JSON-LD CreativeWork. Ajouter les URL /projets/:slug au sitemap.xml généré au build (lecture Supabase avec la clé publique, comme le préchargement du hero, avec repli sur le fallback).

---

## Vérifications pour chaque sujet
- npm run build sans erreur, JS initial ≤ 93,5 Ko gzip.
- Tests fonctionnels du sujet aux 5 largeurs, au clavier, au doigt, en mouvement réduit, en mode clair ET sombre.
- Navigation interne sans actualisation : chaque page s'affiche immédiatement (pas de contenu bloqué invisible).
- Lighthouse mobile (1 chauffe + 5 en cache vide) sur les pages modifiées, clair et sombre : Performance médiane ≥ 90, Accessibilité 100, CLS < 0,05.
- Commits en français, git status propre, push, Preview Ready.
- Fusion dans main seulement si tout est vert ; sinon s'arrêter et montrer les résultats.
- Récapitulatif : ce qui a été fait, URL de la Preview, tableaux Lighthouse, contenus manquants que l'utilisateur doit fournir, ce qu'il doit tester.
