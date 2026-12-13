/**
 * Transition de page GSAP branchée sur les événements de ClientRouter :
 * - astro:before-preparation : le volet acide monte et couvre l'écran PENDANT le
 *   chargement de la page suivante (on enveloppe event.loader), avec la tête de
 *   Mimine qui cligne des yeux et le nom de la page d'arrivée ;
 * - astro:page-load : app.ts appelle revealPage(), le volet repart par le haut.
 * Les animations natives de view transitions sont coupées (transition:animate="none").
 * Uniquement transform (et l'échelle des yeux).
 */
import { gsap } from '@/scripts/gsap';
import { prefersReducedMotion } from '@/scripts/motion';
import { NAV_PAGES } from '@/components/Nav/pages';

/* ------------------------------ Réglages ------------------------------ */
const TRANSITION = {
  cover: { duration: 0.7, ease: 'expo.inOut' },
  reveal: { duration: 0.8, ease: 'expo.inOut' },
  /** tête et nom de page : arrivée pendant la montée du volet */
  content: { duration: 0.6, ease: 'expo.out', delay: 0.3 },
  /** clignement des yeux pendant le chargement */
  blink: { close: 0.12, open: 0.2, every: 0.9 },
};

/** Nom affiché pour chaque adresse (menu + pages hors menu). */
const NAMES: Record<string, string> = {
  ...Object.fromEntries(NAV_PAGES.map((page) => [page.href, page.title])),
  '/miminotheque': 'Miminothèque',
  '/mentions-legales': 'Mentions légales',
};
/* ---------------------------------------------------------------------- */

/** info à passer à navigate() pour ne pas jouer le rideau (ex. le menu a sa propre transition) */
export const SKIP_CURTAIN = 'skip-curtain';

let covered = false;
let blink: gsap.core.Timeline | null = null;

const parts = () => {
  const el = document.getElementById('page-transition');
  return {
    el,
    face: el?.querySelector<HTMLElement>('[data-transition-face]') ?? null,
    label: el?.querySelector<HTMLElement>('[data-transition-label]') ?? null,
    eyes: el ? [...el.querySelectorAll<SVGPathElement>('[data-cat-eye]')] : [],
  };
};

function coverPage(to: URL): Promise<void> {
  const { el, face, label, eyes } = parts();
  if (!el) return Promise.resolve();
  covered = true;
  const path = to.pathname.replace(/\/$/, '') || '/';
  if (label) label.textContent = NAMES[path] ?? '';

  // Mimine cligne des yeux tant que la page charge.
  const { close, open, every } = TRANSITION.blink;
  blink?.kill();
  blink = gsap
    .timeline({ repeat: -1, repeatDelay: every, delay: 0.5 })
    .to(eyes, { scaleY: 0.05, transformOrigin: '50% 60%', duration: close, ease: 'power2.in' })
    .to(eyes, { scaleY: 1, duration: open, ease: 'power2.out' });

  gsap.fromTo(
    [face, label],
    { yPercent: 110 },
    { yPercent: 0, ...TRANSITION.content, overwrite: true },
  );
  return new Promise((resolve) => {
    gsap.fromTo(
      el,
      { yPercent: 100 },
      { yPercent: 0, ...TRANSITION.cover, overwrite: true, onComplete: resolve },
    );
  });
}

export function revealPage() {
  const { el, face, label, eyes } = parts();
  if (!el || !covered) return;
  covered = false;
  gsap.to([face, label], {
    yPercent: -60,
    duration: TRANSITION.reveal.duration * 0.8,
    ease: 'expo.in',
    overwrite: true,
  });
  gsap.to(el, {
    yPercent: -100,
    ...TRANSITION.reveal,
    overwrite: true,
    onComplete: () => {
      blink?.kill();
      blink = null;
      gsap.set(eyes, { scaleY: 1 });
      gsap.set(el, { yPercent: 100 }); // prêt pour la prochaine fois, sous l'écran
    },
  });
}

export function setupPageTransition() {
  // Reprend l'état initial inline (translateY(100%)) en yPercent pour GSAP.
  const { el } = parts();
  if (el) gsap.set(el, { y: 0, yPercent: 100 });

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
      await Promise.all([coverPage(event.to), originalLoader()]);
    };
  });
}
