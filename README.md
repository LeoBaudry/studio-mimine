# Studio Mimine

Site vitrine de **Studio Mimine**, agence de communication fictive. Projet SAÉ 501, BUT MMI, IUT de Montbéliard.

Stack : Astro 7 · TypeScript strict · Tailwind CSS v4 · GSAP (ScrollTrigger, SplitText) · Lenis · Three.js · transitions `astro:transitions`.

## Installation

Prérequis : **Node.js ≥ 22.23.4** (`node -v` pour vérifier) et Git.

```bash
git clone <url-du-depot>
cd studio-mimine
npm install
npm run dev
```

Le site tourne sur http://localhost:4321.

Dans VS Code, accepter la notification « extensions recommandées » (ou `Ctrl+Maj+P` → _Show Recommended Extensions_).

## Commandes

| Commande               | Rôle                                      |
| ---------------------- | ----------------------------------------- |
| `npm run dev`          | Serveur de développement                  |
| `npm run build`        | Build de production dans `dist/`          |
| `npm run preview`      | Prévisualise le build                     |
| `npm run check`        | Vérification TypeScript / Astro           |
| `npm run lint`         | ESLint (`npm run lint:fix` pour corriger) |
| `npm run format`       | Formate tout le projet avec Prettier      |
| `npm run format:check` | Vérifie le formatage sans modifier        |

## Structure

```
src/
  components/          Composants Astro (PageTransition = rideau de transition)
  layouts/
    BaseLayout.astro   <head>, ClientRouter, polices, chargement de app.ts
  pages/               Une page = une route
  scripts/
    app.ts             Cycle de vie global (navigation ClientRouter)
    gsap.ts            Import unique de GSAP + plugins enregistrés
    lenis.ts           Défilement fluide (instance unique)
    motion.ts          Gestion de prefers-reduced-motion
    animations/        Un fichier par type d'animation (data-anim="…")
    three/             Scènes Three.js chargées à la demande (data-three="…")
  styles/global.css    Tailwind + variables de la charte (@theme)
public/
  fonts/               Polices auto-hébergées (.woff2)
```

## Utiliser les animations

Dans une page, on ajoute simplement un attribut, sans écrire de script :

- `data-anim="split"` : titre animé avec SplitText
- `data-anim="reveal"` : apparition au défilement (ScrollTrigger)
- `data-anim="parallax" data-speed="-20"` : parallaxe
- `<div data-three="nom"></div>` : charge `src/scripts/three/scenes/nom.ts`

Pour créer un nouveau type d'animation : un fichier dans `src/scripts/animations/`, puis l'ajouter au tableau de `animations/index.ts`.
