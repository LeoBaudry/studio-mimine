# Studio Mimine — consignes pour Claude

Site vitrine de Studio Mimine, agence de communication **fictive** (projet étudiant SAÉ 501, BUT MMI, IUT de Montbéliard). Objectif : site soigné, très animé. Équipe de 3, sous Windows, VS Code + Chrome. Langue du site et des commentaires : français.

**Design : ne rien inventer.** Pas de couleurs, polices, mise en page ou contenu tant que l'équipe ne les a pas fournis. La charte va dans `@theme` de `src/styles/global.css`.

## Stack (versions à l'initialisation, déc. 2026)

- Astro 7.5 (TypeScript strict, `astro/tsconfigs/strict`), Node ≥ 22.23.4
- TypeScript **6.0.x** épinglé (`~6.0.3`) : la v7 n'est pas encore supportée par typescript-eslint ni @astrojs/check. Ne pas monter en v7 sans vérifier.
- Tailwind CSS 4.3 via `@tailwindcss/vite` dans `astro.config.mjs` (**jamais** `@astrojs/tailwind`). Pas de `tailwind.config.js` : tout est dans le CSS (`@theme`).
- GSAP 3.15 (tous plugins gratuits) — toujours importer depuis `@/scripts/gsap`, jamais `gsap` directement (garantit l'enregistrement de ScrollTrigger et SplitText).
- Lenis 1.3, piloté par `gsap.ticker` (`autoRaf: false`), synchronisé avec `ScrollTrigger.update`.
- Transitions : `<ClientRouter />` de `astro:transitions`. **Pas de BarbaJS.** Animations natives coupées (`transition:animate="none"` sur `<html>`), la transition est faite en GSAP.
- Three.js 0.187 : **jamais** importé dans le bundle global. Seuls les fichiers de `src/scripts/three/scenes/` importent `three`, chargés via `import.meta.glob` (lazy) quand la page contient `[data-three]`.

Alias : `@/*` → `src/*` (`@/components/…`, `@/scripts/…`, `@/styles/…`).

## Règle critique : cycle de vie avec ClientRouter

Les scripts bundlés ne s'exécutent **qu'une fois** ; ils ne se relancent pas aux navigations. Tout passe par `src/scripts/app.ts` :

- **Une fois** : `initLenis()` (instance unique conservée entre pages), `setupPageTransition()`.
- **`astro:page-load`** (aussi au 1er chargement) : `initPageAnimations()`, `mountThreeScenes()`, `revealPage()`, puis `ScrollTrigger.refresh()` (et à nouveau après `document.fonts.ready`).
- **`astro:before-swap`** : `killPageAnimations()` (`gsap.matchMedia().revert()` → tue tweens, SplitText, ScrollTrigger), `disposeThreeScenes()`, report des classes `js` et `lenis*` sur le nouveau `<html>` (ClientRouter écrase les attributs de `<html>`), scroll en haut sauf navigation `traverse` (retour/avance).
- **`astro:before-preparation`** : le rideau GSAP couvre l'écran pendant le chargement (on enveloppe `event.loader`).

Conséquences pour écrire du code :

- Ne **jamais** mettre de logique d'animation dans un `<script>` de page ou de composant : créer une `AnimationInit` dans `src/scripts/animations/` et l'ajouter à `ANIMATIONS` dans `animations/index.ts`. Elle est appelée dans le `matchMedia`, donc nettoyée automatiquement.
- Une animation cherche ses éléments via `scope.querySelectorAll('[data-anim="…"]')`, jamais par sélecteur global hors scope.
- Tout écouteur global ajouté par une page doit être retiré dans `astro:before-swap` (ou via `ctx.add()`/cleanup du matchMedia).
- Une scène Three.js exporte par défaut un `SceneMount` qui renvoie une fonction de nettoyage (dispose géométries, matériaux, renderer, observers, `setAnimationLoop(null)`).
- Éléments persistants entre pages : `transition:persist`.
- Pour animer un élément avec GSAP en `scale`/`transform`, ne pas lui mettre de classe Tailwind `scale-*`/`translate-*`/`rotate-*` (Tailwind v4 utilise les propriétés CSS `scale`/`translate`/`rotate` qui se cumulent avec `transform`).

## Accessibilité du mouvement

`prefers-reduced-motion: reduce` → Lenis détruit, animations non créées (`reduceMotion` passé à chaque `AnimationInit`), pas de rideau de transition, scènes Three.js statiques. Toujours respecter ce paramètre dans les nouvelles animations.

## Conventions

- Formatage : Prettier (+ plugins astro et tailwindcss, tri automatique des classes). Indentation 2 espaces, fins de ligne **LF** (`.editorconfig`, `.gitattributes`).
- Avant de committer : `npm run check && npm run lint && npm run format:check`.
- Shaders GLSL : fichiers `.glsl` importés avec `?raw` dans les scènes.
- Polices auto-hébergées dans `public/fonts/` (`.woff2`), `@font-face` dans `global.css`, preload dans `BaseLayout.astro`.
- Serveur de dev pour un agent : `astro dev --background` (`astro dev stop|status|logs`).
- `src/pages/index.astro` et `src/pages/transition.astro` sont des **pages de test techniques** à remplacer/supprimer.
