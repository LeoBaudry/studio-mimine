/**
 * Registre des animations de page. Pour ajouter un type d'animation :
 * 1. créer un fichier dans ce dossier qui exporte une AnimationInit ;
 * 2. l'ajouter au tableau ANIMATIONS ci-dessous.
 */
import { gsap } from '@/scripts/gsap';
import { MOTION_OK, REDUCED_MOTION } from '@/scripts/motion';
import type { AnimationInit } from './types';
import { initSplitTitles } from './split-title';
import { initScrollReveals } from './scroll-reveal';
import { initParallax } from './parallax';

const ANIMATIONS: AnimationInit[] = [initSplitTitles, initScrollReveals, initParallax];

let mm: gsap.MatchMedia | null = null;

export function initPageAnimations(scope: ParentNode = document) {
  killPageAnimations();
  mm = gsap.matchMedia();
  mm.add({ reduceMotion: REDUCED_MOTION, motionOK: MOTION_OK }, (context) => {
    const reduceMotion = Boolean(context.conditions?.reduceMotion);
    ANIMATIONS.forEach((init) => init(scope, { reduceMotion }));
  });
}

/** Annule tweens, SplitText et ScrollTrigger créés par initPageAnimations. */
export function killPageAnimations() {
  mm?.revert();
  mm = null;
}
