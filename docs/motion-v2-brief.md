# Brief motion-v2 — fait foi

> Ce fichier est la référence de la branche `motion-v2`. Le lire EN ENTIER avant de coder et le relire avant chaque commit. Quand une valeur du code diffère de ce brief, c'est le brief qui gagne. La partie 2 (ajustements A à G) remplace les consignes correspondantes de la partie 1. La partie 3 liste les écarts constatés au dernier contrôle.

---

## Partie 1 — Brief principal (issu des mesures)

### CONTEXTE
Portfolio Vue 3 + Vite (portfolio-statique). GSAP et Lenis sont déjà installés et chargés après le premier affichage (chunks projectDeck, cursorBadge, ScrollTrigger). Travaille sur une branche dédiée « motion-v2 » créée depuis main. NE FUSIONNE JAMAIS dans main.
Objectif : enrichir les mécaniques de mouvement à partir de valeurs mesurées sur un site de référence, réimplémentées avec MON code et MON identité. Ne copie aucun code ni visuel externe. N'utilise ni GSAP Draggable ni InertiaPlugin : garde ma gestion des pointeurs (attachProjectDeck) et utilise gsap.to / gsap.quickTo / gsap.ticker.

### IDENTITÉ (obligatoire)
- Accent #0D7251 (jamais d'orange), encre #15130F, papier #F6F3EE.
- Polices : Geist (texte), Fraunces italique (mots d'emphase), Geist Mono (étiquettes).
- Easing de base : cubic-bezier(.16,1,.3,1) (« expo.out » côté GSAP). Exceptions où une physique différente est spécifiée : elastic, power2/power3.inOut.

### CONTRAINTES GLOBALES
- Tout le code de mouvement se charge après le premier affichage (import() dynamique déclenché par requestIdleCallback, avec setTimeout(…, 1200) en repli). Le JS initial public reste sous 100 Ko compressés : pas de nouvelle dépendance dans le bundle initial. Vérifie avec le rapport de build.
- Aucun saut de mise en page : transform et opacity uniquement, dimensions réservées, pas de changement de police ou de largeur au survol.
- Aucune animation ne masque un contenu déjà visible au chargement. Les apparitions ne concernent que ce qui entre dans l'écran ; le hero part de son état final si le JS arrive tard.
- prefers-reduced-motion: reduce : aucune translation ni rotation ni boucle. Les états changent instantanément ou par un fondu d'opacité ≤ 150 ms. Pas de grain animé, pas de secousse au repos.
- Accessibilité : clavier complet, focus visible, aria-live sur la pile, contraste AA (texte #F6F3EE sur #0D7251 OK ; vérifie chaque combinaison).

### 1) ProjectDeck.vue + projectDeck.(js|ts) : la pile (priorité absolue)
Poses (sur la carte, transform-origin 50% 50%) :
- Pose 0 : scale 1, rot 0, y 0. Pose 1 : scale .95, rot −2°, yPercent −4, voile .22. Pose 2 : scale .9, rot 2.5°, yPercent −8, voile .4. Cartes suivantes : scale .85, yPercent −8, opacité 0, cachées (visibility hidden), inertes.
- Le « voile » est un calque .deck-shade (#15130F, opacité animée) au-dessus du contenu de la carte.
- Remplace les transitions CSS de .card par des tweens GSAP : changement de pose en 0.75 s expo.out, sans décalage, z-index réattribué immédiatement.

a) Survol à la souris (hover: hover, pointer: fine) : éventail des cartes de derrière. Pose 1 → xPercent −9, yPercent 1, rot −6° ; pose 2 → xPercent 9, yPercent 2, rot 6.5°. 0.9 s expo.out à l'entrée, 0.8 s à la sortie. La carte du dessus ne bouge pas.

b) Appui long (AJOUT PROPRE, non issu de la référence) : après 180 ms d'appui sans mouvement > 4 px, la carte du dessus passe à scale 1.03 et son ombre de 0 18px 40px rgba(21,19,15,.16) à 0 34px 70px −20px rgba(21,19,15,.32), en 0.35 s expo.out. Au relâchement ou au début du glisser, retour en 0.4 s. Anime l'ombre sur un pseudo-élément (opacité), jamais box-shadow image par image.

c) Glisser :
- Démarrage à 4 px de mouvement (souris) ; au doigt, verrouillage d'axe à 8 px : si |dy| > |dx|, on rend la main au scroll natif ; sinon setPointerCapture.
- touch-action: pan-y sur les cartes.
- x suit le pointeur ; y suit à 0.2 × dy (souris uniquement, 0 au doigt).
- rotation = clamp(−40, 40, x × 0.06). Elle dépend de la DISTANCE et non de la vitesse : supprime tout calcul basé sur la vitesse qui laisse la carte inclinée quand le doigt s'arrête.
- Cartes de derrière : n = min(1, |x| / (0.6 × largeur)). La carte de pose 1 s'interpole vers la pose 0 : scale .95 + .05n, rot −2 × (1 − n), yPercent −4 × (1 − n), voile .22 × (1 − n). Mise à jour avec gsap.set dans le même rAF.
- Vitesse : moyenne des échantillons des 100 dernières ms (px/s), pas seulement le dernier écart.

