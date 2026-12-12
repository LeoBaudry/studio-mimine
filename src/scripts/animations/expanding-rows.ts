import { gsap } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/* ------------------------------ Réglages ------------------------------ */
const ROWS = {
  /** hauteur d'une row fermée / ouverte (part de la hauteur d'écran) */
  base: 0.14,
  open: 0.65,
  /** espace entre deux rows (px) */
  gap: 12,
  /** longueur de scroll par row (part de la hauteur d'écran) */
  scrollPerRow: 0.9,
  /** lissage du scrub (s) */
  scrub: 0.6,
  /** courbe d'ouverture d'une row */
  ease: 'power2.inOut',
  /** parallaxe : décalage de l'image fermée (part de la hauteur ouverte), zoom fermé */
  imageShift: 0.18,
  imageZoom: 1.15,
  /** dérive des images des rows fermées avec le scroll (part de la hauteur ouverte) */
  drift: 0.04,
  /** changement de texte de la colonne gauche */
  aside: { duration: 0.7, ease: 'expo.out' },
  /** mobile : ouverture de chaque row en entrant à l'écran */
  mobile: { from: 'inset(35% 0% 35% 0%)', start: 'top 92%', end: 'top 45%' },
};
/* ---------------------------------------------------------------------- */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * [data-rows] (composant ExpandingRows) :
 * - desktop : section épinglée ; la row suivante s'ouvre pendant que la précédente
 *   se referme, la liste remonte pour garder la row active à l'écran, l'image glisse
 *   à contre-sens de l'ouverture (impression d'une fente). Uniquement transform + clip-path.
 * - mobile : chaque row s'ouvre en entrant à l'écran, parallaxe légère.
 */
export const initExpandingRows: AnimationInit = (scope, { reduceMotion, isDesktop }) => {
  if (reduceMotion) return;

  const cleanups: (() => void)[] = [];

  scope.querySelectorAll<HTMLElement>('[data-rows]').forEach((section) => {
    const rows = [...section.querySelectorAll<HTMLElement>('[data-row]')];
    const media = rows.map((row) => row.querySelector<HTMLElement>('[data-row-media]'));
    if (rows.length === 0) return;

    if (!isDesktop) {
      rows.forEach((row, i) => {
        const scrollTrigger = {
          trigger: row,
          start: ROWS.mobile.start,
          end: ROWS.mobile.end,
          scrub: true,
        };
        gsap.fromTo(
          row,
          { clipPath: ROWS.mobile.from },
          { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger },
        );
        if (media[i])
          gsap.fromTo(
            media[i],
            { yPercent: -8, scale: 1.08 },
            { yPercent: 0, scale: 1, ease: 'none', scrollTrigger },
          );
      });
      return;
    }

    /* ------------------------------ Desktop ------------------------------ */
    section.classList.add('is-pinned');
    cleanups.push(() => section.classList.remove('is-pinned'));

    const ease = gsap.parseEase(ROWS.ease);
    const last = rows.length - 1;
    const state = { p: 0 };

    // Hauteur réelle = hauteur ouverte ; la hauteur visible est gérée par clip-path.
    const size = () =>
      rows.forEach((row) => (row.style.height = `${ROWS.open * window.innerHeight}px`));
    cleanups.push(() => rows.forEach((row) => (row.style.height = '')));

    const render = () => {
      const vh = window.innerHeight;
      const base = ROWS.base * vh;
      const open = ROWS.open * vh;
      const p = state.p;

      // Hauteur de chaque row : ouverte quand p est sur son index, fermée à ±1.
      const opens = rows.map((_, i) => ease(clamp01(1 - Math.abs(p - i))));
      const heights = opens.map((o) => base + (open - base) * o);
      const tops: number[] = [];
      heights.reduce((y, h, i) => ((tops[i] = y), y + h + ROWS.gap), 0);

      // La liste remonte pour garder la row active en haut.
      const k = Math.min(Math.floor(p), last);
      const focus = tops[k]! + (k < last ? (p - k) * (tops[k + 1]! - tops[k]!) : 0);

      rows.forEach((row, i) => {
        const o = opens[i]!;
        gsap.set(row, {
          y: tops[i]! - focus,
          clipPath: `inset(0px 0px ${open - heights[i]!}px 0px)`,
        });
        // Image : plus haute que la row, descend pendant l'ouverture, léger dézoom,
        // et continue de dériver doucement quand la row est fermée.
        if (media[i])
          gsap.set(media[i], {
            y: -(1 - o) * ROWS.imageShift * open + (i - p) * ROWS.drift * open,
            scale: ROWS.imageZoom - (ROWS.imageZoom - 1) * o,
          });
      });

      setActive(Math.round(p));
    };

    // Colonne gauche : l'ancien texte sort, le nouveau entre, dans le sens du scroll
    // (vers le haut en descendant, vers le bas en remontant).
    const groups = (['num', 'name', 'text'] as const).map((key) => [
      ...section.querySelectorAll<HTMLElement>(`[data-aside="${key}"]`),
    ]);
    groups.forEach((items) => gsap.set(items, { y: 0, yPercent: (i) => (i === 0 ? 0 : 100) }));
    let active = 0;
    function setActive(index: number) {
      if (index === active) return;
      const previous = active;
      const down = index > previous;
      active = index;
      groups.forEach((items) =>
        items.forEach((item, i) => {
          if (i === index)
            gsap.fromTo(
              item,
              { yPercent: down ? 100 : -100 },
              { yPercent: 0, ...ROWS.aside, overwrite: true },
            );
          else if (i === previous)
            gsap.to(item, { yPercent: down ? -100 : 100, ...ROWS.aside, overwrite: true });
          else {
            gsap.killTweensOf(item);
            gsap.set(item, { yPercent: i < index ? -100 : 100 });
          }
        }),
      );
    }

    gsap.to(state, {
      p: last,
      ease: 'none',
      onUpdate: render,
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${last * ROWS.scrollPerRow * window.innerHeight}`,
        pin: true,
        pinType: 'transform',
        scrub: ROWS.scrub,
        invalidateOnRefresh: true,
        onRefresh: () => (size(), render()),
      },
    });
    size();
    render();
  });

  return () => cleanups.forEach((cleanup) => cleanup());
};
