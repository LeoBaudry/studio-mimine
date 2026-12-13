import { gsap } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/* ------------------------------ Réglages ------------------------------ */
const DONE = {
  /** l'indicateur « Copié » monte dans sa fente… */
  in: { duration: 0.5, ease: 'expo.out' },
  /** …reste visible ce temps (s)… */
  hold: 1.4,
  /** …puis ressort par le haut */
  out: { duration: 0.4, ease: 'expo.in' },
};
/* ---------------------------------------------------------------------- */

/**
 * [data-copy="texte"] : copie le texte dans le presse-papiers, puis un petit indicateur
 * [data-copy-done] (couleur de marque) monte dans sa fente à côté du bouton et ressort.
 * Un message [data-copy-status] (aria-live) annonce la copie aux lecteurs d'écran.
 * Mouvement réduit : l'indicateur apparaît et disparaît d'un coup.
 */
export const initCopy: AnimationInit = (scope, { reduceMotion }) => {
  const cleanups: (() => void)[] = [];

  scope.querySelectorAll<HTMLElement>('[data-copy]').forEach((button) => {
    const box = button.parentElement;
    const done = box?.querySelector<HTMLElement>('[data-copy-done]');
    const status = box?.querySelector<HTMLElement>('[data-copy-status]');
    // y: 0 : remplace le transform en ligne (position de départ sans JS) par yPercent seul
    if (done) gsap.set(done, { y: 0, yPercent: 110 });

    const onClick = async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy ?? '');
      } catch {
        return; // presse-papiers refusé : rien à annoncer
      }
      if (status) status.textContent = 'Adresse copiée';
      if (!done) return;
      if (reduceMotion) {
        gsap
          .timeline({ overwrite: true })
          .set(done, { yPercent: 0 })
          .set(done, { yPercent: 110 }, DONE.hold);
        return;
      }
      gsap
        .timeline({ overwrite: true })
        .fromTo(done, { yPercent: 110 }, { yPercent: 0, ...DONE.in })
        .to(done, { yPercent: -110, ...DONE.out }, `+=${DONE.hold}`)
        .set(done, { yPercent: 110 });
    };
    button.addEventListener('click', onClick);
    cleanups.push(() => button.removeEventListener('click', onClick));
  });

  return () => cleanups.forEach((cleanup) => cleanup());
};