d) Relâché sous le seuil : retour x 0, y 0, rot 0 en elastic.out(1, 0.6) sur 1 s (environ 15 % de dépassement attendu) ; cartes de derrière vers leurs poses (éventail si survol actif) en 0.9 s expo.out.

e) Lancer si |x| > 0.3 × largeur OU |vx| > 800 px/s dans le même sens que x :
- z-index au-dessus de tout ; cible x = hors écran + 80 px du côté du lancer ; rotation recalculée à chaque image = clamp(±40, x × 0.06).
- Par vitesse : durée = clamp(0.3, 0.8, distance restante / |vx|), power2.out, y += vy × 0.1.
- Par distance : 0.45 s power2.out.
- À l'arrivée : la carte part au fond (x 0, y 0, cachée), puis reprend sa pose (0.5 s si visible, sinon instantané). En parallèle, les autres cartes avancent d'un rang en 0.75 s expo.out ; la nouvelle carte de pose 2 arrive de scale .85 / opacité 0.
- navigator.vibrate(8) au doigt seulement, dans un try.

f) Flèches et clavier :
- « Suivant » : la carte sort à gauche, x = −(bord droit + 80), y −24, rotation recalculée (plafond 40°), 0.6 s power3.inOut.
- « Précédent » : la dernière carte revient depuis x = −(bord droit + 80), y −24, rot −24°, vers 0, en 0.85 s expo.out.
- Flèches gauche/droite quand la pile a le focus (tabindex 0, role="group", aria-roledescription="carrousel", aria-label="Projets").
- Boutons de 44 px minimum avec aria-label.
- aria-live="polite" annonce « {Titre}, {n} sur {total} » 450 ms après chaque changement.
- Le contenu des cartes cachées est inert / aria-hidden.

