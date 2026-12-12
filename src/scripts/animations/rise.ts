import { gsap, SplitText } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/** <p data-anim="rise"> : les lettres montent depuis une fente quand l'élément arrive. */
export const initRise: AnimationInit = (scope, { reduceMotion }) => {
  if (reduceMotion) return;

  scope.querySelectorAll<HTMLElement>('[data-anim="rise"]').forEach((el) => {
    SplitText.create(el, {
      type: 'chars',
      mask: 'chars',
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.chars, {
          yPercent: 100,
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.05,
          scrollTrigger: { trigger: el, start: 'top 95%', toggleActions: 'play none none reverse' },
        }),
    });
  });
};
