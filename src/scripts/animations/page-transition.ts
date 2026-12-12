/**
 * Transition de page GSAP branchée sur les événements de ClientRouter :
 * - astro:before-preparation : le rideau couvre l'écran PENDANT le chargement
 *   de la page suivante (on enveloppe event.loader) ;
 * - astro:page-load : app.ts appelle revealPage() pour retirer le rideau.
 * Les animations natives de view transitions sont coupées (transition:animate="none").
 */
import { gsap } from '@/scripts/gsap';
import { prefersReducedMotion } from '@/scripts/motion';

/** info à passer à navigate() pour ne pas jouer le rideau (ex. le menu a sa propre transition) */
export const SKIP_CURTAIN = 'skip-curtain';

let covered = false;

const curtain = () => document.getElementById('page-transition');

function coverPage(): Promise<void> {
  const el = curtain();
  if (!el) return Promise.resolve();
  covered = true;
  return new Promise((resolve) => {
    gsap.to(el, {
      scaleY: 1,
      transformOrigin: 'bottom',
      duration: 0.6,
      ease: 'expo.inOut',
      overwrite: true,
      onComplete: resolve,
    });
  });
}

export function revealPage() {
  const el = curtain();
  if (!el || !covered) return;
  covered = false;
  gsap.to(el, {
    scaleY: 0,
    transformOrigin: 'top',
    duration: 0.7,
    ease: 'expo.inOut',
    overwrite: true,
  });
}

export function setupPageTransition() {
  document.addEventListener('astro:before-preparation', (event) => {
    // Pas de rideau : animations réduites, menu (a sa propre transition), retour/avance navigateur
    if (
      prefersReducedMotion() ||
      event.info === SKIP_CURTAIN ||
      event.navigationType === 'traverse'
    )
      return;
    const originalLoader = event.loader;
    event.loader = async () => {
      await Promise.all([coverPage(), originalLoader()]);
    };
  });
}
