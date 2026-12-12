/** Pages du menu. Contenus provisoires. */
export interface NavPage {
  href: string;
  title: string;
  phrase: string;
  image: string;
}

export const NAV_PAGES: NavPage[] = [
  {
    href: '/',
    title: 'Accueil',
    phrase: 'Le studio en un coup d’œil.',
    image: '/img/mimine/grumpy.webp',
  },
  {
    href: '/agence',
    title: 'Agence',
    phrase: 'Qui se cache derrière.',
    image: '/img/mimine/plant.webp',
  },
  {
    href: '/services',
    title: 'Services',
    phrase: 'Ce qu’on sait faire.',
    image: '/img/mimine/lying.webp',
  },
  { href: '/contact', title: 'Contact', phrase: 'On en parle ?', image: '/img/mimine/box.webp' },
];
