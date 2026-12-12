export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
export const MOTION_OK = '(prefers-reduced-motion: no-preference)';

export const prefersReducedMotion = (): boolean => window.matchMedia(REDUCED_MOTION).matches;
export const DESKTOP = '(min-width: 768px)';
