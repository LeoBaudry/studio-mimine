import { gsap } from '@/scripts/gsap';
import { getLenis } from '@/scripts/lenis';
import type { AnimationInit } from './types';

/* ------------------------------ Réglages ------------------------------ */
const ZOOM = {
  /** place maximale occupée par la photo agrandie (part de l'écran) */
  maxWidth: 0.9,
  maxHeight: 0.86,
  open: { duration: 0.7, ease: 'expo.inOut' },
  close: { duration: 0.55, ease: 'expo.inOut' },
  /** fond derrière la photo */
  backdrop: 'rgb(29 27 24 / 0.92)',
};
/* ---------------------------------------------------------------------- */

/**
 * [data-zoom] (bouton contenant une <img>) : au clic, la photo quitte la grille et
 * s'agrandit au centre de l'écran (uniquement transform), sur un fond sombre. Clic
 * n'importe où ou Échap : elle retourne à sa place. Scroll bloqué pendant ce temps.
 * Reduced motion : ouverture et fermeture sans animation.
 */
export const initPhotoZoom: AnimationInit = (scope, { reduceMotion }) => {
  const buttons = [...scope.querySelectorAll<HTMLElement>('[data-zoom]')];
  if (buttons.length === 0) return;

  let current: {
    button: HTMLElement;
    thumb: HTMLImageElement;
    layer: HTMLElement;
    photo: HTMLImageElement;
  } | null = null;
  const timing = (open: boolean) =>
    reduceMotion ? { duration: 0 } : open ? ZOOM.open : ZOOM.close;

  /** décalage + échelle qui posent la grande photo sur la miniature */
  const toThumb = (thumb: HTMLImageElement, photo: HTMLImageElement) => {
    const from = thumb.getBoundingClientRect();
    const to = photo.getBoundingClientRect();
    return { x: from.left - to.left, y: from.top - to.top, scale: from.width / to.width };
  };

  const close = () => {
    if (!current) return;
    const { button, thumb, layer, photo } = current;
    current = null;
    document.removeEventListener('keydown', onKey);
    gsap.to(layer, { backgroundColor: 'rgb(29 27 24 / 0)', ...timing(false) });
    gsap.to(photo, {
      ...toThumb(thumb, photo),
      ...timing(false),
      onComplete: () => {
        thumb.style.visibility = '';
        layer.remove();
        getLenis()?.start();
        button.focus();
      },
    });
  };

  const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close();

  const open = (button: HTMLElement) => {
    const thumb = button.querySelector('img');
    if (current || !thumb) return;

    // Taille finale : la photo entière, la plus grande possible dans l'écran.
    const ratio = thumb.naturalWidth / thumb.naturalHeight || 1;
    const width = Math.min(
      window.innerWidth * ZOOM.maxWidth,
      window.innerHeight * ZOOM.maxHeight * ratio,
    );

    const layer = document.createElement('div');
    layer.setAttribute('role', 'dialog');
    layer.setAttribute('aria-modal', 'true');
    layer.setAttribute('aria-label', thumb.alt);
    layer.tabIndex = -1;
    layer.style.cssText = `position:fixed;inset:0;z-index:150;display:grid;place-items:center;cursor:zoom-out;background:${ZOOM.backdrop.replace(/[\d.]+\)$/, '0)')}`;
    const photo = thumb.cloneNode() as HTMLImageElement;
    photo.removeAttribute('loading');
    photo.style.cssText = `width:${width}px;height:auto;border-radius:3px;transform-origin:0 0`;
    layer.appendChild(photo);
    document.body.appendChild(layer);

    current = { button, thumb, layer, photo };
    getLenis()?.stop();
    thumb.style.visibility = 'hidden';
    layer.addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    layer.focus();

    gsap.to(layer, { backgroundColor: ZOOM.backdrop, ...timing(true) });
    gsap.fromTo(photo, toThumb(thumb, photo), { x: 0, y: 0, scale: 1, ...timing(true) });
  };

  const handlers = buttons.map((button) => {
    const onClick = () => open(button);
    button.addEventListener('click', onClick);
    return () => button.removeEventListener('click', onClick);
  });

  return () => {
    handlers.forEach((remove) => remove());
    document.removeEventListener('keydown', onKey);
    if (current) {
      current.thumb.style.visibility = '';
      current.layer.remove();
      current = null;
      getLenis()?.start();
    }
  };
};
