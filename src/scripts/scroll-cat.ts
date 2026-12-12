/**
 * Scrollbar maison (ScrollCat.astro) : la pastille suit la progression du scroll
 * et se déplace à la souris. Initialisée une seule fois (élément persistant).
 * Elle sort par la gauche quand on ne doit pas la voir (préloader, menu ouvert,
 * changement de page) : voir setScrollCatVisible().
 */
import { gsap } from '@/scripts/gsap';
import { getLenis } from '@/scripts/lenis';

/* ------------------------------ Réglages ------------------------------ */
/** marges haut / bas de la course (px) */
const TOP = 8;
const BOTTOM = 8;
/** entrée / sortie : la pastille glisse hors de l'écran par la gauche */
const IN = { duration: 0.7, ease: 'expo.out' };
const OUT = { duration: 0.55, ease: 'back.in(2)' };
/** couleurs pendant la sortie (lisibles sur le menu acide comme sur le rideau) */
const COLORS = { out: { bg: '#1d1b18', fg: '#d4f24a' } };
/* ---------------------------------------------------------------------- */

let thumb: HTMLElement | null = null;
let wanted = false; // demandé par le site (pas de menu ouvert, pas de transition…)
let shown = false; // état réellement affiché
const query = window.matchMedia('(pointer: fine) and (min-width: 768px)');

const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;

/** Affiche la pastille seulement si demandé, sur desktop, et si la page défile. */
function sync() {
  if (!thumb) return;
  const next = wanted && query.matches && maxScroll() > 0;
  if (next === shown) return;
  shown = next;
  gsap.to(thumb, { xPercent: next ? 0 : -160, ...(next ? IN : OUT), overwrite: 'auto' });
  // En sortant, elle passe au-dessus du menu (fond acide) ou du rideau de transition :
  // on inverse ses couleurs pour qu'on la voie partir. Retour aux couleurs normales en entrant.
  gsap.killTweensOf(thumb, 'backgroundColor,color');
  if (next) gsap.set(thumb, { clearProps: 'backgroundColor,color' });
  else gsap.to(thumb, { backgroundColor: COLORS.out.bg, color: COLORS.out.fg, duration: 0.15 });
}

export function setScrollCatVisible(visible: boolean) {
  wanted = visible;
  sync();
}

export function initScrollCat() {
  const el = document.querySelector<HTMLElement>('[data-scroll-cat-thumb]');
  if (!el) return;
  thumb = el;

  gsap.set(el, { xPercent: -160 });
  const track = () => window.innerHeight - el.offsetHeight - TOP - BOTTOM;

  const update = () => {
    const max = maxScroll();
    gsap.set(el, { y: max > 0 ? (window.scrollY / max) * track() : 0 });
    sync();
  };

  // Glisser la pastille fait défiler la page.
  let grab: number | null = null;
  el.addEventListener('pointerdown', (event) => {
    grab = event.clientY - el.getBoundingClientRect().top;
    el.setPointerCapture(event.pointerId);
  });
  el.addEventListener('pointermove', (event) => {
    if (grab === null) return;
    const ratio = Math.min(1, Math.max(0, (event.clientY - grab - TOP) / track()));
    const target = ratio * maxScroll();
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(target, { immediate: true });
    else window.scrollTo(0, target);
  });
  const release = () => (grab = null);
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  query.addEventListener('change', update);
  // La hauteur de page change (images, sections épinglées) : on resynchronise.
  // <body> est remplacé à chaque navigation : on observe le nouveau.
  const observer = new ResizeObserver(update);
  document.addEventListener('astro:page-load', () => {
    observer.disconnect();
    observer.observe(document.body);
    update();
  });
}
