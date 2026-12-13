import { gsap } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/* ------------------------------ Réglages ------------------------------ */
const BADGE = {
  /** lissage du suivi du curseur (s) : plus petit = plus nerveux */
  follow: 0.12,
  /**
   * Vitesse max du badge (px/s) : il est séparé du curseur et le poursuit. Si la
   * souris va plus vite, il se fait distancer puis la rattrape.
   */
  speed: 1400,
  /** clignement des yeux : intervalle aléatoire (s), durée d'un battement (s) */
  blink: {
    /** intervalle aléatoire entre deux clignements (s) */
    min: 1.8,
    max: 5.5,
    /** fermeture, yeux fermés, réouverture (s) */
    close: 0.14,
    hold: 0.12,
    open: 0.24,
    /** probabilité d'un double clignement */
    twice: 0.25,
  },
  /** clic : le badge s'écrase, Mimine plisse les yeux */
  press: { scale: 0.86, duration: 0.18 },
  /** espace entre deux lettres (unités du viewBox) */
  gap: 0.6,
  /**
   * Tour complet de chaque lettre, de la dernière à la première (façon chargement
   * Windows). Stagger court + ease douce : les lettres s'écartent sans se chevaucher.
   */
  spin: { duration: 1.6, ease: 'power2.inOut', stagger: 0.015 },
  /** pause entre deux tours, phrase posée en haut de la pastille (s) */
  pause: 1.8,
};
/* ---------------------------------------------------------------------- */

/**
 * [data-cursor-zone] > [data-cursor-badge] : le badge (centré par défaut) suit le
 * curseur dans la zone. Autour, chaque lettre [data-cursor-char] (un textPath par
 * lettre sur un cercle) : la phrase repose centrée en haut de la pastille, puis les
 * lettres font chacune un tour rapide, l'une après l'autre, et reviennent à leur place.
 */
export const initCursorBadge: AnimationInit = (scope, { reduceMotion }) => {
  if (reduceMotion) return;

  const cleanups: (() => void)[] = [];

  scope.querySelectorAll<HTMLElement>('[data-cursor-zone]').forEach((zone) => {
    const badge = zone.querySelector<HTMLElement>('[data-cursor-badge]');
    const chars = [...zone.querySelectorAll<SVGTextPathElement>('[data-cursor-char]')];
    if (!badge) return;

    if (chars.length) {
      const path = zone.querySelector<SVGPathElement>('path[id]');
      // Le chemin fait deux tours : un tour = la moitié de sa longueur.
      const circle = (path?.getTotalLength() ?? 477) / 2;

      // Position de chaque lettre dans la phrase (largeurs réelles mesurées).
      let acc = 0;
      const base = chars.map((char) => {
        const offset = acc;
        acc += char.getComputedTextLength() + BADGE.gap;
        return offset;
      });

      // Phrase centrée sur le haut du cercle (le chemin part de 9 h, sens horaire).
      const start = circle / 4 - acc / 2;
      const extra = chars.map(() => ({ value: 0 }));

      const render = () =>
        chars.forEach((char, i) => {
          const offset = (((start + base[i]! + extra[i]!.value) % circle) + circle) % circle;
          char.setAttribute('startOffset', offset.toFixed(2));
        });
      render();

      // Un tour complet = retour à la même place : la boucle ne saute pas.
      gsap.to(extra, {
        value: circle,
        duration: BADGE.spin.duration,
        ease: BADGE.spin.ease,
        stagger: { each: BADGE.spin.stagger, from: 'end' },
        repeat: -1,
        repeatDelay: BADGE.pause,
        delay: 0.8,
      });
      gsap.ticker.add(render);
      cleanups.push(() => gsap.ticker.remove(render));
    }

    // Clignement aléatoire (parfois double).
    const eyes = [...badge.querySelectorAll<SVGPathElement>('[data-cat-eye]')];
    let pressed = false;
    const blink = gsap.delayedCall(1, function next() {
      if (!pressed && eyes.length) {
        const { close, hold, open, twice } = BADGE.blink;
        // Les yeux se ferment complètement, restent fermés un instant, puis se rouvrent.
        gsap
          .timeline({ repeat: Math.random() < twice ? 1 : 0, repeatDelay: 0.08 })
          .to(eyes, {
            scaleY: 0.05,
            transformOrigin: '50% 60%',
            duration: close,
            ease: 'power2.in',
          })
          .to(eyes, { scaleY: 1, duration: open, ease: 'power2.out' }, `+=${hold}`);
      }
      blink.delay(gsap.utils.random(BADGE.blink.min, BADGE.blink.max)).restart(true);
    });
    cleanups.push(() => blink.kill());

    // Clic : écrasement + yeux plissés, puis rebond au relâchement.
    const onDown = () => {
      pressed = true;
      gsap.to(badge, {
        scale: BADGE.press.scale,
        duration: BADGE.press.duration,
        ease: 'power3.out',
        overwrite: 'auto',
      });
      gsap.to(eyes, { scaleY: 0.25, transformOrigin: '50% 60%', duration: 0.12, overwrite: true });
    };
    const onUp = () => {
      if (!pressed) return;
      pressed = false;
      gsap.to(badge, { scale: 1, duration: 0.7, ease: 'elastic.out(1.1, 0.4)', overwrite: 'auto' });
      gsap.to(eyes, { scaleY: 1, duration: 0.3, delay: 0.1, ease: 'back.out(3)', overwrite: true });
    };
    zone.addEventListener('pointerdown', onDown);
    zone.addEventListener('pointerup', onUp);
    zone.addEventListener('pointerleave', onUp);
    cleanups.push(() => {
      zone.removeEventListener('pointerdown', onDown);
      zone.removeEventListener('pointerup', onUp);
      zone.removeEventListener('pointerleave', onUp);
    });

    if (!window.matchMedia('(pointer: fine)').matches) return;

    // Suivi du curseur à vitesse plafonnée (le badge est centré en CSS : on le
    // décale de curseur - centre de la zone).
    const target = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    const follow = () => {
      const dx = target.x - pos.x;
      const dy = target.y - pos.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.1) return;
      const dt = gsap.ticker.deltaRatio(60) / 60;
      const step = Math.min(dist * (1 - Math.exp(-dt / BADGE.follow)), BADGE.speed * dt);
      pos.x += (dx / dist) * step;
      pos.y += (dy / dist) * step;
      gsap.set(badge, { x: pos.x, y: pos.y });
    };
    gsap.ticker.add(follow);

    const onMove = (event: PointerEvent) => {
      const rect = zone.getBoundingClientRect();
      target.x = event.clientX - rect.left - rect.width / 2;
      target.y = event.clientY - rect.top - rect.height / 2;
    };
    const onLeave = () => {
      target.x = 0;
      target.y = 0;
    };

    zone.addEventListener('pointermove', onMove);
    zone.addEventListener('pointerleave', onLeave);
    cleanups.push(() => {
      gsap.ticker.remove(follow);
      zone.removeEventListener('pointermove', onMove);
      zone.removeEventListener('pointerleave', onLeave);
    });
  });

  return () => cleanups.forEach((cleanup) => cleanup());
};
