/**
 * Menu « la page qui tombe ».
 * Ouverture : <main> rétrécit en carte posée en bas au centre (à moitié sous l'écran),
 * puis les autres pages arrivent en cartes sur un fond neutre. Clic carte : Flip plein écran puis navigate().
 * Uniquement des transforms, jamais de fondu (opacity). Cycle de vie : voir CLAUDE.md.
 * Mouvement réduit : le menu s'ouvre et se ferme d'un coup, sans animation.
 */
import { navigate } from 'astro:transitions/client';
import { gsap, ScrollTrigger, Flip } from '@/scripts/gsap';
import { getLenis } from '@/scripts/lenis';
import { prefersReducedMotion } from '@/scripts/motion';
import { SKIP_CURTAIN } from '@/scripts/animations/page-transition';
import { setScrollCatVisible } from '@/scripts/scroll-cat';

/* ------------------------------ Réglages ------------------------------ */
const ANIM = {
  /**
   * Carte de la page actuelle : échelle, part de la carte qui sort sous l'écran,
   * rayon des coins (px à l'arrivée ; posé d'un coup au départ, pas animé).
   */
  page: { scale: 0.3, overflow: 0.5, radius: 2, duration: 1.1, ease: 'expo.inOut' },
  /** mobile : la page rétrécit peu, il ne reste que de petites marges sur les côtés */
  pageScaleMobile: 0.88,
  /** mobile : part de la carte sous l'écran (plus grand = plus bas, cartes plus hautes).
   * Garder la hauteur du <nav> (Nav.astro, h-[…svh]) égale à 1 - 0.88 × (1 - valeur). */
  overflowMobile: 0.68,
  /** délai d'arrivée des cartes après le début du rétrécissement (s) */
  cardsDelay: 0.55,
  cards: { duration: 0.9, stagger: 0.07, ease: 'back.out(0.6)' },
  /** les cartes arrivent du haut de l'écran (mobile et desktop) */
  cardsFromYPercent: -140,
  toggle: { duration: 0.45, ease: 'expo.inOut' },
  /** mobile : indication « Glisser », une fois les cartes posées (elles tombent par-dessus) :
   * le mot monte dans son masque, puis la ligne se déroule de gauche à droite.
   * overlap : démarre ce temps (s) avant la fin de l'arrivée de la dernière carte. */
  hint: { overlap: 0.2, lineDelay: 0.1, duration: 0.6, ease: 'expo.out' },
  closeTimeScale: 1.4,
  flip: { duration: 0.8, ease: 'expo.inOut' },
  /** arrivée sur la nouvelle page : la plaque plein écran remonte et la dévoile */
  flipOut: { duration: 0.8, ease: 'expo.inOut', delay: 0.05 },
  /** sortie des éléments au clic sur une carte (cartes, contenu, « Glisser ») */
  out: { duration: 0.45, ease: 'expo.in' },
};
/* ---------------------------------------------------------------------- */

const q = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector<T>(sel)!;
const qa = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(sel),
];

let root: HTMLElement;
let toggle: HTMLButtonElement;
let labels: HTMLElement[];
let lines: HTMLElement[];
let panel: HTMLElement;
let bg: HTMLElement;
let list: HTMLElement;
let hintLabel: HTMLElement;
let hintTrack: HTMLElement;
let hintThumb: HTMLElement;
let cards: HTMLElement[];
let pageCard: HTMLButtonElement;
let flipLayer: HTMLElement;

let isOpen = false;
let busy = false;
/** fermeture en cours : les cartes ne réagissent plus */
let closing = false;
let timeline: gsap.core.Timeline | null = null;
let flipped: { plate: HTMLElement; parent: HTMLElement } | null = null;

const isMobile = () => window.matchMedia('(max-width: 767px)').matches;
const pageScale = () => (isMobile() ? ANIM.pageScaleMobile : ANIM.page.scale);
/** Position de départ des cartes (fermé). */
const cardsFrom = () => ({ yPercent: ANIM.cardsFromYPercent });

/** Haut de la carte du bas, en part de la hauteur d'écran. */
const cardTop = () =>
  1 - pageScale() * (1 - (isMobile() ? ANIM.overflowMobile : ANIM.page.overflow));

/** Menu ouvert sur fond couleur de marque : le bouton passe en couleurs inversées. */
const toggleOpenColors = () => {
  const css = getComputedStyle(document.documentElement);
  return {
    backgroundColor: css.getPropertyValue('--color-mimine-black').trim(),
    color: css.getPropertyValue('--color-mimine-cream').trim(),
  };
};

/** Icône du bouton : les deux traits se croisent en X à l'ouverture. */
const CROSS = [
  { y: 4, rotation: 45 },
  { y: -4, rotation: -45 },
];

const getMain = () => document.getElementById('main');
/** sections épinglées recalées pendant que le menu est ouvert */
let pinned: HTMLElement[] = [];
const visibleCards = () => cards.filter((card) => !card.hidden);

