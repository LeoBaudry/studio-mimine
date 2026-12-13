import { gsap, ScrollTrigger } from '@/scripts/gsap';
import { isSnapping } from './snap';
import type { AnimationInit } from './types';

/* ------------------------------ Réglages ------------------------------ */
const TOP_LOGO = {
  /** toujours visible en dessous de cette position (px) */
  top: 80,
  /**
   * Tolérance : distance scrollée dans un même sens avant de réagir (px), environ
   * deux crans de molette. Une fois atteinte, l'animation part tout de suite.
   */
  tolerance: 120,
  /** sortie du masque (% de la hauteur du logo) */
  distance: 110,
  /** inclinaison pendant le glissement (deg, 25 max) : fausse perspective */
  angle: 25,
  /** perspective du masque (px) : à comparer à la taille du logo (~50 px de haut),
   *  plus petit = trapèze plus marqué */
  perspective: 100,
  /** sortie : monte, forme \ / */
  out: { duration: 0.45, ease: 'power2.out' },
  /** entrée : redescend, forme \ / puis à plat */
  in: { duration: 0.6, ease: 'power3.out' },
};
/* ---------------------------------------------------------------------- */

/**
 * <TopLogo> : [data-top-logo] > .logo-mask (perspective + clip-path) > <svg>.
 * Seul le <svg> bouge. Il disparaît en glissant hors du masque (vers le haut quand
 * on descend, retour quand on remonte) ; la légère inclinaison donne la forme de
 * trapèze pendant le glissement. Toujours visible tout en haut de la page.
 * Reduced motion : glissement simple, sans inclinaison.
 */
export const initTopLogo: AnimationInit = (scope, { reduceMotion }) => {
  const frame = scope.querySelector<HTMLElement>('[data-top-logo]');
  const mask = frame?.querySelector<HTMLElement>('[data-top-logo-mask]');
  const logo = mask?.querySelector<SVGSVGElement>('svg');
  if (!frame || !mask || !logo) return;

  const angle = reduceMotion ? 0 : Math.min(TOP_LOGO.angle, 25);
  gsap.set(mask, { perspective: TOP_LOGO.perspective });
  gsap.set(logo, { yPercent: 0, rotationX: 0, transformOrigin: '50% 50%' });

  let hidden = false;

  const show = (visible: boolean) => {
    if (visible === !hidden) return;
    hidden = !visible;
    frame.inert = hidden; // lien non focusable quand il est caché

    if (!visible) {
      gsap.to(logo, {
        yPercent: -TOP_LOGO.distance,
        rotationX: -angle, // haut vers soi : forme \ /
        ...TOP_LOGO.out,
        overwrite: true,
      });
      return;
    }
    // Complètement sorti : l'entrée part de la forme \ /. Sinon, de l'état actuel.
    if (Number(gsap.getProperty(logo, 'yPercent')) <= -TOP_LOGO.distance)
      gsap.set(logo, { rotationX: -angle });
    gsap.to(logo, { yPercent: 0, rotationX: 0, ...TOP_LOGO.in, overwrite: true });
  };

  // Sens du scroll (ScrollTrigger, synchronisé avec Lenis), avec tolérance.
  // Les calages du scroll-snap sont ignorés : seul le geste de l'utilisateur compte.
  let travel = 0;
  let last = window.scrollY;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      const delta = y - last;
      last = y;
      if (y < TOP_LOGO.top) return show(true);
      // Calage du scroll-snap : son mouvement est ignoré, mais la distance déjà
      // scrollée par l'utilisateur est conservée (sinon, dans une zone où le snap
      // se déclenche après chaque cran, la tolérance n'était jamais atteinte).
      if (isSnapping()) return;
      travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta;
      if (travel > TOP_LOGO.tolerance) show(false);
      else if (travel < -TOP_LOGO.tolerance) show(true);
    },
  });

  return () => {
    gsap.killTweensOf(logo);
    frame.inert = false;
  };
};
