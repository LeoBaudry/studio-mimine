import { gsap } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/* ------------------------------ Réglages ------------------------------ */
const CURSOR = {
  /** suivi de la souris (s) : plus petit = plus nerveux */
  follow: 0.35,
  /** apparition / disparition : la pastille grossit depuis 0 et y retourne */
  show: { duration: 0.45, ease: 'back.out(2)' },
  hide: { duration: 0.3, ease: 'power3.in' },
  /** clic : la pastille s'écrase puis rebondit */
  press: { scale: 0.8, duration: 0.15 },
};
/* ---------------------------------------------------------------------- */

/**
 * [data-zoom-cursor] (pastille « loupe », position fixed) : au survol d'une photo
 * [data-zoom], elle apparaît et suit la souris ; le curseur système est alors masqué
 * (classe `has-zoom-cursor` sur <html>, voir global.css). Uniquement à la souris
 * (pointer: fine) et hors mouvement réduit : sinon le curseur loupe natif reste.
 */
export const initZoomCursor: AnimationInit = (scope, { reduceMotion }) => {
  const cursor = scope.querySelector<HTMLElement>('[data-zoom-cursor]');
  const targets = [...scope.querySelectorAll<HTMLElement>('[data-zoom]')];
  if (!cursor || !targets.length || reduceMotion) return;
  if (!window.matchMedia('(pointer: fine)').matches) return;

  document.documentElement.classList.add('has-zoom-cursor');
  gsap.set(cursor, { xPercent: -50, yPercent: -50, scale: 0 });
  const toX = gsap.quickTo(cursor, 'x', { duration: CURSOR.follow, ease: 'power3' });
  const toY = gsap.quickTo(cursor, 'y', { duration: CURSOR.follow, ease: 'power3' });

  let visible = false;
  const show = (event: PointerEvent) => {
    // Première apparition : on part de la souris, sans glisser depuis le coin.
    if (!visible) {
      gsap.set(cursor, { x: event.clientX, y: event.clientY });
      toX(event.clientX);
      toY(event.clientY);
    }
    visible = true;
    gsap.to(cursor, { scale: 1, ...CURSOR.show, overwrite: 'auto' });
  };
  const hide = () => {
    visible = false;
    gsap.to(cursor, { scale: 0, ...CURSOR.hide, overwrite: 'auto' });
  };
  const onMove = (event: PointerEvent) => {
    toX(event.clientX);
    toY(event.clientY);
  };
  const onDown = () =>
    gsap.to(cursor, {
      scale: CURSOR.press.scale,
      duration: CURSOR.press.duration,
      overwrite: 'auto',
    });

  window.addEventListener('pointermove', onMove);
  const handlers = targets.map((target) => {
    target.addEventListener('pointerenter', show);
    target.addEventListener('pointerleave', hide);
    target.addEventListener('pointerdown', onDown);
    return () => {
      target.removeEventListener('pointerenter', show);
      target.removeEventListener('pointerleave', hide);
      target.removeEventListener('pointerdown', onDown);
    };
  });

  return () => {
    window.removeEventListener('pointermove', onMove);
    handlers.forEach((remove) => remove());
    document.documentElement.classList.remove('has-zoom-cursor');
    gsap.set(cursor, { scale: 0 });
  };
};