g) Secousse au repos : 1.2 s après l'apparition, puis toutes les 7 s : x −28 / rot −2.2° (0.42 s power2.out), x +20 / rot 1.4° (0.5 s power2.inOut), retour par elastic.out(1, 0.5) en 1 s.
- Pause si survol, glisser, focus dans la pile, pile hors écran (IntersectionObserver), document.hidden ou saveData.
- Arrêt définitif après le premier lancer (sessionStorage « mk_deck_swiped »).
- Une pilule « GLISSER » (Geist Mono, #0D7251) apparaît sous la pile avec la première secousse (y 8→0, 0.6 s expo.out) et disparaît après le premier lancer (y 0→8, opacité 0, 0.4 s power2.in).

h) Entrée de la pile (seulement si la pile n'est pas visible au premier affichage ; sinon état final direct) : cartes depuis y = min(50vh, 480 px), rotations [−14, 10, −6]°, vers leurs poses en 1.1 s expo.out, décalage .08.

Mouvement réduit : pas de glisser animé. Changements de carte par fondu d'opacité 150 ms, pas d'éventail ni de secousse ; flèches et clavier restent fonctionnels.

### 2) CursorBadge.vue + cursorBadge.(js|ts)
- Uniquement si (hover: hover) and (pointer: fine) et mouvement non réduit. Masque le curseur natif uniquement au-dessus des zones data-cursor, pas sur toute la page.
- Rond de 88 px, fond #0D7251, texte #F6F3EE en Geist Mono 11 px, interlettrage .1em, centré avec xPercent/yPercent −50.
- Suivi : gsap.quickTo(x et y, 0.5 s, power3) (équivalent mesuré : lerp ≈ 0.13–0.16 par image à 60 i/s).
- Apparition : scale 0→1 en 0.5 s expo.out ; disparition : scale 0 en 0.3 s power3.out. Plus d'opacité instantanée.
- Point de 10 px (#F6F3EE, mix-blend-mode: difference), suivi en quickTo 0.18 s power3 :
  - masqué (scale 0) quand le rond est affiché ;
  - scale 4 au-dessus des liens et boutons (0.45 s expo.out) ;
  - à l'appui : scale 0.7 (ou 3 au-dessus d'un lien) en 0.15 s ; au relâchement : retour à l'état précédent en 0.3 s expo.out.
- Pendant l'appui sur la pile, le rond passe à scale .9 (0.2 s) : ajout propre, cohérent avec le soulèvement.
- Libellés FR/EN (GLISSER/DRAG, VOIR/VIEW, OUVRIR/OPEN). Masquer au scroll.
- aria-hidden sur le rond et le point ; aucune information portée uniquement par le curseur.

### 3) PublicFooter.vue : nom « Mawaki Assiki »
Mécanique équivalente mais adaptée :
- Structure : découpe en lettres, chaque lettre dans un masque (display inline-block ; overflow hidden sur la ligne ; padding-bottom .1em et margin-bottom −.1em pour ne pas couper les jambages). Le texte complet est dans un span sr-only ; les lettres sont aria-hidden. Aucun aria-label sur un <p>.
- Apparition : quand le haut du nom atteint 95 % de l'écran (ScrollTrigger une fois, ou IntersectionObserver), yPercent 120→0 en 1.2 s expo.out, décalage .04 de gauche à droite.
- Parallaxe : aucune (voir ajustement E).
- Survol à la souris : rayon R = largeur de la ligne / 5 ; d = écart horizontal entre le curseur et le centre de la lettre ; i = max(0, 1 − |d|/R) ; a = i²(3 − 2i).
  - y = −a × 0.18 × hauteur de lettre ;
  - skewX = −(d/R) × i × 14° (origine bas centre) ;
  - la lettre la plus proche (a > .9) prend la couleur #0D7251 (transition de couleur 0.3 s, aucun changement de largeur ni de police) ;
  - gsap.quickTo sur y et skewX, 0.6 s power3.out ; à la sortie du pointeur, tout revient à 0.
- Au doigt : la lettre touchée saute de −0.22 × hauteur, skewX aléatoire ±8°, retour après 0.16 s.
- Mouvement réduit : pas d'apparition ni de survol.
- Logo texte du header « Mawaki Assiki » : au survol, roulement vertical du texte (doublon dans un masque de 1.2em, translateY −100 % en 0.6 s cubic-bezier(.16,1,.3,1)), sans changement de largeur. Au focus clavier aussi.

### 4) Autres effets, du plus visible au moins visible
a) SectionHeader.vue : titres découpés en mots masqués, yPercent 115→0, rot 4→0, 1.2 s expo.out, décalage .035, déclenchement à 88 % de l'écran, une fois. Le mot en Fraunces italique arrive en dernier avec 0.1 s de délai.
b) Compteurs : voir ajustement D.
c) Bandeau de logos/technologies : 38 px/s via gsap.ticker, lissage 0.08 vers la vitesse cible ; arrêt progressif au survol et au focus ; boost lié au scroll min(|v|/150, 8) amorti ×0.94 par image ; sens selon le scroll ; bords en fondu (mask-image 8 %) ; pause hors écran.
d) Boutons pilules : fond qui monte depuis le bas (::before, translateY 101 %→0, 0.6 s, cubic-bezier(.16,1,.3,1)), flèche à 45° en 0.5 s, :active scale .97 en 0.15 s.
e) Effet magnétique sur le CTA principal et le bouton WhatsApp : décalage = écart × 0.35, elastic.out(1, 0.35), 0.8 s, souris uniquement.
f) Bouton WhatsApp : voir ajustement C.
g) Navigation : pastille #15130F qui glisse (x et largeur) vers le lien survolé ou focalisé en 0.5 s expo.out ; disparition 0.3 s.
h) Grain : voir ajustement A.

### VÉRIFICATIONS (obligatoires, dans cet ordre)
1. npm run build : 0 erreur. Taille compressée de chaque chunk. JS initial public ≤ 93,5 Ko gzip.
2. Tests à 390, 768 et 1280 px : pile (survol, appui long, glisser lent droite puis gauche, relâché sous le seuil, lancer rapide, flèches, clavier, annonces aria-live), curseur, nom du footer, titres.
3. Test au doigt : défilement vertical sur la pile = la page défile ; glisser horizontal > 8 px = la carte bouge ; aucun clic fantôme après un glisser.
4. prefers-reduced-motion : tout reste utilisable, sans mouvement.
5. Lighthouse mobile, 5 passages en cache vide : Performance médiane ≥ 90, Accessibilité 100, CLS < 0,05. Tableau des 5 résultats.
6. Push de motion-v2, Preview Vercel, lien. NE PAS FUSIONNER dans main.

---

## Partie 2 — Ajustements prioritaires A à G (remplacent les consignes correspondantes)

A. Grain : PAS de calque fixed sur toute la page. Grain uniquement sur les zones à fond encre (section « En chiffres » et footer), via un pseudo-élément de la section, opacité .05 à .07. Animé en 6 paliers par seconde seulement sur desktop ; statique sous 768 px et en pointer: coarse ; supprimé en mouvement réduit.

B. Secousse au repos : maximum 3 secousses par session (compteur dans sessionStorage), puis arrêt définitif, en plus des conditions d'arrêt existantes. Pile hors écran = arrêt.

C. Onde du bouton WhatsApp : 3 cycles après l'apparition du bouton, puis arrêt. Elle reprend une seule fois au survol. Coupée en mouvement réduit.

D. Compteurs : chiffres de la section sombre « En chiffres » (table stats), pas du hero. Animation à l'entrée dans l'écran, une fois ; si la section est déjà visible au chargement, valeur finale.

E. Footer (PublicFooter.vue) :
- CTA rond ≥ 200 px sur desktop, libellé « Démarrer » + flèche ; au survol, flèche qui tourne + scale 1.04.
- Icônes sociales espacées de 10 à 12 px.
- Copyright et liens légaux sur la même ligne de base (flex, align-items: baseline) ; empilés sur mobile, au-dessus de la barre de navigation mobile.
- Pas de parallaxe qui ferait passer du contenu sous la barre mobile.

F. Pile, robustesse :
- Après un glisser, aucun clic ne doit ouvrir l'étude de cas (seuil 4 px, souris et doigt).
- Une seule carte paysage : pas de glisser ni de flèches. Aucune : visuel de repli propre, jamais un cadre vide.
- Première image en fetchpriority high, les autres en lazy, dimensions réservées.

G. Vérifications : rapport de build avec les chunks du premier affichage ; JS initial ≤ 93,5 Ko gzip ; checklist de gestes iPhone pour l'utilisateur.

---

## Partie 3 — Écarts constatés au dernier contrôle (à corriger)

1. Pile : cartes de derrière non interpolées pendant le glisser ; seuils de lancer à 110 px / 0,65 px/ms au lieu de 0.3 × largeur / 800 px/s ; sortie à rotation fixe 18° au lieu de clamp(±40, x × 0.06) avec durée selon la vitesse ; réorganisation en transition CSS 450 ms au lieu de GSAP 0.75 s expo.out ; éventail appliqué au repos au lieu des poses de repos ; appui long absent ; secousse à ±1,5° au lieu des valeurs de 1g ; pilule « GLISSER » absente ; vitesse non moyennée sur 100 ms.
2. Curseur : 96 px au lieu de 88 ; apparition et disparition en scale absentes à vérifier ; point en mix-blend-mode difference absent ; scale .9 pendant l'appui absent.
3. Nom du footer : simple inclinaison propagée au lieu de la vague de proximité (smoothstep, y et skewX, lettre la plus proche en accent) ; saut au toucher absent ; apparition en 0.9 s power3.out au lieu de 1.2 s expo.out ; aria-label interdit sur le <p> (Accessibilité 96).
4. Section 4 : contrôler et compléter a, c, d, e et g.

Après correction : tableau de contrôle (fait / valeur réellement implémentée), build, un commit par point, push, Preview Ready, Lighthouse mobile 5 passages en cache vide (Accessibilité 100 attendue). Ne pas fusionner.
