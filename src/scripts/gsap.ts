/**
 * Point d'entrée unique de GSAP : on importe toujours gsap et ses plugins d'ici
 * pour être sûr qu'ils sont enregistrés une seule fois.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };
