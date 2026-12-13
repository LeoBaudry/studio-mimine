import type { APIRoute } from 'astro';

/**
 * /sitemap.xml : liste des pages pour les moteurs de recherche, générée depuis les fichiers
 * de src/pages (sauf la 404). Une nouvelle page y apparaît d'elle-même.
 */
const pages = Object.keys(import.meta.glob('./*.astro'))
  .map((file) => file.replace(/^\.\/|\.astro$/g, ''))
  .filter((name) => name !== '404')
  // Barre finale : comme l'adresse officielle (canonical) des pages construites
  .map((name) => (name === 'index' ? '/' : `/${name}/`));

export const GET: APIRoute = ({ site }) => {
  const urls = pages
    .map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`)
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
