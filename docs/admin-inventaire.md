# Inventaire admin (étape 0)

Aucun écran public n'est concerné. L'admin et la connexion sont hors du chunk d'entrée.

## Écrans

- `/connexion` (`Login.vue`) : carte sombre, lueur bleue, bouton hérité de `.button`.
- `/admin` et `/admin/:section` (`Admin.vue`) : une seule page pour Profil, Réglages, Services, Chiffres clés, Projets, Affiches, Vidéos, Catégories, Compétences, Certificats, Témoignages, Réseaux.
- Pas de tableau de bord, pas de page de réinitialisation de mot de passe.

## Ancien thème encore utilisé

- `App.vue` : si la route n'est pas publique, classe `.is-legacy`, ancien header (logo « Portfolio », recherche, bouton bleu), menu `.mobile-nav`, bouton `.scroll-top-btn`, footer avec `.footer-shimmer` et `.footer-social-pill`.
- `styles.css` : variables slate et bleu `#0f172a` / `#3b82f6`, `.pulse-glow`, `.glow-text`, `.neon-border`.
- `Login.vue` : fond `#0f172a`, accent `#3b82f6`.
- `Admin.vue` : texte `#e2e8f0`, champs `#0f172a`, onglets qui passent à la ligne.

## Logique à conserver

- Garde de route, `is_admin`, `adminApi.js`, compression WebP, bucket `media`.
- Profil et réglages sont des lignes uniques, mais l'écran montre encore la liste, le tri et la dépublication.
- La boîte de suppression est un `<dialog>` dont le nom peut rester vide.
