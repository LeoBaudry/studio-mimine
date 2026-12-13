import type { ImageMetadata } from 'astro';
import { photo } from '@/data/photos';

/** Pages du menu. Contenus provisoires. */
export interface NavPage {
  href: string;
  title: string;
  phrase: string;
  image: ImageMetadata;
}

export const NAV_PAGES: NavPage[] = [
  {
    href: '/',
    title: 'Accueil',
    phrase: 'Le studio en un coup d’œil.',
    image: photo('mimine-10'),
  },
  {
    href: '/agence',
    title: 'Studio',
    phrase: 'Qui se cache derrière.',
    image: photo('mimine-17'),
  },
  {
    href: '/services',
    title: 'Services',
    phrase: 'Ce qu’on sait faire.',
    image: photo('mimine-28'),
  },
  {
    href: '/miminotheque',
    title: 'Miminothèque',
    phrase: 'Toutes les photos de Mimine.',
    image: photo('mimine-34'),
  },
  {
    href: '/contact',
    title: 'Contact',
    phrase: 'On en parle ?',
    image: photo('mimine-30'),
  },
];
