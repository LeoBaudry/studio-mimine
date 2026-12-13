import { gsap } from '@/scripts/gsap';
import { getLenis } from '@/scripts/lenis';
import type { AnimationInit } from './types';

/* ------------------------------ Réglages ------------------------------ */
const ZOOM = {
  /** place maximale occupée par la photo agrandie (part de l'écran) */
  maxWidth: 0.9,
  maxHeight: 0.92,
  open: { duration: 0.7, ease: 'expo.inOut' },
  close: { duration: 0.55, ease: 'expo.inOut' },
  /** fond derrière la photo : il s'assombrit en fondu (seule exception à la règle « pas de
   * fondu », voulue par l'équipe) */
  backdrop: 'rgb(29 27 24 / 0.94)',
  /** bouton de fermeture (en haut à gauche) : arrive en grandissant depuis son centre */
  button: { in: { duration: 0.5, ease: 'back.out(2)', delay: 0.3 }, out: { duration: 0.2 } },
};
/* ---------------------------------------------------------------------- */

/**
 * [data-zoom] (bouton contenant une <img>) : au clic, la photo quitte la grille et
 * s'agrandit au centre de l'écran (uniquement transform), sur un fond sombre. Croix en
 * haut à gauche, clic n'importe où ou Échap : elle retourne à sa place. Scroll bloqué pendant ce temps.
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

  /** décalage + échelle qui posent la grande photo sur la miniature (son cadre : la
   * photo y est agrandie et décalée par la parallaxe, cf. photo-reveal.ts) */
  const toThumb = (frame: HTMLElement, photo: HTMLImageElement) => {
    const from = frame.getBoundingClientRect();
    const to = photo.getBoundingClientRect();
    return { x: from.left - to.left, y: from.top - to.top, scale: from.width / to.width };
  };

  const close = () => {
    if (!current) return;
    const { button, thumb, layer, photo } = current;
    current = null;
    document.removeEventListener('keydown', onKey);
    const backdrop = layer.firstElementChild as HTMLElement;
    gsap.to(backdrop, { opacity: 0, ...timing(false) });
    const cross = layer.querySelector('button');
    if (cross) gsap.to(cross, { scale: 0, ...(reduceMotion ? { duration: 0 } : ZOOM.button.out) });
    gsap.to(photo, {
      ...toThumb(button, photo),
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
    layer.style.cssText =
      'position:fixed;inset:0;z-index:150;display:grid;place-items:center;cursor:zoom-out';
    const backdrop = document.createElement('div');
    backdrop.style.cssText = `position:absolute;inset:0;background:${ZOOM.backdrop}`;
    layer.appendChild(backdrop);
    const photo = thumb.cloneNode() as HTMLImageElement;
    photo.removeAttribute('loading');
    // La copie garde le srcset de la vignette : on annonce sa vraie largeur pour que le
    // navigateur charge un fichier assez grand.
    photo.sizes = `${Math.ceil(width)}px`;
    photo.style.cssText = `position:relative;width:${width}px;height:auto;border-radius:1px;transform-origin:0 0`;
    layer.appendChild(photo);
    // Croix de fermeture (le clic remonte au calque, qui ferme)
    const cross = document.createElement('button');
    cross.type = 'button';
    cross.setAttribute('aria-label', 'Fermer la photo');
    cross.className =
      'absolute top-4 left-4 z-10 grid size-12 cursor-pointer place-items-center rounded-[3px] bg-mimine-acid text-mimine-black md:top-6 md:left-6';
    cross.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" class="size-6" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    layer.appendChild(cross);
    document.body.appendChild(layer);

    current = { button, thumb, layer, photo };
    getLenis()?.stop();
    thumb.style.visibility = 'hidden';
    layer.addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    layer.focus();

    gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, ...timing(true) });
    gsap.fromTo(photo, toThumb(button, photo), { x: 0, y: 0, scale: 1, ...timing(true) });
    gsap.fromTo(
      cross,
      { scale: 0 },
      { scale: 1, ...(reduceMotion ? { duration: 0 } : ZOOM.button.in) },
    );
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
