# Ce qu'il reste à faire

Liste de reprise, à finir vite. Les pages Accueil, Studio et Services sont validées.

## Photos de Mimine

- Fait : toutes les photos dans `src/assets/mimine/`, renommées `mimine-1` à `mimine-42`, servies en AVIF + WebP par
  `<Photo>`, toutes dans la Miminothèque. **Relire les `alt`** (écrits d'après des vignettes
  carrées) et vérifier que les photos Snapchat n'ont pas d'interface ou de texte incrustés.
- Ajouter une photo : déposer le JPG/PNG dans `src/assets/mimine/` sous le numéro suivant
  (`mimine-43`…), puis l'ajouter à `MIMINOTHEQUE` dans `src/data/photos.ts` (nom + `alt`).
- **Rangées des services** (Accueil + Services) : si on change les images de `SERVICES`
  dans `src/data/fake.ts`, régler leur `position` pour que la tête de Mimine reste entière
  en desktop (les photos portrait sont coupées en bande horizontale).

## Pages à finir

- **Contact** : refaite en écran partagé (photo collante à gauche, texte + formulaire à
  droite). Vérifier le rendu mobile, le tampon « Copié ! » dans la colonne et le logo du
  haut sur la photo. Formulaire volontairement non branché.
- **Miminothèque** : relire l'intro, vérifier l'agrandissement des photos en mobile.
- **Mentions légales** et **page 404** : faites (404 nue, Mimine en ASCII plein écran depuis `mimine-10`,
  « 404 » géant centré, phrase et retour à l'accueil : relire la phrase).

## À vérifier à l'écran

- Page Studio : les deux CTA centrés (« Voir ce qu'on fait », « Ouvrir la Miminothèque »).
- Transition de page (volet noir, tête de Mimine en `mimine-smoke`, parallaxe) en mobile.
- Footer révélé par le dessous avec parallaxe (`revealFrom` dans `footer.ts`), sur toutes
  les pages, surtout après les sections `data-stack` / `data-snap`.
- Menu mobile : cartes verticales en bandeau qui défile, indication « Glisser », lien
  Miminothèque (4 cartes visibles en desktop : vérifier que ça tient).
- Cadrage des 4 photos des rangées Services (`position` dans `fake.ts`).

## Plus tard / en ligne

- Easter eggs : `docs/easter-eggs.md` (la bulle « Miaou » sur le macaron est retenue).
- Tests en HTTPS sur téléphone (parallaxe au gyroscope) : `docs/a-tester-en-ligne.md`.
- Avant de rendre : `npm run check && npm run lint && npm run format:check`.
- SEO : remplacer `site` dans `astro.config.mjs` par le vrai domaine (canonical, aperçus,
  sitemap en dépendent), puis tester l'aperçu d'un lien (ex. opengraph.xyz) une fois en ligne.