function setClosedState() {
  gsap.set(cards, cardsFrom());
  gsap.set(hintLabel, { yPercent: 110 });
  gsap.set(hintTrack, { scaleX: 0, transformOrigin: '0 50%' });
  gsap.set(labels, { yPercent: 0 });
  gsap.set(lines, { y: 0, rotation: 0 });
  gsap.set(toggle, { clearProps: 'backgroundColor,color' });
  gsap.set([panel, bg, pageCard], { clearProps: 'visibility' });
  qa('[data-nav-content]', root).forEach((el) => gsap.set(el, { clearProps: 'transform' }));
}

function setAria(open: boolean) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
}

/** Masque la carte de la page courante et place la zone cliquable sur la carte du bas. */
function syncCurrentPage() {
  const path = location.pathname.replace(/\/$/, '') || '/';
  cards.forEach((card) => (card.hidden = card.dataset.href === path));
  const scale = pageScale();
  const top = cardTop();
  Object.assign(pageCard.style, {
    left: `${((1 - scale) / 2) * 100}vw`,
    top: `${top * 100}vh`,
    width: `${scale * 100}vw`,
    height: `${scale * 100}vh`,
  });
}

/** Indication « Glisser » (mobile) : la barre montre la part visible du bandeau et suit le défilement. */
function updateHint() {
  const { scrollLeft, scrollWidth, clientWidth } = list;
  if (!scrollWidth) return;
  gsap.set(hintThumb, {
    scaleX: Math.min(1, clientWidth / scrollWidth),
    xPercent: (scrollLeft / scrollWidth) * 100,
    transformOrigin: '0 50%',
  });
}

/* -------------------------------- Ouvrir -------------------------------- */
function open() {
  const main = getMain();
  if (isOpen || busy || !main) return;
  isOpen = busy = true;
  // Page bloquée pendant que le menu est ouvert (molette, glisser au doigt, y compris
  // depuis le bandeau de cartes, qui laisse passer Lenis : data-lenis-prevent).
  document.documentElement.classList.add('nav-open');
  getLenis()?.stop();
  panel.hidden = false;
  setScrollCatVisible(false);
  main.inert = true;
  setAria(true);
  setClosedState(); // la taille d'écran a pu changer depuis la dernière ouverture
  syncCurrentPage();
  list.scrollLeft = 0; // bandeau mobile : toujours repartir de la première carte
  updateHint();

  const done = () => {
    busy = false;
    visibleCards()[0]?.querySelector('a')?.focus();
  };

  if (prefersReducedMotion()) {
    gsap.set(cards, { yPercent: 0 });
    gsap.set(hintLabel, { yPercent: 0 });
    gsap.set(hintTrack, { scaleX: 1 });
    gsap.set(labels, { yPercent: -100 });
    lines.forEach((line, i) => gsap.set(line, CROSS[i]!));
    gsap.set(toggle, toggleOpenColors());
    done();
    return;
  }

  // Géométrie de la carte : on rétrécit autour du centre de l'écran, puis on descend.
  const rect = main.getBoundingClientRect();
  const vh = window.innerHeight;
  const { radius } = ANIM.page;
  const scale = pageScale();
  const visibleTop = -rect.top;
  const visibleBottom = rect.height - (visibleTop + vh);

  // Sections épinglées (position fixed) : une fois <main> transformé, « fixed » se
  // repère sur <main> et plus sur l'écran. On les recale à l'endroit où elles sont
  // vues (propriété CSS translate, indépendante des transforms GSAP).
  pinned = ScrollTrigger.getAll()
    .map((trigger) => trigger.pin)
    .filter((pin): pin is HTMLElement => !!pin && getComputedStyle(pin).position === 'fixed');
  pinned.forEach((pin) => (pin.style.translate = `0 ${visibleTop}px`));

  timeline = gsap.timeline({ onComplete: done });
  timeline
    // Réglages instantanés (pas animés) : <main> passe au-dessus du fond neutre,
    // rétrécit autour du centre de l'écran et est découpé à la zone visible.
    .set(main, {
      position: 'relative',
      zIndex: 85,
      transformOrigin: `50% ${visibleTop + vh / 2}px`,
      clipPath: `inset(${visibleTop}px 0px ${visibleBottom}px 0px round ${radius / scale}px)`,
    })
    .to(main, {
      scale,
      y: cardTop() * vh - vh / 2 + (scale * vh) / 2,
      duration: ANIM.page.duration,
      ease: ANIM.page.ease,
    })
    .to(visibleCards(), { yPercent: 0, ...ANIM.cards }, ANIM.cardsDelay)
    .to(
      hintLabel,
      { yPercent: 0, duration: ANIM.hint.duration, ease: ANIM.hint.ease },
      `>-${ANIM.hint.overlap}`, // fin de l'arrivée des cartes
    )
    .to(
      hintTrack,
      { scaleX: 1, duration: ANIM.hint.duration, ease: ANIM.hint.ease },
      `<+${ANIM.hint.lineDelay}`,
    )
    .to(lines, { y: (i) => CROSS[i]!.y, rotation: (i) => CROSS[i]!.rotation, ...ANIM.toggle }, 0)
    .to(labels, { yPercent: -100, ...ANIM.toggle }, 0)
    .to(toggle, { ...toggleOpenColors(), ...ANIM.toggle }, 0);
}

