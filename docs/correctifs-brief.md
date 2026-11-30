# Brief correctifs — fait foi

> Le lire EN ENTIER avant de coder et le relire avant chaque commit. Trois sujets, dans cet ordre : A (navigation), B (formulaire + messages), C (visiteurs). Chaque sujet sur sa propre branche créée depuis main, et fusionné avant de passer au suivant.

## Règles communes
- Le design public, les animations du brief motion-v2 et la refonte admin ne doivent pas régresser.
- JS initial public ≤ 93,5 Ko gzip. Lighthouse mobile de l'accueil (1 passage de chauffe, puis 5 en cache vide) : Performance médiane ≥ 90, Accessibilité 100, CLS < 0,05.
- Aucune clé secrète dans le code ni dans une variable VITE_. SUPABASE_SERVICE_ROLE_KEY n'est autorisée QUE comme variable serveur sur Vercel (Production et Preview, sans préfixe VITE_), utilisée uniquement dans les fonctions du dossier api/. Ne jamais l'afficher dans le chat ni dans les logs.
- Toute nouvelle table : RLS activée, policies sur le modèle des autres tables. Montrer le SQL et S'ARRÊTER avant exécution par l'utilisateur.
- Textes publics en FR et EN.

---

## A. Navigation : le contenu ne s'affiche qu'après actualisation (branche fix-navigation, URGENT)

### Diagnostic d'abord (ne rien modifier)
Sur la production et en local (npm run build && npm run preview), cliquer sur chaque lien du menu (header, barre mobile, footer) depuis chaque page, sans actualiser. Pour chaque cas, relever : erreurs de la console, requêtes réseau en échec, état du DOM de la nouvelle page (présente mais invisible ? absente ?), opacité et transform des éléments [data-reveal], [data-reveal-stagger], titres découpés, classe motion-ready.
Tester explicitement ces causes :
1. Éléments masqués par les animations d'apparition (autoAlpha 0 / opacity 0 posé par GSAP ou par le CSS .motion-ready) dont le ScrollTrigger n'est pas recréé après le changement de route (triggers tués à la sortie mais pas recréés, refresh avant le rendu, IntersectionObserver non réattaché, observation lancée avant que les données Supabase soient arrivées).
2. <Transition mode="out-in"> sur <router-view> : chaque page doit avoir UN seul élément racine ; un fragment ou un commentaire racine bloque la transition d'entrée.
3. Lenis / scrollBehavior : la nouvelle page est rendue mais la position de défilement ou le conteneur bloquent l'affichage.
4. Stores Pinia : les données ne sont chargées qu'au premier montage, ou un état de chargement ne se termine jamais lors d'une navigation interne.
5. Chunks périmés après un nouveau déploiement (« Failed to fetch dynamically imported module ») : un onglet ouvert avant le déploiement ne trouve plus les fichiers.

### Corrections attendues
- Corriger la ou les causes réelles identifiées.
- Apparitions : à chaque navigation, après le rendu ET l'arrivée des données (nextTick + fin du chargement), recréer les animations de la nouvelle page puis ScrollTrigger.refresh(). Sécurité absolue : tout élément masqué pour une animation doit être révélé au plus tard 1,5 s après le montage de la page, même si l'animation n'a pas pu se lancer. Un élément déjà dans l'écran au montage ne doit jamais être masqué.
- Router : router.onError et l'événement vite:preloadError → en cas d'échec de chargement d'un chunk, recharger une seule fois la page vers l'URL demandée (garde dans sessionStorage pour éviter une boucle).
- Vercel : en-tête Cache-Control: no-cache sur index.html (vercel.json), fichiers de /assets/ en immutable.
- Tester les 7 pages publiques dans tous les sens, au clic et au clavier, sur desktop et mobile, plus le bouton retour du navigateur.
- Commit, push, Preview, Lighthouse, puis fusion dans main si tout est bon.

---

## B. Formulaire de contact + onglet Messages (branche fix-contact)

### Diagnostic
- Reproduire l'erreur « L'envoi a échoué » sur la Preview ET la production : statut HTTP, corps de la réponse de Web3Forms, contenu exact du body envoyé (sans afficher la clé), présence de la clé dans le build (la variable est-elle définie au moment du build de production ?), en-têtes (Content-Type et Accept: application/json), nom du champ honeypot (Web3Forms attend « botcheck » vide), CSP éventuelle.
- Donner la cause exacte.

