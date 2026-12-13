/**
 * Transition de page GSAP branchée sur les événements de ClientRouter :
 * - astro:before-preparation : le volet noir monte du bas et couvre l'écran PENDANT le
 *   chargement de la page suivante (on enveloppe event.loader) ;
 * - astro:page-load : app.ts appelle revealPage(), le volet repart par le haut.
 * Chargement complet sans préloader (adresse tapée dans la barre) : le navigateur quitte
 * la page sans que le site puisse l'animer ; le volet couvre donc déjà la nouvelle page
 * (CSS, html.no-preloader) et ne joue que sa sortie.
 * Parallaxe : la page qui part remonte moins vite que le volet qui la couvre, la page
 * qui arrive monte depuis un peu plus bas pendant que le volet s'en va. La tête de
 * Mimine au centre glisse aussi moins vite que le volet.
 * Les animations natives de view transitions sont coupées (transition:animate="none").
 * Uniquement transform, jamais de fondu.
 */
import { gsap, ScrollTrigger } from '@/scripts/gsap';
import { prefersReducedMotion } from '@/scripts/motion';

/* ------------------------------ Réglages ------------------------------ */
const TRANSITION = {
  cover: { duration: 0.75, ease: 'expo.inOut' },
  reveal: { duration: 0.85, ease: 'expo.inOut' },
  /** parallaxe des pages : décalage de la page qui part / qui arrive (part de l'écran) */
  page: 0.3,
  /** parallaxe : retard de la tête sur le volet (part de la hauteur d'écran) */
  parallax: 0.4,
};
/* ---------------------------------------------------------------------- */

/** info à passer à navigate() pour ne pas jouer le rideau (ex. le menu a sa propre transition) */
export const SKIP_CURTAIN = 'skip-curtain';

let covered = false;

const parts = () => {
  const el = document.getElementById('page-transition');
  return { el, face: el?.querySelector<HTMLElement>('[data-transition-face]') ?? null };
};

/** Décalage de la tête (px) : à l'opposé du volet, pour qu'elle bouge moins vite. */
const lag = (direction: 1 | -1) => direction * TRANSITION.parallax * window.innerHeight;

const getMain = () => document.getElementById('main');

/**
 * Sections épinglées (position fixed) : une fois <main> transformé, « fixed » se repère
 * sur <main> et plus sur l'écran. On les recale là où elles sont vues (même astuce que
 * le menu, propriété CSS translate). La page part ensuite : rien à remettre.
 */
function holdPinned(main: HTMLElement) {
  const visibleTop = -main.getBoundingClientRect().top;
  ScrollTrigger.getAll()
    .map((trigger) => trigger.pin)
    .filter((pin): pin is HTMLElement => !!pin && getComputedStyle(pin).position === 'fixed')
    .forEach((pin) => (pin.style.translate = `0 ${visibleTop}px`));
}

function coverPage(): Promise<void> {
  const { el, face } = parts();
  if (!el) return Promise.resolve();
  covered = true;
  const main = getMain();
  if (main) {
    holdPinned(main);
    gsap.to(main, {
      y: -TRANSITION.page * window.innerHeight,
      ...TRANSITION.cover,
      overwrite: true,
    });
  }
  gsap.fromTo(face, { y: lag(-1) }, { y: 0, ...TRANSITION.cover, overwrite: true });
  return new Promise((resolve) => {
    gsap.fromTo(
      el,
      { yPercent: 100 },
      { yPercent: 0, ...TRANSITION.cover, overwrite: true, onComplete: resolve },
    );
  });
}

export function revealPage() {
  const { el, face } = parts();
  if (!el || !covered) return;
  covered = false;
  const main = getMain();
  if (main)
    gsap.fromTo(
      main,
      { y: TRANSITION.page * window.innerHeight },
      {
        y: 0,
        ...TRANSITION.reveal,
        overwrite: true,
        clearProps: 'transform',
        // Positions de scroll mesurées pendant le décalage : on les recalcule, page posée.
        onComplete: () => ScrollTrigger.refresh(),
      },
    );
  gsap.to(face, { y: lag(1), ...TRANSITION.reveal, overwrite: true });
  gsap.to(el, {
    yPercent: -100,
    ...TRANSITION.reveal,
    overwrite: true,
    onComplete: () => {
      gsap.set(el, { yPercent: 100 }); // prêt pour la prochaine fois, sous l'écran
      gsap.set(face, { y: 0 });
    },
  });
}

export function setupPageTransition() {
  // Reprend l'état initial du CSS en yPercent pour GSAP : sous l'écran, ou en place si
  // la page arrive par un chargement complet sans préloader (voir global.css).
  const { el } = parts();
  if (el) {
    covered =
      document.documentElement.classList.contains('no-preloader') && !prefersReducedMotion();
    gsap.set(el, { y: 0, yPercent: covered ? 0 : 100 });
  }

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