/* -------------------------------- Fermer -------------------------------- */
function finishClose() {
  const main = getMain();
  timeline?.kill();
  timeline = null;
  panel.hidden = true;
  if (main) {
    main.inert = false;
    gsap.set(main, { clearProps: 'all' });
  }
  pinned.forEach((pin) => (pin.style.translate = ''));
  pinned = [];
  setClosedState();
  setAria(false);
  isOpen = busy = closing = false;
  document.documentElement.classList.remove('nav-open');
  getLenis()?.start();
  ScrollTrigger.refresh();
  setScrollCatVisible(true);
  toggle.focus();
}

function close() {
  if (!isOpen || busy) return;
  busy = closing = true;
  if (prefersReducedMotion() || !timeline) {
    finishClose();
    return;
  }
  timeline.eventCallback('onReverseComplete', finishClose);
  timeline.timeScale(ANIM.closeTimeScale).reverse();
}

/* ------------------------- Aller vers une page ------------------------- */
function goTo(card: HTMLElement) {
  const href = card.dataset.href!;
  busy = true;
  getLenis()?.start();

  if (prefersReducedMotion()) {
    void navigate(href, { info: SKIP_CURTAIN });
    return;
  }

  const plate = q('[data-nav-plate]', card);
  const content = q('[data-nav-content]', card);
  const state = Flip.getState(plate);
  flipped = { plate, parent: plate.parentElement! };
  flipLayer.appendChild(plate);

  // Indication « Glisser » : le mot redescend dans son masque, la ligne se replie.
  gsap.to(hintLabel, { yPercent: 110, ...ANIM.out });
  gsap.to(hintTrack, { scaleX: 0, ...ANIM.out });
  // Les autres cartes remontent d'où elles sont venues ; le contenu de la carte choisie
  // (photo + titre) sort par le haut, coupé par la forme du ticket.
  gsap.to(
    visibleCards().filter((c) => c !== card),
    { yPercent: ANIM.cardsFromYPercent, stagger: 0.04, ...ANIM.out },
  );
  gsap.to(content, { yPercent: -101, ...ANIM.out });
  Flip.from(state, {
    scale: true,
    ...ANIM.flip,
    onComplete: () => void navigate(href, { info: SKIP_CURTAIN }),
  });
}

/* ------------------------------- Clavier ------------------------------- */
function onKeydown(event: KeyboardEvent) {
  if (!isOpen) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    close();
    return;
  }
  if (event.key !== 'Tab') return;

  const focusables = qa<HTMLElement>('a[href], button', root).filter(
    (el) => !el.closest('[hidden]') && el.getClientRects().length > 0,
  );
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (!first || !last) return;
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

/* ------------------------------ Cycle de vie ------------------------------ */
/** Une seule fois (le menu est persistant). */
export function initNav() {
  root = document.getElementById('site-nav')!;
  if (!root) return;
  toggle = q<HTMLButtonElement>('[data-nav-toggle]', root);
  labels = qa('[data-nav-label]', root);
  lines = qa('[data-nav-line]', root);
  panel = q('[data-nav-panel]', root);
  bg = q('[data-nav-bg]', root);
  list = q('[data-nav-list]', root);
  hintLabel = q('[data-nav-hint-label]', root);
  hintTrack = q('[data-nav-hint-track]', root);
  hintThumb = q('[data-nav-hint-thumb]', root);
  cards = qa('[data-nav-card]', root);
  pageCard = q<HTMLButtonElement>('[data-nav-page-card]', root);
  flipLayer = q('[data-nav-flip-layer]', root);

  setClosedState();

  toggle.addEventListener('click', () => (isOpen ? close() : open()));
  pageCard.addEventListener('click', close);
  list.addEventListener('scroll', updateHint, { passive: true });
  cards.forEach((card) =>
    q('a', card).addEventListener('click', (event) => {
      event.preventDefault();
      // Clic possible pendant l'arrivée des cartes : on interrompt l'ouverture et on part.
      if (!isOpen || closing || flipped) return;
      timeline?.pause();
      goTo(card);
    }),
  );
  document.addEventListener('keydown', onKeydown);
}

/** À chaque astro:page-load : remet le menu à zéro (et retire la plaque Flip). */
export function resetNav() {
  if (!root) return;

  const restore = () => {
    if (flipped) {
      gsap.set(flipped.plate, { clearProps: 'all' });
      flipped.parent.prepend(flipped.plate);
      flipped = null;
    }
    timeline?.kill();
    timeline = null;
    panel.hidden = true;
    setClosedState();
    setAria(false);
    isOpen = busy = closing = false;
    document.documentElement.classList.remove('nav-open');
    syncCurrentPage();
  };

  if (flipped) {
    gsap.set(bg, { visibility: 'hidden' }); // laisse voir la nouvelle page sous la plaque
    // La plaque plein écran remonte comme un volet et dévoile la nouvelle page.
    gsap.to(flipped.plate, {
      y: `-=${window.innerHeight}`,
      ...ANIM.flipOut,
      onComplete: restore,
    });
  } else restore();
}
