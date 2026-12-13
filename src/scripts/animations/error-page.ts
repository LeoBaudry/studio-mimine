import { gsap, SplitText } from '@/scripts/gsap';
import type { AnimationInit } from './types';

/* ------------------------------ Réglages ------------------------------ */
const ERROR = {
  /** caractères, du plus clair au plus dense */
  ramp: ' .:-=+*#%@',
  /** taille des caractères (px) : mobile / desktop */
  fontSize: { mobile: 7, desktop: 10 },
  /** hauteur de ligne (× taille) */
  lineHeight: 1.15,
  /** contraste : niveaux automatiques (centiles de luminosité ramenés à 0 et 1), puis
   *  courbe (> 1 : les tons moyens foncent, la tête claire ressort) */
  levels: { low: 0.04, high: 0.96, gamma: 1.6 },
  /** couleur crème : opacité des caractères, du plus sombre au plus clair (fixe) */
  shade: { min: 0.06, max: 0.7 },
  /** entrée : les caractères apparaissent du bas vers le haut, brouillés avant de se poser (s) */
  intro: { sweep: 0.9, jitter: 0.35, scramble: 0.35 },
  /** au repos : une onde lente traverse l'image en diagonale (amplitude en crans de
   *  `ramp`, vitesse en tours/s) et quelques caractères se brouillent (part par image) ;
   *  redessiné `fps` fois par seconde */
  idle: { wave: 0.7, speed: 0.15, glitch: 0.003, fps: 12 },
  /** caractères brouillés : combien de fois par seconde chacun change (au plus) */
  scrambleRate: 6,
  /** souris : autour du curseur, l'image est repoussée (déformation, en cases), les
   *  caractères se densifient, se brouillent et passent en vert acide au cœur. Le bord
   *  n'est pas un cercle : il ondule (`wobble`, part du rayon) et s'effiloche (`fray`).
   *  Le curseur laisse une traînée qui se résorbe en `life` secondes. */
  spot: {
    radius: 190,
    push: 7,
    boost: 5,
    scramble: 0.35,
    core: 0.45,
    wobble: 0.35,
    fray: 0.3,
    life: 1.1,
    /** distance (px) entre deux points de la traînée */
    step: 14,
  },
  /** chiffres 404 : montent de leur fente, en décalé (ils ne bougent plus ensuite) */
  digits: { duration: 1.3, ease: 'expo.out', stagger: 0.09, at: 0.6 },
  /** phrase puis bouton */
  text: { duration: 1, ease: 'expo.out', stagger: 0.08, at: 1 },
};
/* ---------------------------------------------------------------------- */

/** Nombre pseudo-aléatoire stable dans [0, 1[ pour une case et un créneau de temps. */
const hash = (a: number, b: number) => {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};

const color = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim();

/**
 * [data-error] : page 404. [data-error-ascii] (canvas) redessine en ASCII la photo
 * [data-error-source] à la taille de l'écran, avec le même cadrage (object-position) ;
 * une onde lente et quelques caractères brouillés l'animent au repos ; la souris
 * déforme l'image et laisse une traînée. Entrée des chiffres, de la phrase et du bouton.
 */
