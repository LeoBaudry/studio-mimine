import { gsap } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/**
 * <div data-anim="parallax" data-speed="20" data-start="top top"> :
 * décalage (yPercent) lié au scroll, déclenché par le parent de l'élément.
 */
export const initParallax: AnimationInit = (scope, { reduceMotion }) => {
  if (reduceMotion) return;

  scope.querySelectorAll<HTMLElement>('[data-anim="parallax"]').forEach((el) => {
    gsap.to(el, {
      yPercent: Number(el.dataset.speed ?? -20),
      ease: 'none',
      scrollTrigger: {
        trigger: el.parentElement ?? el,
        start: el.dataset.start ?? 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
  });
};
