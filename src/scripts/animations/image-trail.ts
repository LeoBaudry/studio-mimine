import { gsap } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/* ------------------------------ Réglages ------------------------------ */
export const TRAIL = {
  /** distance (px) parcourue par la souris entre deux images */
  distance: 110,
  /** délai avant l'apparition (s) */
  delay: 0.12,
  /** nombre max d'images affichées : au-delà, la plus ancienne sort tout de suite */
  max: 14,
  /** temps pendant lequel une image reste en place (s) */
  hold: 1,
  /** apparition : volet qui s'ouvre du bas vers le haut */
  in: { duration: 0.6, ease: 'expo.out' },
  /** disparition : volet qui se referme vers le haut */
  out: { duration: 0.6, ease: 'expo.in' },
  /** au doigt : appui tenu (s) avant de semer des images ; avant, un glissé fait défiler
   *  la page normalement. Bouger de plus de `slop` px pendant l'attente = scroll. */
  touch: { hold: 0.25, slop: 10 },
};
/* ---------------------------------------------------------------------- */

/**
 * <section data-trail> contenant un calque [data-trail-layer] et des <img data-trail-img>
 * (modèles, jamais affichés) :
 * tous les TRAIL.distance px parcourus, une copie d'image se dévoile sous le curseur,
 * reste en place puis se referme et est supprimée.
 */
