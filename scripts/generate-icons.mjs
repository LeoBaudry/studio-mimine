/**
 * Génère les icônes et l'image d'aperçu des liens dans public/ :
 * favicon.svg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png,
 * icon-maskable-512.png, og.jpg (1200 × 630, aperçu des liens partagés).
 * À relancer si le logo, les couleurs ou la photo changent : node scripts/generate-icons.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const BLACK = '#1d1b18';
const ACID = '#d4f24a';
const CREAM = '#ece9e1';
/** photo de l'aperçu des liens (src/assets/mimine/) et son cadrage (sharp : 'centre', 'top'…) */
const OG_PHOTO = 'src/assets/mimine/mimine-18.jpg';
const OG_POSITION = 'centre';

// Tête de Mimine (CatFace.astro) : tracés seuls, viewBox 477 × 285
const face = readFileSync('src/components/CatFace.astro', 'utf8')
  .match(/<path[\s\S]*?\/>/g)
  .map((p) => p.replace(/\s*data-cat-eye\s*/, ' '))
  .join('');
// Logo texte (TopLogo.astro) : viewBox 601 × 206
const words = readFileSync('src/components/TopLogo.astro', 'utf8')
  .match(/<path d="[^"]*" \/>/g)
  .join('');

/** Tête acide centrée sur un carré noir. `pad` : marge (part du côté), `radius` : arrondi. */
const iconSvg = (size, { pad = 0.14, radius = 0.22 } = {}) => {
  const w = size * (1 - pad * 2);
  const s = w / 477;
  const h = 285 * s;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" rx="${size * radius}" fill="${BLACK}"/>
  <g fill="${ACID}" transform="translate(${(size - w) / 2} ${(size - h) / 2}) scale(${s})">${face}</g>
</svg>`;
};

const png = (svg) => sharp(Buffer.from(svg)).png().toBuffer();

writeFileSync('public/favicon.svg', iconSvg(64, { pad: 0.1 }));
writeFileSync('public/apple-touch-icon.png', await png(iconSvg(180, { radius: 0 })));
writeFileSync('public/icon-192.png', await png(iconSvg(192)));
writeFileSync('public/icon-512.png', await png(iconSvg(512)));
// Maskable : le système découpe sa propre forme, la tête reste dans la zone sûre (80 %)
writeFileSync('public/icon-maskable-512.png', await png(iconSvg(512, { pad: 0.22, radius: 0 })));

// favicon.ico : PNG 32 et 16 px emballés dans un conteneur ICO
const sizes = [32, 16];
const images = await Promise.all(sizes.map((s) => png(iconSvg(s, { pad: 0.06 }))));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((s, i) => {
  const e = 6 + 16 * i;
  header.writeUInt8(s, e);
  header.writeUInt8(s, e + 1);
  header.writeUInt16LE(1, e + 4);
  header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(images[i].length, e + 8);
  header.writeUInt32LE(offset, e + 12);
  offset += images[i].length;
});
writeFileSync('public/favicon.ico', Buffer.concat([header, ...images]));

// Aperçu des liens : photo de Mimine plein cadre, logo texte crème au centre. Un voile
// sombre (dégradé radial, plus dense au centre) garde le logo lisible.
const W = 1200;
const H = 630;
const photo = await sharp(OG_PHOTO)
  .resize(W, H, { fit: 'cover', position: OG_POSITION })
  .toBuffer();
const logoW = 560;
const logoH = (206 / 601) * logoW;
const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    <radialGradient id="veil" cx="50%" cy="50%" r="65%">
      <stop offset="0" stop-color="${BLACK}" stop-opacity="0.62"/>
      <stop offset="1" stop-color="${BLACK}" stop-opacity="0.3"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#veil)"/>
  <g fill="${CREAM}" transform="translate(${(W - logoW) / 2} ${(H - logoH) / 2}) scale(${logoW / 601})">${words}</g>
</svg>`;
await sharp(photo)
  .composite([{ input: Buffer.from(og) }])
  .jpeg({ quality: 85, mozjpeg: true })
  .toFile('public/og.jpg');

console.warn('Icônes et aperçu générés dans public/.');
