import { gsap, SplitText } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/* ------------------------------ Réglages ------------------------------ */
const LINES = {
  duration: 1.1,
  ease: 'expo.out',
  /** décalage entre deux lignes (s) */
  stagger: 0.08,
  /** déclenchement : quand le haut du texte atteint 88 % de l'écran */
  start: 'top 88%',
};
/* ---------------------------------------------------------------------- */

/**
 * [data-anim="lines"] : chaque ligne monte depuis le bas à travers un masque
 * (la ligne est invisible tant qu'elle est sous sa fente). Re-découpe au resize.
 */
export const initLines: AnimationInit = (scope, { reduceMotion }) => {
  if (reduceMotion) return;

  scope.querySelectorAll<HTMLElement>('[data-anim="lines"]').forEach((el) => {
    gsap.set(el, { visibility: 'visible' });
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, {
          yPercent: 100,
          duration: LINES.duration,
          ease: LINES.ease,
          stagger: LINES.stagger,
          scrollTrigger: { trigger: el, start: LINES.start, toggleActions: 'play none none none' },
        }),
    });
  });
};
