/**
 * Cycle de vie global du site avec ClientRouter (astro:transitions).
 *
 * Ce module est chargé une seule fois (script bundlé dans BaseLayout) : il ne se
 * relance PAS à chaque navigation. Tout ce qui dépend du contenu de la page doit
 * donc être (ré)initialisé sur `astro:page-load` et nettoyé sur `astro:before-swap`.
 */
import type { TransitionBeforeSwapEvent } from 'astro:transitions/client';
import { ScrollTrigger } from '@/scripts/gsap';
import { getLenis, initLenis, scrollToTop } from '@/scripts/lenis';
import { initPageAnimations, killPageAnimations } from '@/scripts/animations';
import { revealPage, setupPageTransition } from '@/scripts/animations/page-transition';
import { disposeThreeScenes, mountThreeScenes } from '@/scripts/three';
import { initNav, resetNav } from '@/components/Nav/nav';
import { runPreloader } from '@/scripts/preloader';
import { initScrollCat, setScrollCatVisible } from '@/scripts/scroll-cat';
import { greetConsole } from '@/scripts/console';

// --- Une seule fois, au premier chargement -----------------------------------
initLenis();
greetConsole();
setupPageTransition();
initNav();
initScrollCat();

// Préloader : seulement au premier chargement ; les animations de la page attendent sa sortie.
let preloading: Promise<void> | null = runPreloader();
// Scroll bloqué pendant le préloader : Lenis stoppé tout de suite (le CSS bloque aussi
// le scroll natif, voir global.css), relancé sur astro:page-load quand il sort.
getLenis()?.stop();

// --- À chaque page (premier chargement compris) ------------------------------
document.addEventListener('astro:page-load', async () => {
  if (preloading) {
    await preloading;
    preloading = null;
    getLenis()?.start();
  }
  getLenis()?.resize();
  initPageAnimations();
  void mountThreeScenes();
  resetNav();
  revealPage();
  setScrollCatVisible(true);

  ScrollTrigger.refresh();
  // Les polices peuvent changer la hauteur des blocs : on recalcule une fois chargées.
  void document.fonts.ready.then(() => ScrollTrigger.refresh());
});

// --- Dès qu'une navigation commence : la scrollbar sort -----------------------
document.addEventListener('astro:before-preparation', () => setScrollCatVisible(false));

// --- Avant de remplacer l'ancienne page par la nouvelle ----------------------
document.addEventListener('astro:before-swap', (event: TransitionBeforeSwapEvent) => {
  getLenis()?.start(); // le menu a pu stopper Lenis (sinon le scroll en haut est bloqué)
  killPageAnimations();
  disposeThreeScenes();

  // ClientRouter remplace les attributs de <html> : on conserve nos classes
  // (`js` pour le CSS anti-flash, `lenis*` pour le CSS de Lenis).
  const keep = [...document.documentElement.classList].filter(
    (name) => name === 'js' || name.startsWith('lenis'),
  );
  event.newDocument.documentElement.classList.add(...keep);
  // Le préloader ne sert qu'au premier chargement.
  event.newDocument.querySelector('[data-preloader]')?.remove();

  // Retour/avance du navigateur : Astro restaure la position, on n'y touche pas.
  if (event.navigationType !== 'traverse') scrollToTop();
});
