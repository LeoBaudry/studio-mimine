import { gsap, SplitText } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/** <p data-anim="words"> : les mots s'allument un à un au fil du scroll. */
export const initWordsReveal: AnimationInit = (scope, { reduceMotion }) => {
  if (reduceMotion) return;

  scope.querySelectorAll<HTMLElement>('[data-anim="words"]').forEach((el) => {
    SplitText.create(el, {
      type: 'words',
      autoSplit: true,
      onSplit: (self) =>
        gsap.fromTo(
          self.words,
          { opacity: 0.15 },
          {
            opacity: 1,
            stagger: 0.1,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
          },
        ),
    });
  });
};
