# Brief admin-refonte — fait foi

> Référence de la refonte de l'espace admin. Le lire EN ENTIER avant de coder et le relire avant chaque commit. Quand une valeur du code diffère de ce brief, c'est le brief qui gagne.

## Mission
Refonte complète de l'espace admin (/connexion, /admin et tous ses écrans) avec le système visuel du site public. Interface en français uniquement. L'admin actuel utilise encore l'ancien thème sombre (.is-legacy) et l'ANCIEN header public (logo « Portfolio », barre de recherche, boutons bleus) : tout cela doit disparaître de l'admin.

## Règles non négociables
- Aucune modification du schéma Supabase, des policies RLS, du bucket, du guard de route ni de la logique d'authentification.
- Aucune clé dans le code. L'admin reste dans un chunk séparé, jamais chargé par un visiteur : le JS initial public ne doit pas augmenter (≤ 93,5 Ko gzip).
- /connexion et /admin restent en noindex, hors du sitemap, sans suivi Vercel Analytics, sans barre mobile publique, sans header ni footer publics.
- Pas de GSAP ni de Lenis dans l'admin : transitions CSS de 150 à 250 ms (var(--ease)), coupées en prefers-reduced-motion.

## Étape 0 : inventaire (ne modifie rien)
Liste les écrans et composants admin, et tout ce qu'ils utilisent de l'ancien thème (.is-legacy, variables slate/bleues, ancien header, pulse-glow, etc.). Puis enchaîne.

## Étape 1 : bugs à corriger en priorité
1. Boîte de suppression : elle affiche « Supprimer « » ? » sans nom. Utilise le bon libellé selon la table (title_fr, name_fr, label_fr, full_name, author_name, platform), avec repli « cet élément ». Remplace-la par un vrai dialogue modal accessible (<dialog> ou équivalent) : fond assombri, centré, focus piégé, Échap pour fermer, focus rendu au bouton d'origine, bouton « Supprimer » en rouge destructif (contraste AA), « Annuler » focalisé par défaut.
2. Lignes uniques (profile, settings) : PAS de suppression, PAS de réordonnancement, PAS de dépublication. Ces écrans sont un formulaire direct (pas une liste) avec un seul bouton « Enregistrer ».
3. Formulaires : fini les 5 champs par ligne. Grille de 2 colonnes au maximum sur desktop (FR à gauche, EN à droite pour chaque paire), 1 colonne sur mobile. Les textes longs (introduction, bio, contexte, problème, solution, résultat, descriptions) en textarea qui s'agrandit avec le contenu. Aucun texte coupé.
4. Navigation : plus de rangée d'onglets qui passe à la ligne.

## Étape 2 : système visuel
- Tokens du site : papier #F6F3EE, surfaces #EFEBE4 / #E7E2D9, encre #15130F, texte secondaire #5E5A54, accent #0D7251 (survol #0B6149), bordures encre 12 %. Polices Geist, Geist Mono pour les libellés et métadonnées.
- Composants dans src/components/admin/ : AdminLayout, Sidebar, PageHeader, ItemList, FormSection, FormField (label, aide, erreur, compteur de caractères), LangPair (champs FR/EN côte à côte), ImageUploader, ConfirmDialog, Toast, EmptyState, StatusBadge (Publié / Brouillon), Skeleton, SaveBar.
- Contrastes AA partout, focus clavier visible, cibles ≥ 44 px.

## Étape 3 : écrans
- /connexion : carte centrée sur fond papier, « Mawaki Assiki — Administration », email + mot de passe, bouton accent plein, erreurs claires, chargement. Lien « Mot de passe oublié » (supabase.auth.resetPasswordForEmail avec redirectTo vers /reinitialiser-mot-de-passe) et page /reinitialiser-mot-de-passe (noindex, hors sitemap) avec supabase.auth.updateUser. Donner à l'utilisateur les URL à ajouter dans Supabase (Authentication → URL Configuration).
- Disposition : barre latérale fixe à gauche sur desktop (repliable en menu sur mobile) avec 3 groupes :
  - Général : Tableau de bord, Profil, Réglages ;
  - Contenu : Projets, Affiches, Vidéos, Services, Chiffres clés, Témoignages ;
  - Compétences et parcours : Catégories, Compétences, Certificats, Réseaux.
  En bas : « Voir le site » (nouvel onglet) et « Déconnexion ». Header de page avec le titre de la section et le bouton d'action principal (« Ajouter un projet », etc.).
- Tableau de bord : nombre d'éléments publiés et de brouillons par section, 5 derniers éléments modifiés (updated_at), raccourcis vers les ajouts fréquents, avertissement si des champs EN sont vides.
- Listes : vignette, titre FR, StatusBadge, date de modification relative, puis actions regroupées (Modifier ; menu « … » avec Monter, Descendre, Publier/Dépublier, Supprimer). Recherche par titre et filtre Publié / Brouillon. La modification s'ouvre sur une page ou un panneau dédié, pas sous la liste.
- Formulaires : sections titrées (Contenu, Médias, Publication), LangPair pour chaque texte, indication des champs EN vides, SaveBar collante en bas (Enregistrer, Annuler), avertissement si on quitte avec des modifications non enregistrées, Toast après chaque action.
- Upload : glisser-déposer, aperçu, compression WebP existante conservée, progression, message clair si le fichier est trop lourd, avertissement vidéo > 3 Mo conservé, avertissement si une image de projet est en portrait (« elle n'apparaîtra pas dans la pile du hero »).
- États vides avec bouton d'action, squelettes pendant le chargement.

## Étape 4 : nettoyage
Supprimer tout le CSS et le markup de l'ancien thème (.is-legacy, variables slate et bleues, ancien header, barre de recherche, pulse-glow, .header, .logo, .footer-social-pill, .mobile-nav, .scroll-top-btn, footer-shimmer…) une fois inutilisés. Vérifier par recherche avant chaque suppression.

## Étape 5 : vérification et mise en ligne
- npm run build sans erreur ; JS initial public inchangé (≤ 93,5 Ko gzip).
- Tests à 390, 768 et 1280 px : connexion, navigation, ajout, modification, réordonnancement, publication, suppression (avec le nom affiché), profil non supprimable, upload, mot de passe oublié jusqu'à l'envoi de l'email.
- Un commit par étape, git status propre, push, Preview Ready.
- Lighthouse mobile sur la page d'accueil PUBLIQUE de la Preview (1 passage de chauffe non compté, puis 5 passages en cache vide) pour prouver que le site public n'est pas affecté : Performance médiane ≥ 90, Accessibilité 100.
- Si tout est bon : fusionner la branche de travail dans main, pousser, suivre la production jusqu'à Ready, vérifier que /admin redirige vers /connexion sans session et que les 7 pages publiques répondent 200. Sinon : s'arrêter et montrer les résultats.
- Récapitulatif en 10 lignes maximum avec l'URL de la Preview et la checklist de test.