export const initImageTrail: AnimationInit = (scope, { reduceMotion }) => {
  if (reduceMotion) return;

  const cleanups: (() => void)[] = [];

  scope.querySelectorAll<HTMLElement>('[data-trail]').forEach((zone) => {
    const templates = [...zone.querySelectorAll<HTMLImageElement>('[data-trail-img]')];
    // Calque explicite : les modèles sont dans des <picture> (<Photo>), et une copie posée
    // dans l'un d'eux prendrait ses <source>, donc toujours la même photo.
    const layer = zone.querySelector<HTMLElement>('[data-trail-layer]');
    if (!layer || !templates.length) return;

    let index = 0;
    let last: { x: number; y: number } | null = null;
    const shown: { img: HTMLImageElement; timeline: gsap.core.Timeline }[] = [];
    const all = new Set<HTMLImageElement>();

    const hide = (entry: (typeof shown)[number]) => {
      entry.timeline.kill();
      gsap.to(entry.img, {
        clipPath: 'inset(0% 0% 100% 0%)',
        ...TRAIL.out,
        overwrite: true,
        onComplete: () => {
          entry.img.remove();
          all.delete(entry.img);
        },
      });
    };

    // Avec un badge qui suit la souris (cursor-badge.ts) : les images naissent sous le
    // badge, pas sous le curseur. Sa vitesse est plafonnée pour garder la traînée pleine.
    const badge = window.matchMedia('(pointer: fine)').matches
      ? zone.querySelector<HTMLElement>('[data-cursor-badge]')
      : null;
    let badgeAt = { x: 0, y: 0 };
    const followBadge = () => {
      if (!badge) return;
      const x = Number(gsap.getProperty(badge, 'x'));
      const y = Number(gsap.getProperty(badge, 'y'));
      if (x === badgeAt.x && y === badgeAt.y) return; // immobile : rien à semer
      badgeAt = { x, y };
      spawn(zone.clientWidth / 2 + x, zone.clientHeight / 2 + y);
    };
    if (badge) {
      gsap.ticker.add(followBadge);
      cleanups.push(() => gsap.ticker.remove(followBadge));
    }

    const toLocal = (clientX: number, clientY: number) => {
      const rect = zone.getBoundingClientRect();
      spawn(clientX - rect.left, clientY - rect.top);
    };
    const onMove = (event: PointerEvent) => {
      if (badge || event.pointerType === 'touch') return; // badge ou onTouch
      toLocal(event.clientX, event.clientY);
    };
    // Au doigt : glisser fait défiler la page ; appui tenu puis glisser sème les images
    // sans faire défiler (touchmove bloqué tant que le doigt dessine).
    let drawing = false;
    let drew = false;
    let origin: { x: number; y: number } | null = null;
    // Indication « appuyez et balayez » : rangée sous sa fente au premier dessin
    const hint = zone.closest('section')?.querySelector<HTMLElement>('[data-trail-hint]');
    const arm = gsap
      .delayedCall(TRAIL.touch.hold, () => {
        drawing = true;
        if (hint) gsap.to(hint, { yPercent: 110, ...TRAIL.out, overwrite: true });
        if (origin) toLocal(origin.x, origin.y);
      })
      .pause();
    const onTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch || event.touches.length > 1) return;
      origin = { x: touch.clientX, y: touch.clientY };
      drawing = false;
      drew = false;
      arm.restart(true);
    };
    const onTouch = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      if (drawing) {
        event.preventDefault();
        drew = true;
        toLocal(touch.clientX, touch.clientY);
      } else if (
        origin &&
        Math.hypot(touch.clientX - origin.x, touch.clientY - origin.y) > TRAIL.touch.slop
      ) {
        arm.pause(); // le doigt a bougé tout de suite : c'est un scroll
      }
    };
    const onTouchEnd = () => {
      arm.pause();
      drawing = false;
      origin = null;
      onLeave();
    };
    // Après un dessin, le doigt levé ne doit pas ouvrir le lien de la zone, ni le menu
    // contextuel de l'appui long.
    const onClick = (event: MouseEvent) => {
      if (!drew) return;
      drew = false;
      event.preventDefault();
    };
    const onContextMenu = (event: Event) => {
      if (origin) event.preventDefault();
    };

    const spawn = (x: number, y: number) => {
      if (last && Math.hypot(x - last.x, y - last.y) < TRAIL.distance) return;
      last = { x, y };

      // Trop d'images : la plus ancienne sort tout de suite (avec son animation).
      if (shown.length >= TRAIL.max) hide(shown.shift()!);

      const img = templates[index++ % templates.length]!.cloneNode() as HTMLImageElement;
      img.removeAttribute('data-trail-img');
      layer.appendChild(img);
      all.add(img);

      gsap.set(img, {
        x,
        y,
        xPercent: -50,
        yPercent: -50,
        opacity: 1,
        clipPath: 'inset(100% 0% 0% 0%)',
      });
      const entry = {
        img,
        timeline: gsap
          .timeline({ delay: TRAIL.delay })
          .to(img, { clipPath: 'inset(0% 0% 0% 0%)', ...TRAIL.in })
          .call(
            () => {
              const i = shown.indexOf(entry);
              if (i !== -1) hide(shown.splice(i, 1)[0]!);
            },
            [],
            `+=${TRAIL.hold}`,
          ),
      };
      shown.push(entry);
    };

    const onLeave = () => {
      if (!badge) last = null;
    };

    zone.addEventListener('pointermove', onMove);
    zone.addEventListener('pointerleave', onLeave);
    zone.addEventListener('touchstart', onTouchStart, { passive: true });
    zone.addEventListener('touchmove', onTouch, { passive: false });
    zone.addEventListener('touchend', onTouchEnd);
    zone.addEventListener('touchcancel', onTouchEnd);
    zone.addEventListener('click', onClick, true);
    zone.addEventListener('contextmenu', onContextMenu);
    cleanups.push(() => {
      zone.removeEventListener('pointermove', onMove);
      zone.removeEventListener('pointerleave', onLeave);
      zone.removeEventListener('touchstart', onTouchStart);
      zone.removeEventListener('touchmove', onTouch);
      zone.removeEventListener('touchend', onTouchEnd);
      zone.removeEventListener('touchcancel', onTouchEnd);
      zone.removeEventListener('click', onClick, true);
      zone.removeEventListener('contextmenu', onContextMenu);
      arm.kill();
      shown.forEach(({ timeline }) => timeline.kill());
      gsap.killTweensOf([...all]);
      all.forEach((img) => img.remove());
      shown.length = 0;
      all.clear();
    });
  });

  return () => cleanups.forEach((cleanup) => cleanup());
};
