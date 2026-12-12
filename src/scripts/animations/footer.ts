import { gsap } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/* ------------------------------ Réglages ------------------------------ */
const FOOTER = {
  /** parallaxe de la photo pendant l'arrivée du footer (% de sa hauteur) */
  imageFrom: -12,
  /** taille finale de la grande phrase + CTA */
  heroScale: 0.55,
  /** remontée de la phrase (% de sa hauteur) */
  heroY: -45,
  /** mobile : la phrase remonte moins (le panneau est moins haut) */
  heroYMobile: -10,
  /** zoom de la photo pendant la montée du panneau */
  imageZoom: 1.08,
};
/* ---------------------------------------------------------------------- */

/**
 * [data-footer] : la photo glisse pendant l'arrivée, puis (zone collante) la phrase
 * [data-footer-hero] rapetisse et le panneau [data-footer-panel] monte depuis le bas.
 * Sans animation : panneau visible d'office.
 */
export const initFooter: AnimationInit = (scope, { reduceMotion, isDesktop }) => {
  if (reduceMotion) return;

  scope.querySelectorAll<HTMLElement>('[data-footer]').forEach((footer) => {
    const image = footer.querySelector('[data-footer-image]');
    const hero = footer.querySelector('[data-footer-hero]');
    const panel = footer.querySelector('[data-footer-panel]');
    if (!image || !hero || !panel) return;

    // 1. Arrivée : la photo descend moins vite que la page.
    gsap.fromTo(
      image,
      { yPercent: FOOTER.imageFrom },
      {
        yPercent: 0,
        ease: 'none',
        scrollTrigger: { trigger: footer, start: 'top bottom', end: 'top top', scrub: true },
      },
    );

    // 2. Zone collante : la phrase rapetisse, le panneau monte.
    gsap
      .timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: footer, start: 'top top', end: 'bottom bottom', scrub: true },
      })
      .to(hero, { scale: FOOTER.heroScale, yPercent: isDesktop ? FOOTER.heroY : FOOTER.heroYMobile, transformOrigin: '50% 0%' }, 0)
      .fromTo(panel, { yPercent: 115 }, { yPercent: 0, ease: 'power2.out' }, 0)
      .to(image, { scale: FOOTER.imageZoom }, 0);
  });
};