export const initErrorPage: AnimationInit = (scope, { reduceMotion }) => {
  const root = scope.querySelector<HTMLElement>('[data-error]');
  const canvas = root?.querySelector<HTMLCanvasElement>('[data-error-ascii]');
  const img = root?.querySelector<HTMLImageElement>('[data-error-source] img');
  const ctx = canvas?.getContext('2d');
  if (!root || !canvas || !img || !ctx) return;

  const acid = color('mimine-acid') || '#d4f04a';
  const cream = color('mimine-cream') || '#f3efe6';
  const ramp = ERROR.ramp;
  const sample = document.createElement('canvas');
  const sctx = sample.getContext('2d', { willReadFrequently: true });

  // Grille : niveau (index dans ramp), opacité, délai d'apparition de chaque case
  let cols = 0;
  let rows = 0;
  let cellW = 0;
  let cellH = 0;
  let fontSize = 0;
  let levels: Uint8Array = new Uint8Array(0);
  let shades: Float32Array = new Float32Array(0);
  let delays: Float32Array = new Float32Array(0);
  let start = 0;
  let pointer: { x: number; y: number } | null = null;
  // Traînée : points laissés par le curseur, avec leur date (s) et une graine d'ondulation
  let trail: { x: number; y: number; born: number; seed: number }[] = [];
  let fray: Float32Array = new Float32Array(0);
  let offsets: Float32Array = new Float32Array(0);
  let dirty = true;
  let lastFrame = -1;
  let ready = false;

  const build = () => {
    if (!sctx || !img.naturalWidth) return;
    const { width: w, height: h } = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    fontSize = w >= 768 ? ERROR.fontSize.desktop : ERROR.fontSize.mobile;
    ctx.font = `${fontSize}px ${getComputedStyle(root).getPropertyValue('--font-mono') || 'monospace'}`;
    ctx.textBaseline = 'top';
    cellW = ctx.measureText('M').width;
    cellH = fontSize * ERROR.lineHeight;
    cols = Math.ceil(w / cellW);
    rows = Math.ceil(h / cellH);

    // Même cadrage que la photo (object-fit: cover + object-position)
    const [px = 50, py = 50] = getComputedStyle(img)
      .objectPosition.split(' ')
      .map((v) => parseFloat(v));
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    const ox = (w - dw) * (px / 100);
    const oy = (h - dh) * (py / 100);

    // Un pixel de l'échantillon = une case de la grille
    sample.width = cols;
    sample.height = rows;
    sctx.drawImage(img, ox / cellW, oy / cellH, dw / cellW, dh / cellH);
    const data = sctx.getImageData(0, 0, cols, rows).data;

    const n = cols * rows;
    levels = new Uint8Array(n);
    shades = new Float32Array(n);
    delays = new Float32Array(n);
    offsets = new Float32Array(n).map(() => Math.random());
    fray = new Float32Array(n).map(() => (Math.random() - 0.5) * 2 * ERROR.spot.fray);
    const n0 = cols * rows;
    const lums = new Float32Array(n0);
    for (let i = 0; i < n0; i++)
      lums[i] = (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255;
    const sorted = Float32Array.from(lums).sort();
    const min = sorted[Math.floor(ERROR.levels.low * (n0 - 1))];
    const max = Math.max(min + 0.01, sorted[Math.floor(ERROR.levels.high * (n0 - 1))]);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const t = Math.min(1, Math.max(0, (lums[i] - min) / (max - min))) ** ERROR.levels.gamma;
        levels[i] = Math.round(t * (ramp.length - 1));
        shades[i] = ERROR.shade.min + t * (ERROR.shade.max - ERROR.shade.min);
        delays[i] = (1 - r / rows) * ERROR.intro.sweep + Math.random() * ERROR.intro.jitter;
      }
    }
    ready = true;
    dirty = true;
  };

  const introEnd = ERROR.intro.sweep + ERROR.intro.jitter + ERROR.intro.scramble;

  const draw = () => {
    const elapsed = reduceMotion ? Infinity : (performance.now() - start) / 1000;
    const intro = elapsed < introEnd;
    if (!ready) return;
    // Au repos : cadence réduite (l'onde est lente), sauf si la souris a bougé
    const now = (performance.now() - start) / 1000;
    trail = trail.filter((p) => now - p.born < ERROR.spot.life);
    const active = !!pointer || trail.length > 0;
    if (!intro && !dirty && !active && !reduceMotion && elapsed - lastFrame < 1 / ERROR.idle.fps)
      return;
    if (reduceMotion && !dirty) return;
    dirty = false;
    lastFrame = elapsed;
    const phase = reduceMotion ? 0 : elapsed * ERROR.idle.speed * Math.PI * 2;
    const top = ramp.length - 1;

    const { width: w, height: h } = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, w, h);
    const spot = ERROR.spot;
    // Points actifs : la traînée (force qui décroît avec l'âge) + le curseur (force 1)
    const points = trail.map((p) => ({ ...p, strength: 1 - (now - p.born) / spot.life }));
    if (pointer) points.push({ ...pointer, born: now, seed: 0, strength: 1 });
    for (let r = 0; r < rows; r++) {
      const y = r * cellH;
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const since = elapsed - delays[i];
        if (since < 0) continue;
        const x = c * cellW;

        // Souris : force (0 → 1) et direction de poussée, bord irrégulier
        let force = 0;
        let pushX = 0;
        let pushY = 0;
        for (const p of points) {
          const dx = x - p.x;
          const dy = y - p.y;
          const reach = spot.radius * (0.45 + 0.55 * p.strength);
          if (Math.abs(dx) > reach * 1.6 || Math.abs(dy) > reach * 1.6) continue;
          const d = Math.hypot(dx, dy) || 1;
          const angle = Math.atan2(dy, dx);
          const edge =
            reach *
            (1 +
              spot.wobble * 0.6 * Math.sin(angle * 3 + now * 2.1 + p.seed) +
              spot.wobble * 0.4 * Math.sin(angle * 5 - now * 3.3 + p.seed * 2) +
              fray[i]);
          const k = 1 - d / edge;
          if (k <= 0) continue;
          const f = k * k * (3 - 2 * k) * p.strength;
          force = Math.max(force, f);
          pushX += (dx / d) * f;
          pushY += (dy / d) * f;
        }

        // Déformation : on lit l'image un peu plus près du curseur (elle est repoussée)
        let si = i;
        if (force > 0) {
          const sc = Math.min(cols - 1, Math.max(0, c - Math.round(pushX * spot.push)));
          const sr = Math.min(rows - 1, Math.max(0, r - Math.round(pushY * spot.push * 0.6)));
          si = sr * cols + sc;
        }

        // Onde diagonale : le niveau oscille d'un cran autour de sa valeur
        let level = Math.min(
          top,
          Math.max(
            0,
            Math.round(levels[si] + Math.sin(c * 0.06 + r * 0.1 - phase) * ERROR.idle.wave),
          ),
        );
        if (levels[si] === 0 && force === 0) level = 0; // le vide reste vide
        if (force > 0) level = Math.min(top, level + Math.round(spot.boost * force));
        const lit = force > spot.core;

        // Brouillé juste après son apparition, sous le curseur, et parfois au repos
        // (tirage fixe pendant 1/scrambleRate s par case, décalé d'une case à l'autre)
        const slot = Math.floor(now * ERROR.scrambleRate + offsets[i]);
        const scrambled =
          since < ERROR.intro.scramble ||
          (!reduceMotion && level > 0 && hash(i, slot) < ERROR.idle.glitch + force * spot.scramble);
        const char = scrambled ? ramp[1 + Math.floor(hash(i, slot + 7919) * top)] : ramp[level];
        if (char === ' ') continue;

        if (lit) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = acid;
        } else {
          ctx.globalAlpha = Math.min(1, shades[si] + force * 0.5);
          ctx.fillStyle = cream;
        }
        ctx.fillText(char, x, y);
      }
    }
    ctx.globalAlpha = 1;
  };

  const onResize = () => {
    build();
    draw();
  };
  const observer = new ResizeObserver(onResize);

  const begin = async () => {
    if (!img.complete || !img.naturalWidth)
      await new Promise((resolve) => img.addEventListener('load', resolve, { once: true }));
    await document.fonts.load(`${ERROR.fontSize.desktop}px "DM Mono"`).catch(() => {});
    build();
    start = performance.now();
    observer.observe(canvas);
    if (!reduceMotion) gsap.ticker.add(draw);
    else draw();
  };
  void begin();

  const onMove = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    pointer = { x: e.clientX - box.left, y: e.clientY - box.top };
    const last = trail[trail.length - 1];
    if (!last || Math.hypot(pointer.x - last.x, pointer.y - last.y) > ERROR.spot.step)
      trail.push({
        ...pointer,
        born: (performance.now() - start) / 1000,
        seed: Math.random() * 10,
      });
    dirty = true;
  };
  const onLeave = () => {
    pointer = null;
    dirty = true;
  };
  // Au doigt (mobile) : l'effet suit le glissé et sa traînée se résorbe quand on lève le doigt
  const onUp = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') onLeave();
  };
  if (!reduceMotion) {
    window.addEventListener('pointerdown', onMove);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    document.documentElement.addEventListener('pointerleave', onLeave);
  }

  // Entrée du texte (le 404 reste ensuite immobile)
  let split: SplitText | null = null;
  if (!reduceMotion) {
    const digits = root.querySelectorAll<HTMLElement>('[data-error-digit]');
    const line = root.querySelector<HTMLElement>('[data-error-line]');
    const cta = root.querySelector<HTMLElement>('[data-error-cta]');
    split = line ? SplitText.create(line, { type: 'lines', mask: 'lines' }) : null;
    gsap
      .timeline()
      .from(
        digits,
        {
          yPercent: 110,
          duration: ERROR.digits.duration,
          ease: ERROR.digits.ease,
          stagger: ERROR.digits.stagger,
        },
        ERROR.digits.at,
      )
      .from(
        [...(split?.lines ?? []), cta],
        {
          yPercent: 100,
          duration: ERROR.text.duration,
          ease: ERROR.text.ease,
          stagger: ERROR.text.stagger,
        },
        ERROR.text.at,
      );
  }

  return () => {
    gsap.ticker.remove(draw);
    observer.disconnect();
    window.removeEventListener('pointerdown', onMove);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    split?.revert();
  };
};
