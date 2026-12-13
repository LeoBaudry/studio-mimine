import Snap from 'lenis/snap';
import { ScrollTrigger } from '@/scripts/gsap';
import { getLenis } from '@/scripts/lenis';
import type { AnimationInit } from './types';

/* ------------------------------ Réglages ------------------------------ */
const SNAP = {
  /** distance sous laquelle on se cale sur la section (px ou % de l'écran) */
  distanceThreshold: '25%' as const,
  duration: 0.9,
  /** attente après la fin du scroll avant de se caler (ms) */
  debounce: 250,
};
/* ---------------------------------------------------------------------- */

/**
 * Un calage du snap est en cours. Lenis marque ses scrolls (userData.initiator) et
 * efface la marque dès que l'utilisateur reprend la main : pas de minuterie à gérer.
 * Sert au logo du haut, qui ignore ces mouvements-là.
 */
export const isSnapping = () => getLenis()?.userData?.initiator === 'snap';

/**
 * [data-snap] : le scroll se cale sur le début de la section quand on en est proche.
 * Les points de calage viennent de ScrollTrigger (position réelle de « top top »,
 * sections épinglées comprises) et sont recalculés à chaque refresh. Mesurer les
 * éléments directement (addElements) donnait de faux points : une section épinglée
 * est déplacée, sa position à l'écran ne correspond plus à sa place dans la page.
 * Lenis ne cale qu'après un geste molette (pas au clavier, ni au clic molette).
 * Doit être initialisé APRÈS les animations qui épinglent (ordre de refresh).
 * Souris uniquement : au doigt, l'inertie du scroll et le calage se contrariaient
 * (la page revenait plusieurs fois sur la même section).
 */
export const initSnap: AnimationInit = (scope) => {
  if (!window.matchMedia('(pointer: fine)').matches) return;
  const lenis = getLenis();
  const sections = [...scope.querySelectorAll<HTMLElement>('[data-snap]')];
  if (!lenis || sections.length === 0) return;

  const snap = new Snap(lenis, { type: 'proximity', ...SNAP });

  const markers = sections.map((section) =>
    ScrollTrigger.create({ trigger: section, start: 'top top' }),
  );
  let removers: (() => void)[] = [];
  const sync = () => {
    removers.forEach((remove) => remove());
    removers = markers.map((marker) => snap.add(Math.round(marker.start)));
  };
  ScrollTrigger.addEventListener('refresh', sync);
  sync();

  return () => {
    ScrollTrigger.removeEventListener('refresh', sync);
    removers.forEach((remove) => remove());
    snap.destroy();
  };
};
