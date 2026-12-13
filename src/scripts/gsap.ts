/**
 * Point d'entrée unique de GSAP : on importe toujours gsap et ses plugins d'ici
 * pour être sûr qu'ils sont enregistrés une seule fois.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);
// Mobile : la barre d'adresse qui apparaît / disparaît ne relance pas tous les calculs.
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger, SplitText, Flip };
