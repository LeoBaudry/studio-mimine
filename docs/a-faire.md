# Ce qu'il reste à faire

Liste de reprise, à finir vite. Les pages Accueil, Studio et Services sont validées.

## Photos de Mimine (nouvelles photos en webp)

- Les déposer dans `public/img/mimine/` (optimisées, ~1200 à 2400 px de large selon l'usage).
- **Miminothèque** : les ajouter au tableau `photos` de `src/pages/miminotheque.astro`, avec
  un `alt` descriptif pour chacune. La page n'a que 5 photos aujourd'hui.
- **Rangées des services** (Accueil + Services) : si on change les images de `SERVICES`
  dans `src/data/fake.ts`, régler leur `position` pour que la tête de Mimine reste entière
  en desktop (les photos portrait sont coupées en bande horizontale).
- Éventuellement : traînée d'images de la section Mimine sur l'accueil (`trail` dans
  `src/pages/index.astro`).

## Pages à finir

- **Contact** : relire les textes, vérifier le rendu en mobile, et le tampon « Copié ! »
  (agrandi, pas revu à l'écran). Formulaire volontairement non branché.
- **Miminothèque** : relire l'intro, vérifier l'agrandissement des photos en mobile.
- **Mentions légales** : encore la première version. La passer au style du site
  (`PageIntro`) et compléter le contenu légal : éditeur, hébergeur, crédits photos, mention
  du projet étudiant SAÉ 501.
- **Page 404** : n'existe pas encore. Idée : Mimine a fait tomber la page de la table, avec
  un bouton pour revenir à l'accueil (voir `docs/easter-eggs.md`).

## À vérifier à l'écran

- Page Studio : les deux CTA centrés (« Voir ce qu'on fait », « Ouvrir la Miminothèque »).
- Transition de page (volet acide avec Mimine) en mobile.

## Plus tard / en ligne

- Easter eggs : `docs/easter-eggs.md` (la bulle « Miaou » sur le macaron est retenue).
- Tests en HTTPS sur téléphone (parallaxe au gyroscope) : `docs/a-tester-en-ligne.md`.
- Avant de rendre : `npm run check && npm run lint && npm run format:check`.