### Corrections attendues
1. Corriger l'envoi Web3Forms (clé présente au build, format de requête conforme à la documentation officielle de Web3Forms, gestion des erreurs avec le message renvoyé). Si une variable Vercel manque, dire précisément à l'utilisateur quoi ajouter et où, puis redéployer.
2. Ne plus jamais perdre un message : créer une fonction serveur Vercel api/contact.(js|ts) qui reçoit le formulaire, valide les champs (nom, email, type de projet, message ; longueurs max ; email valide ; honeypot vide), applique une limite simple (5 envois par heure et par empreinte anonyme), puis enregistre le message dans Supabase avec la clé serveur. Le formulaire appelle d'abord /api/contact (enregistrement) puis Web3Forms (email). Message de succès si l'enregistrement a réussi, même si l'email a échoué (et journaliser l'échec de l'email côté serveur).
3. Table public.contact_messages (à valider avant exécution) : id, created_at, name, email, project_type, message, locale, status ('nouveau', 'lu', 'traité', 'archivé', défaut 'nouveau'), email_sent boolean. RLS activée : AUCUN accès anon ; select / update / delete réservés à (select public.is_admin()) ; insert uniquement par la clé serveur (pas de policy d'insert pour anon ou authenticated).
4. Admin : onglet « Messages » (groupe Général) avec badge du nombre de messages « nouveau », liste (date, nom, type de projet, extrait, statut), détail du message, boutons « Répondre par email » (mailto pré-rempli), « Répondre sur WhatsApp » si un numéro est fourni, changement de statut, suppression avec confirmation.
5. Politique de confidentialité (FR/EN) : messages du formulaire enregistrés dans une base sécurisée, accessibles uniquement par l'administrateur, conservés 24 mois maximum.

---

## C. Onglet Visiteurs dans l'admin (branche admin-visiteurs)

### Principe (respect de la vie privée, sans cookie)
- Fonction serveur Vercel api/track.(js|ts), appelée par le site public avec navigator.sendBeacon (ou fetch keepalive) à chaque affichage de page (premier chargement + chaque changement de route), APRÈS le premier affichage, sans impact sur le LCP.
- Ne jamais compter : /connexion, /admin*, /reinitialiser-mot-de-passe, les robots (user-agent de crawler connus, Lighthouse, absence de user-agent), les Previews (compter uniquement sur le domaine de production), et le navigateur de l'administrateur (case « Ne pas compter mes visites sur cet appareil » dans l'onglet Visiteurs, stockée en localStorage).
- Visiteur unique sans cookie : empreinte = SHA-256(sel du jour + IP + user-agent), calculée côté serveur. Le sel change chaque jour et n'est jamais stocké en clair au-delà de la journée. L'IP n'est JAMAIS enregistrée.
- Données enregistrées par vue : date et heure, chemin, domaine référent (sans le chemin complet ni les paramètres), paramètres utm_source / utm_medium / utm_campaign s'ils existent, pays (en-tête x-vercel-ip-country), type d'appareil (mobile / tablette / ordinateur, déduit du user-agent), navigateur (famille seulement), langue du site (fr/en), empreinte du jour.
- Limite simple anti-abus : 60 vues par minute et par empreinte.

### Table (à valider avant exécution)
public.page_views : id, created_at, path, referrer_domain, utm_source, utm_medium, utm_campaign, country, device, browser, locale, visitor_hash. Index sur created_at et path. RLS activée : AUCUN accès anon ; select réservé à (select public.is_admin()) ; insert uniquement par la clé serveur. Fonctions d'agrégation SQL (security invoker, appelables par l'admin) : visiteurs uniques et vues par jour sur une période, top pages, top sources, pays, appareils. Purge automatique des lignes de plus de 13 mois (pg_cron si disponible, sinon fonction de purge appelée à l'ouverture de l'onglet).

### Onglet « Visiteurs » (groupe Général de l'admin)
- Sélecteur de période : aujourd'hui, 7 jours, 30 jours, 12 mois.
- Cartes : visiteurs uniques, pages vues, pages par visite, évolution par rapport à la période précédente (en %).
- Graphique visiteurs et vues par jour (SVG ou bibliothèque légère chargée uniquement dans l'admin).
- Tableaux : pages les plus vues, sources (LinkedIn, Google, direct, WhatsApp…), pays, appareils, langues.
- Lien « Voir aussi Vercel Analytics » vers le tableau de bord Vercel.
- Mention claire : « Statistiques anonymes, sans cookie. »

### Politique de confidentialité (FR/EN)
Mesure d'audience interne sans cookie, IP non conservée, empreinte anonyme renouvelée chaque jour, données agrégées, conservation 13 mois, en plus de Vercel Web Analytics.

---

## Vérifications pour chaque sujet
- npm run build sans erreur, JS initial ≤ 93,5 Ko gzip.
- Tests fonctionnels décrits dans le sujet, à 390, 768 et 1280 px.
- Lighthouse mobile de l'accueil (1 chauffe + 5 en cache vide) : Performance médiane ≥ 90, Accessibilité 100, CLS < 0,05.
- Commits en français, git status propre, push, Preview Ready.
- Fusion dans main seulement si tout est vert ; sinon s'arrêter et montrer les résultats.
- Récapitulatif court avec ce que l'utilisateur doit faire lui-même (SQL à exécuter, variables Vercel à ajouter, tests).
