/**
 * Registre des animations de page. Pour ajouter un type d'animation :
 * 1. créer un fichier dans ce dossier qui exporte une AnimationInit ;
 * 2. l'ajouter au tableau ANIMATIONS ci-dessous.
 */
import { gsap } from '@/scripts/gsap';
import { DESKTOP, MOTION_OK, REDUCED_MOTION } from '@/scripts/motion';
import type { AnimationInit } from './types';
import { initSplitTitles } from './split-title';
import { initLines } from './lines';
import { initScrollReveals } from './scroll-reveal';
import { initParallax } from './parallax';
import { initWordsReveal } from './words-reveal';
import { initRise } from './rise';
import { initImageTrail } from './image-trail';
import { initTopLogo } from './top-logo';
import { initStack } from './stack';
import { initSnap } from './snap';
import { initCursorBadge } from './cursor-badge';
import { initFooter } from './footer';
import { initExpandingRows } from './expanding-rows';
import { initRollLinks } from './roll-link';
import { initCopy } from './copy';
import { initPhotoZoom } from './photo-zoom';
import { initPhotoReveal } from './photo-reveal';
import { initZoomCursor } from './zoom-cursor';
import { initErrorPage } from './error-page';
import { initMimineBubble } from './mimine-bubble';

const ANIMATIONS: AnimationInit[] = [
  initSplitTitles,
  initLines,
  initScrollReveals,
  initPhotoReveal,
  initParallax,
  initWordsReveal,
  initRise,
  initImageTrail,
  initTopLogo,
  initStack,
  initExpandingRows,
  initFooter,
  initSnap,
  initCursorBadge,
  initRollLinks,
  initCopy,
  initPhotoZoom,
  initZoomCursor,
  initErrorPage,
  initMimineBubble,
];

let mm: gsap.MatchMedia | null = null;

export function initPageAnimations(scope: ParentNode = document) {
  killPageAnimations();
  mm = gsap.matchMedia();
  mm.add({ reduceMotion: REDUCED_MOTION, motionOK: MOTION_OK, isDesktop: DESKTOP }, (context) => {
    const options = {
      reduceMotion: Boolean(context.conditions?.reduceMotion),
      isDesktop: Boolean(context.conditions?.isDesktop),
    };
    const cleanups = ANIMATIONS.map((init) => init(scope, options));
    return () => cleanups.forEach((cleanup) => cleanup?.());
  });
}

/** Annule tweens, SplitText et ScrollTrigger créés par initPageAnimations. */
export function killPageAnimations() {
  mm?.revert();
  mm = null;
}
