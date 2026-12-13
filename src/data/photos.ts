/**
 * Photos de Mimine (src/assets/mimine/), optimisées au build par <Photo>.
 * Nommage : mimine-1, mimine-2… Pour en ajouter une : déposer le JPG/PNG dans
 * src/assets/mimine/ sous le numéro suivant, puis l'appeler par son nom : photo('mimine-43').
 */
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<ImageMetadata>('/src/assets/mimine/**/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});

const byName = new Map(
  Object.entries(files).map(([path, image]) => [path.replace(/^.*\/|\.\w+$/g, ''), image]),
);

/** Photo par nom de fichier (sans extension). Erreur au build si elle n'existe pas. */
export function photo(name: string): ImageMetadata {
  const image = byName.get(name);
  if (!image) throw new Error(`Photo introuvable dans src/assets/mimine/ : ${name}`);
  return image;
}

/**
 * Photos de la Miminothèque (et de la traînée de l’accueil) : nom de fichier dans src/assets/mimine/ sans
 * extension, et un `alt` descriptif. Ajouter ici chaque nouvelle photo déposée.
 */
export const MIMINOTHEQUE = [
  { name: 'mimine-1', alt: 'Mimine, l’air contrarié, sur un meuble en bois peint' },
  { name: 'mimine-2', alt: 'Mimine allongée sur un plaid' },
  { name: 'mimine-3', alt: 'Mimine assise à côté d’une plante' },
  { name: 'mimine-4', alt: 'Mimine assise sur l’abattant des toilettes' },
  { name: 'mimine-5', alt: 'Mimine sur une boîte, sur un parquet' },
  { name: 'mimine-6', alt: 'Mimine en gros plan, couchée sur une couverture grise' },
  { name: 'mimine-7', alt: 'Mimine qui fait sa toilette, la langue sortie' },
  { name: 'mimine-8', alt: 'Mimine qui se lave la patte, les yeux fermés' },
  { name: 'mimine-9', alt: 'Mimine assise sur un lit, la queue étalée devant elle' },
  { name: 'mimine-10', alt: 'Mimine de face, les yeux grands ouverts, devant une commode' },
  { name: 'mimine-11', alt: 'Mimine en pleine toilette sur un lit, la langue sortie' },
  { name: 'mimine-12', alt: 'Mimine qui se lèche la patte sur un lit' },
  { name: 'mimine-13', alt: 'Mimine roulée en boule sur une couverture grise' },
  { name: 'mimine-14', alt: 'Mimine allongée sur un lit, les yeux mi-clos' },
  { name: 'mimine-15', alt: 'Mimine endormie en boule, la queue par-dessus' },
  {
    name: 'mimine-16',
    alt: 'Mimine assise seule sur un parquet, au milieu d’une pièce blanche',
  },
  { name: 'mimine-17', alt: 'Mimine assise bien droite sur un coussin à motifs' },
  { name: 'mimine-18', alt: 'Mimine allongée sur un rebord de fenêtre' },
  { name: 'mimine-19', alt: 'Mimine sur un tapis, à côté d’une commode rouge' },
  { name: 'mimine-20', alt: 'Mimine assise en haut d’un escalier en bois' },
  { name: 'mimine-21', alt: 'Mimine couchée sur un griffoir en carton imprimé de chats' },
  { name: 'mimine-22', alt: 'Mimine couchée sur une chaise en rotin' },
  { name: 'mimine-23', alt: 'Mimine sur des coussins à feuilles tropicales' },
  { name: 'mimine-24', alt: 'Mimine derrière une fenêtre, les pattes sur le rebord' },
  { name: 'mimine-25', alt: 'Mimine en gros plan, le menton posé sur un coussin' },
  { name: 'mimine-26', alt: 'Mimine sur une terrasse, à côté d’un pot de fleurs' },
  { name: 'mimine-27', alt: 'Mimine à moitié endormie sur un plaid' },
  { name: 'mimine-28', alt: 'Mimine assise à côté d’un lampadaire à rayures' },
  { name: 'mimine-29', alt: 'Mimine allongée sur un canapé bleu' },
  { name: 'mimine-30', alt: 'Mimine assise sur un parquet clair, contre un mur rose' },
  { name: 'mimine-31', alt: 'Mimine de près, l’air renfrogné, sur un coussin à motifs' },
  { name: 'mimine-32', alt: 'Mimine assise sur un lit au plaid rouge' },
  { name: 'mimine-33', alt: 'Mimine en gros plan, l’air sévère, dans un salon' },
  { name: 'mimine-34', alt: 'Mimine assise devant un paravent en osier' },
  { name: 'mimine-35', alt: 'Mimine assise sur une marche d’escalier en bois' },
  {
    name: 'mimine-36',
    alt: 'Mimine endormie, le museau dans sa fourrure',
  },
  { name: 'mimine-37', alt: 'Une main qui caresse Mimine, installée sur un fauteuil' },
  { name: 'mimine-38', alt: 'Mimine assise sur un rebord en bois, contre un mur rose' },
  { name: 'mimine-39', alt: 'Mimine couchée sur une marche, l’air contrarié' },
  { name: 'mimine-40', alt: 'Mimine qui fait sa toilette sur un canapé' },
];
