import Snap from 'lenis/snap';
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

/** [data-snap] : le scroll se cale sur le début de la section quand on en est proche. */
export const initSnap: AnimationInit = (scope) => {
  const lenis = getLenis();
  const sections = [...scope.querySelectorAll<HTMLElement>('[data-snap]')];
  if (!lenis || sections.length === 0) return;

  const snap = new Snap(lenis, { type: 'proximity', ...SNAP });
  snap.addElements(sections, { align: ['start'] });
  return () => snap.destroy();
};
