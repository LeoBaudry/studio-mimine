import { gsap, ScrollTrigger } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/** [data-top-logo] : disparaît au premier scroll, réapparaît tout en haut de la page. */
export const initTopLogo: AnimationInit = (scope, { reduceMotion }) => {
  const el = scope.querySelector<HTMLElement>('[data-top-logo]');
  if (!el) return;

  ScrollTrigger.create({
    start: 10,
    // au-delà du bas de page, sinon le logo réapparaît une fois tout en bas
    end: () => ScrollTrigger.maxScroll(window) + 100,
    onToggle: ({ isActive }) =>
      gsap.to(el, {
        autoAlpha: isActive ? 0 : 1,
        y: isActive && !reduceMotion ? -16 : 0,
        duration: reduceMotion ? 0.2 : 0.6,
        ease: 'expo.out',
        overwrite: true,
      }),
  });
};
