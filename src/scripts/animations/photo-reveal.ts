import { gsap } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/* ------------------------------ Réglages ------------------------------ */
const PHOTO = {
  /** dévoilement : le cadre s'ouvre de bas en haut en montant à peine (px) */
  y: 24,
  reveal: { duration: 1.2, ease: 'expo.out' },
  start: 'top 92%',
  /** la photo démarre un peu plus grande dans son cadre et se pose (fin du dévoilement) */
  fromScale: 1.5,
  /** parallaxe : la photo glisse dans son cadre au scroll (% de sa hauteur, ±) */
  parallax: 13,
  /** marge de zoom pour que la parallaxe ne découvre jamais les bords du cadre
   * (au moins 1 + 2 × parallax / 100) */
  scale: 1.3,
};
/* ---------------------------------------------------------------------- */

/**
 * [data-anim="photo"] : cadre (overflow caché) contenant une <img>.
 * Entrée : le cadre se dévoile par un masque (clip-path) de bas en haut, la photo se
 * pose en se réduisant. Ensuite : parallaxe de la photo dans son cadre. Jamais de fondu.
 */
export const initPhotoReveal: AnimationInit = (scope, { reduceMotion }) => {
  if (reduceMotion) return;

  scope.querySelectorAll<HTMLElement>('[data-anim="photo"]').forEach((frame) => {
    const img = frame.querySelector('img');
    if (!img) return;

    gsap
      .timeline({ scrollTrigger: { trigger: frame, start: PHOTO.start, once: true } })
      .fromTo(
        frame,
        { clipPath: 'inset(100% 0% 0% 0%)', y: PHOTO.y },
        { clipPath: 'inset(0% 0% 0% 0%)', y: 0, ...PHOTO.reveal, clearProps: 'clipPath,transform' },
      )
      .fromTo(img, { scale: PHOTO.fromScale }, { scale: PHOTO.scale, ...PHOTO.reveal }, 0);

    gsap.fromTo(
      img,
      { yPercent: -PHOTO.parallax },
      {
        yPercent: PHOTO.parallax,
        ease: 'none',
        scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });
};
