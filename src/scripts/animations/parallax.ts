import { gsap } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/** <div data-anim="parallax" data-speed="-20"> : décalage lié au scroll (yPercent). */
export const initParallax: AnimationInit = (scope, { reduceMotion }) => {
  if (reduceMotion) return;

  scope.querySelectorAll<HTMLElement>('[data-anim="parallax"]').forEach((el) => {
    gsap.to(el, {
      yPercent: Number(el.dataset.speed ?? -20),
      ease: 'none',
      scrollTrigger: {
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
  });
};
