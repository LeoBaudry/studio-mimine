import { gsap } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/** <div data-anim="reveal"> : fondu + montée quand l'élément entre dans l'écran. */
export const initScrollReveals: AnimationInit = (scope, { reduceMotion }) => {
  if (reduceMotion) return;

  scope.querySelectorAll<HTMLElement>('[data-anim="reveal"]').forEach((el) => {
    gsap.from(el, {
      autoAlpha: 0,
      y: 60,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none reverse',
      },
    });
  });
};
