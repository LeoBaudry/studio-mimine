# Studio Mimine — consignes pour Claude

Site vitrine de Studio Mimine, petit studio de communication **fictif** (on dit « studio », jamais « agence ») (projet étudiant SAÉ 501, BUT MMI, IUT de Montbéliard). Objectif : site soigné, très animé. Équipe de 3, sous Windows, VS Code + Chrome. Langue du site et des commentaires : français.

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

## Layout et menu

- **Commits** : l'équipe commite à la main, ne jamais committer.
- Direction : **simplicité**. Une seule couleur de fond (`mimine-black`) sur tout le site, chartreuse (`mimine-acid`) en accent rare, peu de texte. Photos réelles de Mimine dans `src/assets/mimine/`, nommées `mimine-1`, `mimine-2`… (originaux JPG/PNG/WebP, ≤ 2400 px, numéro suivant pour une nouvelle photo), affichées avec `<Photo>` (`src/components/Photo.astro` : `<Picture>` AVIF + WebP, plusieurs largeurs, toujours donner `sizes`) et appelées par nom via `photo('mimine-5')` (`src/data/photos.ts`, qui contient aussi la liste `MIMINOTHEQUE` avec les `alt`). Jamais de `<img>` en dur pour une photo, pas de dither.
- Polices : DM Sans (titres/texte) et DM Mono (labels, `font-mono`), auto-hébergées via `@fontsource` (importées dans BaseLayout).
- Layout vertical simple : `<main id="main">` > sections de la page > `<Footer>`. Le scroll horizontal a été abandonné.
- Animations disponibles (`data-anim`) : `split`, `reveal` (masque de bas en haut), `photo` (cadre dévoilé par masque + parallaxe de la photo dedans), `parallax` (+ `data-speed`, `data-start`), `words` (mots allumés au scroll), `rise` (lettres qui montent) ; `[data-stack]` (sections empilées : la suivante monte par-dessus la précédente) ; `[data-bend]` sur une `<img>` (arrive du bas courbée, se redresse au centre, WebGL `three/scenes/bend.ts` via `<div data-three="bend">`) ; `[data-snap]` (calage Lenis sur la section) ; `[data-trail]` + `[data-trail-layer]` + `[data-trail-img]` (traînée d'images en volet) ; `[data-cursor-zone]` + `[data-cursor-badge]` (badge qui suit le curseur) ; `[data-zoom-cursor]` (loupe qui suit la souris au survol des `[data-zoom]`, souris uniquement) ; `[data-top-logo]` (logo masqué dès le premier scroll) ; `[data-bubble]` (easter egg : bulle accrochée au macaron après 7 s sans clic) ; `[data-error]` (404 : Mimine en ASCII animé sur canvas depuis la photo, spot acide à la souris ou au doigt ; 404 immobile). Page nue (ni menu, logo ni footer) : `<BaseLayout bare>`. Réglages en haut de chaque fichier.
- Ton « pas IA » : titres de section descriptifs, précédés de la moustache du logo (`<SectionTitle>`), sans numéros, sans tiret cadratin, sans formules creuses, sans enchaînement de phrases courtes (« On dessine. On code. »), qui fait très IA. Vocabulaire : toujours « Mimine » (jamais « la chatte »), jamais de risographie ni de « fait main / print d'abord » : ne pas inventer de méthode ou de matériel au studio.
- Menu : `src/components/Nav/` (`Nav.astro`, `nav.ts` avec réglages `ANIM` en haut, `pages.ts`). Persistant ; `initNav()` une fois, `resetNav()` sur page-load. Navigation depuis le menu : `navigate(href, { info: SKIP_CURTAIN })` pour ne pas jouer le rideau.
- Animations du menu : uniquement `transform` (les `clipPath`/`zIndex` sur `<main>` sont posés instantanément sous les bandes, jamais animés).
- **Jamais de fondu (opacity) pour faire apparaître ou disparaître quoi que ce soit**, nulle part sur le site, y compris en mouvement réduit (là : apparition instantanée). Entrées et sorties : masque (`clip-path`, ou texte qui monte dans un parent `overflow-hidden`), `scale` depuis une origine, `translate`. Une opacité fixe en CSS (texte atténué `opacity-60`) reste permise, pas son animation. Seule exception voulue : le fond sombre derrière une photo agrandie de la Miminothèque (`photo-zoom.ts`).
- SEO : `BaseLayout` pose titre, `description` (à donner pour chaque page), canonical, Open Graph / Twitter (`image`, défaut `/og.jpg`), icônes, manifest, JSON-LD ; `noindex` pour la 404. Domaine dans `site` (`astro.config.mjs`). `/sitemap.xml` et `/robots.txt` sont générés (`src/pages/*.ts`). Icônes et `og.jpg` : `node scripts/generate-icons.mjs`.
