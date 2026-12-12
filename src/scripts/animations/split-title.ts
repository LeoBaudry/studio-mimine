import { gsap, SplitText } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/** <h1 data-anim="split">…</h1> : apparition ligne par ligne, mot par mot. */
export const initSplitTitles: AnimationInit = (scope, { reduceMotion }) => {
  if (reduceMotion) return;

  scope.querySelectorAll<HTMLElement>('[data-anim="split"]').forEach((el) => {
    gsap.set(el, { visibility: 'visible' });

    SplitText.create(el, {
      type: 'lines, words',
      mask: 'lines',
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.words, {
          yPercent: 110,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.06,
        }),
    });
  });
};
