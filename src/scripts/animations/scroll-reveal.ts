import { gsap } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/* ------------------------------ Réglages ------------------------------ */
const REVEAL = {
  /** montée pendant le dévoilement (px) : légère, le masque fait l'essentiel */
  y: 24,
  duration: 1.1,
  ease: 'expo.out',
  start: 'top 88%',
};
/* ---------------------------------------------------------------------- */

/**
 * <div data-anim="reveal"> : quand l'élément entre dans l'écran, un masque (clip-path)
 * le dévoile de bas en haut pendant qu'il monte un peu. Jamais de fondu. Joué une
 * fois ; le masque est retiré à la fin (il couperait les survols, les contours…).
 */
export const initScrollReveals: AnimationInit = (scope, { reduceMotion }) => {
  if (reduceMotion) return;

  scope.querySelectorAll<HTMLElement>('[data-anim="reveal"]').forEach((el) => {
    gsap.fromTo(
      el,
      { clipPath: 'inset(100% 0% 0% 0%)', y: REVEAL.y },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        y: 0,
        duration: REVEAL.duration,
        ease: REVEAL.ease,
        clearProps: 'clipPath,transform',
        scrollTrigger: { trigger: el, start: REVEAL.start, once: true },
      },
    );
  });
};
