/**
 * Point d'entrée unique de GSAP : on importe toujours gsap et ses plugins d'ici
 * pour être sûr qu'ils sont enregistrés une seule fois.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

export { gsap, ScrollTrigger, SplitText, Flip };
