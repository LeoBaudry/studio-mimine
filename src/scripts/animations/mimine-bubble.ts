import { gsap } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/* ------------------------------ Réglages ------------------------------ */
const BUBBLE = {
  texts: ['Miaou', 'Meow', 'Rrrr…', 'Ronronne', 'Tu cliques ou pas ?'],
  /** temps passé sur la section sans cliquer avant que la bulle sorte (s) */
  idle: 7,
  /** part de la section visible pour compter comme « sur la section » */
  visible: 0.6,
  /** changement de texte tant que la bulle est là (s) */
  every: 3.2,
  /** point d'accroche, par rapport au centre du macaron (px) : en haut à droite */
  offset: { x: 52, y: -66 },
  /** retard sur le macaron (0 → 1 : plus petit = plus de retard) */
  lag: 0.12,
  /** balancement : inclinaison selon la vitesse (deg par px/image), max, et ondulation */
  swing: { factor: 1.6, max: 22, wave: 3, smooth: 0.12 },
  in: { duration: 0.6, ease: 'back.out(2.2)' },
  out: { duration: 0.25, ease: 'power2.in' },
  text: { duration: 0.45, ease: 'expo.out' },
};
/* ---------------------------------------------------------------------- */

/**
 * Easter egg, section mascotte de l'accueil : si on reste sur la section sans cliquer,
 * une bulle [data-bubble] sort à côté du macaron [data-cursor-badge] et le suit avec un
 * léger retard, en se balançant comme un ballon au bout d'un fil. Elle repart quand on
 * quitte la section ou qu'on clique. Rien en mouvement réduit.
 */
export const initMimineBubble: AnimationInit = (scope, { reduceMotion }) => {
  if (reduceMotion) return;
  const bubble = scope.querySelector<HTMLElement>('[data-bubble]');
  const section = bubble?.closest<HTMLElement>('section');
  const badge = section?.querySelector<HTMLElement>('[data-cursor-badge]');
  const body = bubble?.querySelector<HTMLElement>('[data-bubble-body]');
  const text = bubble?.querySelector<HTMLElement>('[data-bubble-text]');
  if (!bubble || !section || !badge || !body || !text) return;

  gsap.set(body, { scale: 0, transformOrigin: '0% 100%' });

  let shown = false;
  let last = '';
  const pick = () => {
    const choices = BUBBLE.texts.filter((t) => t !== last);
    last = choices[Math.floor(Math.random() * choices.length)]!;
    return last;
  };

  // Texte suivant : l'ancien monte et sort de sa fente, le nouveau arrive par en dessous
  const cycle = gsap
    .delayedCall(BUBBLE.every, function next() {
      gsap
        .timeline()
        .to(text, { yPercent: -110, duration: BUBBLE.text.duration * 0.6, ease: 'power2.in' })
        .call(() => {
          text.textContent = pick();
        })
        .fromTo(text, { yPercent: 110 }, { yPercent: 0, ...BUBBLE.text });
      cycle.restart(true);
    })
    .pause();

  const show = () => {
    if (shown) return;
    shown = true;
    text.textContent = pick();
    gsap.set(text, { yPercent: 0 });
    gsap.to(body, { scale: 1, ...BUBBLE.in, overwrite: true });
    cycle.restart(true);
  };
  const hide = () => {
    cycle.pause();
    if (!shown) return;
    shown = false;
    gsap.to(body, { scale: 0, ...BUBBLE.out, overwrite: true });
  };

  const wait = gsap.delayedCall(BUBBLE.idle, show).pause();
  let inView = false;
  const observer = new IntersectionObserver(
    ([entry]) => {
      inView = !!entry?.isIntersecting;
      if (inView) wait.restart(true);
      else {
        wait.pause();
        hide();
      }
    },
    { threshold: BUBBLE.visible },
  );
  observer.observe(section);

  const onDown = () => {
    hide();
    if (inView) wait.restart(true);
  };
  section.addEventListener('pointerdown', onDown);

  // Suit le macaron avec du retard, inclinée selon sa vitesse (ballon au bout d'un fil)
  const pos = { x: BUBBLE.offset.x, y: BUBBLE.offset.y };
  let angle = 0;
  const follow = () => {
    const tx = Number(gsap.getProperty(badge, 'x')) + BUBBLE.offset.x;
    const ty = Number(gsap.getProperty(badge, 'y')) + BUBBLE.offset.y;
    const ratio = gsap.ticker.deltaRatio(60);
    const k = 1 - Math.pow(1 - BUBBLE.lag, ratio);
    const vx = (tx - pos.x) * k;
    pos.x += vx;
    pos.y += (ty - pos.y) * k;
    const { factor, max, wave, smooth } = BUBBLE.swing;
    const target =
      gsap.utils.clamp(-max, max, -vx * factor) + Math.sin(gsap.ticker.time * 2.2) * wave;
    angle += (target - angle) * smooth * ratio;
    gsap.set(bubble, { x: pos.x, y: pos.y, rotation: angle, transformOrigin: '0% 100%' });
  };
  gsap.ticker.add(follow);

  return () => {
    gsap.ticker.remove(follow);
    observer.disconnect();
    section.removeEventListener('pointerdown', onDown);
    wait.kill();
    cycle.kill();
  };
};
