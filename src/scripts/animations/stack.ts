import { gsap, ScrollTrigger } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/* ------------------------------ Réglages ------------------------------ */
const STACK = {
  /** largeur de départ de la section qui monte (1 = pleine largeur) */
  fromScaleX: 0.86,
  /** opacité finale du voile noir posé sur la section recouverte */
  dimTo: 0.75,
};
/* ---------------------------------------------------------------------- */

/**
 * <section data-stack> : chaque section monte depuis le bas par-dessus la précédente,
 * d'abord plus étroite puis pleine largeur. La précédente reste épinglée et s'assombrit
 * sous un voile noir (elle reste opaque : rien ne transparaît derrière).
 * Épinglage en position fixed (fluide même en scroll natif : clavier, clic molette).
 * Le menu recale ces sections quand il réduit <main> (voir Nav/nav.ts).
 */
export const initStack: AnimationInit = (scope, { reduceMotion }) => {
  if (reduceMotion) return;

  const sections = [...scope.querySelectorAll<HTMLElement>('[data-stack]')];
  sections.forEach((section, i) => gsap.set(section, { position: 'relative', zIndex: i + 1 }));

  // Ce qui suit la dernière section empilée (rangées, footer…) passe au-dessus de la
  // pile. Sinon, quand cette dernière section est plus courte que l'écran (mobile),
  // la section épinglée derrière reste visible sous elle et recouvre la suite.
  const followers: HTMLElement[] = [];
  let next = sections.at(-1)?.nextElementSibling;
  while (next instanceof HTMLElement) {
    followers.push(next);
    next = next.nextElementSibling;
  }
  followers.forEach((el) => {
    if (getComputedStyle(el).position === 'static') gsap.set(el, { position: 'relative' });
    gsap.set(el, { zIndex: sections.length + 1 });
  });

  const veils: HTMLElement[] = [];

  sections.slice(1).forEach((next, i) => {
    const prev = sections[i]!;

    // La précédente reste en place pendant que la suivante la recouvre.
    ScrollTrigger.create({
      trigger: prev,
      start: () => (prev.offsetHeight < window.innerHeight ? 'top top' : 'bottom bottom'),
      endTrigger: next,
      end: 'top top',
      pin: true,
      pinSpacing: false,
      invalidateOnRefresh: true,
    });

    const range = { trigger: next, start: 'top bottom', end: 'top top', scrub: true };
    gsap.fromTo(
      next,
      { scaleX: STACK.fromScaleX, transformOrigin: '50% 0%' },
      { scaleX: 1, ease: 'power2.out', scrollTrigger: range },
    );

    const veil = document.createElement('div');
    veil.setAttribute('aria-hidden', 'true');
    veil.style.cssText =
      'position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;z-index:50';
    prev.appendChild(veil);
    veils.push(veil);
    gsap.to(veil, { opacity: STACK.dimTo, ease: 'none', scrollTrigger: range });
  });

  return () => veils.forEach((veil) => veil.remove());
};
