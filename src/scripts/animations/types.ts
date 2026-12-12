export interface AnimationOptions {
  /** true si l'utilisateur a demandé à réduire les animations */
  reduceMotion: boolean;
}

/**
 * Une fonction d'animation cherche ses éléments dans `scope` et crée ses tweens,
 * SplitText et ScrollTrigger. Elle est appelée à l'intérieur d'un gsap.matchMedia() :
 * tout ce qu'elle crée est annulé automatiquement au changement de page.
 */
export type AnimationInit = (scope: ParentNode, options: AnimationOptions) => void;
