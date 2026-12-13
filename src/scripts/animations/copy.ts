import { gsap } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/* ------------------------------ Réglages ------------------------------ */
const STAMP = {
  /** le tampon tombe sur la page : taille et inclinaison de départ / d'arrivée */
  fromScale: 1.8,
  rotation: -8,
  in: { duration: 0.35, ease: 'expo.in' },
  /** temps pendant lequel il reste visible (s) */
  hold: 1.2,
  out: { duration: 0.4, ease: 'power2.out' },
};
/* ---------------------------------------------------------------------- */

/**
 * [data-copy="texte"] : copie le texte dans le presse-papiers, puis un tampon
 * [data-copy-stamp] « Copié ! » vient s'écraser par-dessus et repart. Un message
 * [data-copy-status] (aria-live) annonce la copie aux lecteurs d'écran.
 */
export const initCopy: AnimationInit = (scope, { reduceMotion }) => {
  const cleanups: (() => void)[] = [];

  scope.querySelectorAll<HTMLElement>('[data-copy]').forEach((button) => {
    const box = button.parentElement;
    const stamp = box?.querySelector<HTMLElement>('[data-copy-stamp]');
    const status = box?.querySelector<HTMLElement>('[data-copy-status]');
    if (stamp) gsap.set(stamp, { xPercent: -50, yPercent: -50, rotation: STAMP.rotation });

    const onClick = async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy ?? '');
      } catch {
        return; // presse-papiers refusé : rien à annoncer
      }
      if (status) status.textContent = 'Adresse copiée';
      if (!stamp) return;
      if (reduceMotion) {
        gsap.timeline().set(stamp, { opacity: 1 }).set(stamp, { opacity: 0 }, STAMP.hold);
        return;
      }
      gsap
        .timeline({ overwrite: true })
        .fromTo(
          stamp,
          { opacity: 0, scale: STAMP.fromScale },
          { opacity: 1, scale: 1, ...STAMP.in },
        )
        .to(stamp, { opacity: 0, ...STAMP.out }, `+=${STAMP.hold}`);
    };
    button.addEventListener('click', onClick);
    cleanups.push(() => button.removeEventListener('click', onClick));
  });

  return () => cleanups.forEach((cleanup) => cleanup());
};
