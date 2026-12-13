import { photo } from '@/data/photos';

/** FAUX CONTENU pour juger le rendu. À remplacer par les vrais textes et images. */
/** Services provisoires. `image` : photo de la row dans <ExpandingRows> ; `position` : cadrage desktop sur la tête. */
export const SERVICES = [
  {
    title: 'Identité visuelle',
    text: 'Logo, typographies, couleurs et tout ce qui fait qu’on vous reconnaît du coin de l’œil, même de loin et même pressé.',
    image: photo('mimine-21'),
    position: '50% 38%',
  },
  {
    title: 'Web',
    text: 'Des sites rapides, animés juste ce qu’il faut et faciles à mettre à jour, pensés pour être parcourus plutôt que subis.',
    image: photo('mimine-18'),
    position: '50% 35%',
  },
  {
    title: 'Print',
    text: 'Affiches, éditions et papeterie imprimées avec soin, parce qu’un beau papier se garde plus longtemps qu’une story.',
    image: photo('mimine-23'),
    position: '50% 38%',
  },
  {
    title: 'Réseaux sociaux',
    text: 'Une ligne éditoriale et des formats qui vous ressemblent, déclinés sans s’essouffler d’une publication à l’autre.',
    image: photo('mimine-11'),
    position: '50% 30%',
  },
];

export const TEAM = [
  { name: 'Léo', role: 'Direction artistique', image: photo('mimine-1') },
  { name: 'Camille', role: 'Développement', image: photo('mimine-3') },
  { name: 'Sacha', role: 'Stratégie & rédaction', image: photo('mimine-5') },
];
