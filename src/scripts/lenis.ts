/**
 * Défilement fluide Lenis, créé UNE seule fois et conservé entre les pages.
 * Piloté par le ticker GSAP et synchronisé avec ScrollTrigger.
 * Désactivé si l'utilisateur préfère réduire les animations.
 */
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger } from '@/scripts/gsap';
import { REDUCED_MOTION } from '@/scripts/motion';

let lenis: Lenis | null = null;
let initialized = false;

const tick = (time: number) => lenis?.raf(time * 1000);

function create() {
  if (lenis) return;
  lenis = new Lenis({ autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(tick);
}

function destroy() {
  if (!lenis) return;
  gsap.ticker.remove(tick);
  lenis.destroy();
  lenis = null;
}

export function initLenis() {
  if (initialized) return;
  initialized = true;

  gsap.ticker.lagSmoothing(0);

  const query = window.matchMedia(REDUCED_MOTION);
  const sync = () => (query.matches ? destroy() : create());
  sync();
  query.addEventListener('change', sync);
}

export const getLenis = () => lenis;

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
}
