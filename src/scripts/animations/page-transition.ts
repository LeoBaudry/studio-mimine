/**
 * Transition de page GSAP branchée sur les événements de ClientRouter :
 * - astro:before-preparation : le rideau couvre l'écran PENDANT le chargement
 *   de la page suivante (on enveloppe event.loader) ;
 * - astro:page-load : app.ts appelle revealPage() pour retirer le rideau.
 * Les animations natives de view transitions sont coupées (transition:animate="none").
 */
import { gsap } from '@/scripts/gsap';
import { prefersReducedMotion } from '@/scripts/motion';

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
    if (prefersReducedMotion()) return;
    const originalLoader = event.loader;
    event.loader = async () => {
      await Promise.all([coverPage(), originalLoader()]);
    };
  });
}
