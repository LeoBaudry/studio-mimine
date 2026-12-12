import { gsap } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/* ------------------------------ Réglages ------------------------------ */
const BADGE = {
  /** temps de rattrapage du curseur (s) */
  follow: 0.5,
  /** espace entre deux lettres (unités du viewBox) */
  gap: 0.6,
  /**
   * Tour complet de chaque lettre, de la dernière à la première (façon chargement
   * Windows). Stagger court + ease douce : les lettres s'écartent sans se chevaucher.
   */
  spin: { duration: 1.6, ease: 'power2.inOut', stagger: 0.015 },
  /** pause entre deux tours, phrase posée en haut de la pastille (s) */
  pause: 1.8,
};
/* ---------------------------------------------------------------------- */

/**
 * [data-cursor-zone] > [data-cursor-badge] : le badge (centré par défaut) suit le
 * curseur dans la zone. Autour, chaque lettre [data-cursor-char] (un textPath par
 * lettre sur un cercle) : la phrase repose centrée en haut de la pastille, puis les
 * lettres font chacune un tour rapide, l'une après l'autre, et reviennent à leur place.
 */
export const initCursorBadge: AnimationInit = (scope, { reduceMotion }) => {
  if (reduceMotion) return;

  const cleanups: (() => void)[] = [];

  scope.querySelectorAll<HTMLElement>('[data-cursor-zone]').forEach((zone) => {
    const badge = zone.querySelector<HTMLElement>('[data-cursor-badge]');
    const chars = [...zone.querySelectorAll<SVGTextPathElement>('[data-cursor-char]')];
    if (!badge) return;

    if (chars.length) {
      const path = zone.querySelector<SVGPathElement>('path[id]');
      // Le chemin fait deux tours : un tour = la moitié de sa longueur.
      const circle = (path?.getTotalLength() ?? 477) / 2;

      // Position de chaque lettre dans la phrase (largeurs réelles mesurées).
      let acc = 0;
      const base = chars.map((char) => {
        const offset = acc;
        acc += char.getComputedTextLength() + BADGE.gap;
        return offset;
      });

      // Phrase centrée sur le haut du cercle (le chemin part de 9 h, sens horaire).
      const start = circle / 4 - acc / 2;
      const extra = chars.map(() => ({ value: 0 }));

      const render = () =>
        chars.forEach((char, i) => {
          const offset = (((start + base[i]! + extra[i]!.value) % circle) + circle) % circle;
          char.setAttribute('startOffset', offset.toFixed(2));
        });
      render();

      // Un tour complet = retour à la même place : la boucle ne saute pas.
      gsap.to(extra, {
        value: circle,
        duration: BADGE.spin.duration,
        ease: BADGE.spin.ease,
        stagger: { each: BADGE.spin.stagger, from: 'end' },
        repeat: -1,
        repeatDelay: BADGE.pause,
        delay: 0.8,
      });
      gsap.ticker.add(render);
      cleanups.push(() => gsap.ticker.remove(render));
    }

    if (!window.matchMedia('(pointer: fine)').matches) return;
    const toX = gsap.quickTo(badge, 'x', { duration: BADGE.follow, ease: 'power3.out' });
    const toY = gsap.quickTo(badge, 'y', { duration: BADGE.follow, ease: 'power3.out' });

    // Le badge est centré en CSS : on le décale de (curseur - centre de la zone).
    const onMove = (event: PointerEvent) => {
      const rect = zone.getBoundingClientRect();
      toX(event.clientX - rect.left - rect.width / 2);
      toY(event.clientY - rect.top - rect.height / 2);
    };
    const onLeave = () => {
      toX(0);
      toY(0);
    };

    zone.addEventListener('pointermove', onMove);
    zone.addEventListener('pointerleave', onLeave);
    cleanups.push(() => {
      zone.removeEventListener('pointermove', onMove);
      zone.removeEventListener('pointerleave', onLeave);
    });
  });

  return () => cleanups.forEach((cleanup) => cleanup());
};
