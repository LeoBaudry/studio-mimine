/**
 * Préloader du premier chargement : compteur 000 → 100 pendant que les polices et
 * les images au-dessus de la ligne de flottaison se chargent. Les étapes défilent
 * (Mimine dort, se réveille, s'étire, arrive).
 * Puis l'écran remonte et dévoile la page. Uniquement transform et clip-path, pas de fondu.
 */
import { gsap } from '@/scripts/gsap';
import { prefersReducedMotion } from '@/scripts/motion';

/* ------------------------------ Réglages ------------------------------ */
const PRELOADER = {
  /** durée minimale du compteur (s) */
  count: { duration: 5, ease: 'power1.inOut' },
  /** changement d'étape (texte qui défile dans sa fente) */
  step: { duration: 0.6, ease: 'expo.out' },
  /** sortie : l'écran remonte */
  out: { duration: 1.1, ease: 'expo.inOut' },
  /** délai entre le début de la sortie et le lancement des animations de la page (s) */
  reveal: 0.6,
  /** au bout de combien de temps on n'attend plus les images (ms) */
  timeout: 4000,
};
/* ---------------------------------------------------------------------- */

/** Attend les polices et les images prioritaires (sans dépasser le délai max). */
function assetsReady() {
  const images = [...document.querySelectorAll<HTMLImageElement>('img[fetchpriority="high"]')]
    .filter((img) => !img.complete)
    .map((img) => new Promise((resolve) => img.addEventListener('load', resolve, { once: true })));
  // La vidéo du logo doit pouvoir être jouée (sinon le préloader reste vide).
  const video = document.querySelector<HTMLVideoElement>('[data-preloader] video');
  if (video && video.readyState < 3)
    images.push(
      new Promise((resolve) => video.addEventListener('canplay', resolve, { once: true })),
    );
  const timeout = new Promise((resolve) => setTimeout(resolve, PRELOADER.timeout));
  return Promise.race([Promise.all([document.fonts.ready, ...images]), timeout]);
}

/**
 * Joue le préloader. La promesse se résout au moment où la page commence à se
 * dévoiler : c'est là que les animations de la page doivent démarrer.
 */
export async function runPreloader(): Promise<void> {
  const el = document.querySelector<HTMLElement>('[data-preloader]');
  if (!el) return;
  // Pas de préloader pour cette visite (voir le script en ligne de BaseLayout).
  if (document.documentElement.classList.contains('no-preloader')) {
    el.remove();
    return;
  }

  if (prefersReducedMotion()) {
    await assetsReady();
    el.remove();
    return;
  }

  const count = el.querySelector<HTMLElement>('[data-preloader-count]');
  const bar = el.querySelector<HTMLElement>('[data-preloader-bar]');
  const logo = el.querySelector<HTMLElement>('[data-preloader-logo]');
  const steps = [...el.querySelectorAll<HTMLElement>('[data-preloader-step]')];
  const progress = { value: 0 };

  // y: 0 remplace le transform en ligne (position de départ en CSS, avant le JS).
  gsap.set(steps, { y: 0, yPercent: (i) => (i === 0 ? 0 : 100) });
  // Logo : dévoilé par un masque de bas en haut pendant qu'il monte (pas de fondu).
  gsap.from(logo, {
    yPercent: 40,
    clipPath: 'inset(100% 0% 0% 0%)',
    duration: 0.8,
    ease: 'expo.out',
  });

  let step = 0;
  const goTo = (next: number) => {
    if (next === step) return;
    gsap.to(steps[step]!, { yPercent: -100, ...PRELOADER.step });
    gsap.fromTo(steps[next]!, { yPercent: 100 }, { yPercent: 0, ...PRELOADER.step });
    step = next;
  };

  await Promise.all([
    gsap.to(progress, {
      value: 100,
      ...PRELOADER.count,
      onUpdate: () => {
        const v = progress.value;
        if (count) count.textContent = String(Math.round(v)).padStart(3, '0');
        if (bar) gsap.set(bar, { scaleX: v / 100 });
        goTo(Math.min(steps.length - 1, Math.floor((v / 100) * steps.length)));
      },
    }),
    assetsReady(),
  ]);

  gsap
    .timeline({ onComplete: () => el.remove() })
    // Sortie : le logo se referme par le haut, l'étape sort de sa ligne (masquée).
    .to(
      logo,
      { yPercent: -60, clipPath: 'inset(0% 0% 100% 0%)', duration: 0.6, ease: 'expo.in' },
      0,
    )
    .to(steps[step]!, { yPercent: -100, duration: 0.6, ease: 'expo.in' }, 0)
    .to(el, { yPercent: -100, ...PRELOADER.out }, 0.2);
  // Les animations de la page démarrent quand l'écran a commencé à remonter.
  await new Promise((resolve) => gsap.delayedCall(PRELOADER.reveal, resolve));
}
