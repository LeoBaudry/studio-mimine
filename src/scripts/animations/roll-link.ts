import { gsap, SplitText } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/* ------------------------------ Réglages ------------------------------ */
const ROLL = {
  /** roulement des lettres */
  text: { duration: 0.42, ease: 'power3.inOut', stagger: 0.022 },
  /** écart des crochets [ ] au survol (em) */
  bracket: { spread: 0.35, duration: 0.42, ease: 'power3.inOut' },
};
/* ---------------------------------------------------------------------- */

/**
 * [data-roll-link] (composant RollLink) : au survol (souris) ou au focus clavier, les
 * lettres roulent vers le haut (le texte sort par le haut, une copie arrive par le
 * bas) et les crochets s'écartent. En sortie, nouveau roulement vers le haut (le texte
 * d'origine revient par le bas) et les crochets se resserrent.
 * Une animation commencée va toujours jusqu'au bout : si le survol change pendant
 * qu'elle joue, l'animation suivante attend la fin (rien ne casse si on va vite).
 * Reduced motion : aucun effet.
 */
export const initRollLinks: AnimationInit = (scope, { reduceMotion }) => {
  if (reduceMotion) return;
  const cleanups: (() => void)[] = [];

  scope.querySelectorAll<HTMLElement>('[data-roll-link]').forEach((link) => {
    const brackets = [...link.querySelectorAll<HTMLElement>('[data-roll-bracket]')];
    // Flèche : visible à 0, sort à droite (100) ; la copie attend à gauche (-100).
    const arrow = link.querySelector<SVGElement>('[data-roll-arrow="main"]');
    const arrowCopy = link.querySelector<SVGElement>('[data-roll-arrow="copy"]');
    if (arrowCopy) gsap.set(arrowCopy, { xPercent: -100 });
    const text = link.querySelector<HTMLElement>('[data-roll-text]');
    const copy = link.querySelector<HTMLElement>('[data-roll-copy]');
    if (!text || !copy) return;

    // Original : visible à 0, sorti en haut à -100, en attente en bas à 100.
    // Copie (posée sous la ligne) : visible à -100, sortie à -200, en attente à 0.
    const original = SplitText.create(text, { type: 'chars' });
    const twin = SplitText.create(copy, { type: 'chars' });
    cleanups.push(() => (original.revert(), twin.revert()));

    const { spread: spreadEm, ...bracketTiming } = ROLL.bracket;
    const spread = () => spreadEm * parseFloat(getComputedStyle(link).fontSize);
    const { stagger, ...timing } = ROLL.text;

    let wanted = false; // état demandé (survolé ou non)
    let shown = false; // état atteint
    let running: gsap.core.Timeline | null = null;

    const play = () => {
      if (running || wanted === shown) return;
      const toHover = wanted;
      const [outgoing, outTo, incoming, inFrom, inTo] = toHover
        ? [original.chars, -100, twin.chars, 0, -100]
        : [twin.chars, -200, original.chars, 100, 0];

      gsap.set(incoming, { yPercent: inFrom });
      running = gsap
        .timeline({
          onComplete: () => {
            shown = toHover;
            running = null;
            play(); // le survol a changé pendant l'animation : on enchaîne
          },
        })
        .to(outgoing, { yPercent: outTo, ...timing, stagger }, 0)
        .to(incoming, { yPercent: inTo, ...timing, stagger }, 0);
      if (brackets.length)
        running.to(
          brackets,
          { x: (i) => (toHover ? (i === 0 ? -1 : 1) * spread() : 0), ...bracketTiming },
          0,
        );
      if (arrow && arrowCopy) {
        // La flèche visible sort à droite, l'autre arrive par la gauche.
        const [leaving, coming] = toHover ? [arrow, arrowCopy] : [arrowCopy, arrow];
        running
          .fromTo(coming, { xPercent: -100 }, { xPercent: 0, ...timing }, 0)
          .to(leaving, { xPercent: 100, ...timing }, 0);
      }
      if (!toHover) running.set(twin.chars, { yPercent: 0 }); // copie remise en attente
    };

    const set = (hover: boolean) => {
      wanted = hover;
      play();
    };

    // Survol souris + focus clavier (pas le toucher : pas de survol sur mobile).
    const enter = (event: PointerEvent) => event.pointerType === 'mouse' && set(true);
    const leave = (event: PointerEvent) => event.pointerType === 'mouse' && set(false);
    const focus = () => link.matches(':focus-visible') && set(true);
    const blur = () => set(false);
    link.addEventListener('pointerenter', enter);
    link.addEventListener('pointerleave', leave);
    link.addEventListener('focus', focus);
    link.addEventListener('blur', blur);
    cleanups.push(() => {
      running?.kill();
      link.removeEventListener('pointerenter', enter);
      link.removeEventListener('pointerleave', leave);
      link.removeEventListener('focus', focus);
      link.removeEventListener('blur', blur);
    });
  });

  return () => cleanups.forEach((cleanup) => cleanup());
};
