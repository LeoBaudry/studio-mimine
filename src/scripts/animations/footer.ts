import { gsap } from '@/scripts/gsap';
import { getLenis } from '@/scripts/lenis';
import type { AnimationInit } from './types';

/* ------------------------------ Réglages ------------------------------ */
const FOOTER = {
  /** arrivée du footer sous la page (% de l'écran) : -100 = immobile, la page glisse
   * au-dessus et découvre d'abord le bas de la photo ; 0 = scroll classique, le haut
   * arrive en premier ; entre les deux = parallaxe (le footer monte, mais plus lentement) */
  revealFrom: -50,
  /** parallaxe de la photo dans le footer pendant l'arrivée (% de sa hauteur, max ±15) */
  imageFrom: -10,
  /** taille finale de la grande phrase + CTA (desktop / mobile) */
  heroScale: 0.55,
  heroScaleMobile: 0.85,
  /** taille finale du CTA : il rétrécit moins que la phrase (desktop / mobile) */
  ctaScale: 0.9,
  ctaScaleMobile: 1,
  /** espace final entre le bas de la phrase (CTA) et le haut du panneau (px, desktop / mobile) */
  heroGap: 96,
  heroGapMobile: 24,
  /** durée du retour en haut de page depuis la tête de Mimine (s) */
  toTop: 1.6,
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
  // Tête de Mimine sur l'accueil : remonte en haut de la page (ailleurs, simple lien vers /).
  const home = scope.querySelector<HTMLElement>('[data-footer-home="top"]');
  const toTop = (event: Event) => {
    event.preventDefault();
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { duration: FOOTER.toTop });
    else window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };
  home?.addEventListener('click', toTop);

  const cleanup = () => home?.removeEventListener('click', toTop);
  if (reduceMotion) return cleanup;

  scope.querySelectorAll<HTMLElement>('[data-footer]').forEach((footer) => {
    const stage = footer.querySelector<HTMLElement>('[data-footer-stage]');
    const image = footer.querySelector<HTMLElement>('[data-footer-image]');
    const hero = footer.querySelector<HTMLElement>('[data-footer-hero]');
    const panel = footer.querySelector<HTMLElement>('[data-footer-panel]');
    if (!stage || !image || !hero || !panel) return;

    // 1. Arrivée : la scène monte moins vite que la page (le footer coupe ce qui dépasse
    // en haut, overflow: clip, la page semble glisser au-dessus), et la photo glisse
    // encore un peu dans la scène pour un second plan de profondeur.
    const arrival = { trigger: footer, start: 'top bottom', end: 'top top', scrub: true };
    gsap.fromTo(
      stage,
      { yPercent: FOOTER.revealFrom },
      { yPercent: 0, ease: 'none', scrollTrigger: arrival },
    );
    gsap.fromTo(
      image,
      { yPercent: FOOTER.imageFrom },
      { yPercent: 0, ease: 'none', scrollTrigger: { ...arrival } },
    );

    // 2. Zone collante : la phrase rapetisse, le panneau monte.
    const scale = isDesktop ? FOOTER.heroScale : FOOTER.heroScaleMobile;
    const gap = isDesktop ? FOOTER.heroGap : FOOTER.heroGapMobile;
    const cta = hero.querySelector<HTMLElement>('a');
    const ctaScale = isDesktop ? FOOTER.ctaScale : FOOTER.ctaScaleMobile;
    // Hauteur finale de la phrase + CTA (le CTA, en dernier, garde une taille à part).
    const finalHeight = () => {
      const ctaHeight = cta?.offsetHeight ?? 0;
      return (hero.offsetHeight - ctaHeight) * scale + ctaHeight * ctaScale;
    };
    gsap
      .timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: footer,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
        },
      })
      .to(
        hero,
        {
          scale,
          // La phrase finit posée juste au-dessus du panneau (position finale de celui-ci).
          y: () => panel.offsetTop - gap - hero.offsetTop - finalHeight(),
          transformOrigin: '50% 0%',
        },
        0,
      )
      // Le CTA compense la réduction de la phrase (échelle relative au parent).
      .to(cta, { scale: ctaScale / scale, transformOrigin: '50% 0%' }, 0)
      .fromTo(panel, { yPercent: 115 }, { yPercent: 0, ease: 'power2.out' }, 0)
      .to(image, { scale: FOOTER.imageZoom }, 0);
  });

  return cleanup;
};
