// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

/**
 * img-auto-parallax sans son modèle de profondeur : nos photos ont leur carte de
 * profondeur déjà calculée (`.depth.png` à côté, voir ParallaxImage.astro), le modèle
 * (≈ 25 Mo) et ONNX Runtime (≈ 30 Mo) ne servent jamais. On coupe leurs liens pour
 * que Vite ne les copie pas dans le build. Une photo sans `.depth.png` reste fixe.
 */
const withoutDepthModel = {
  name: 'img-auto-parallax-sans-modele',
  enforce: /** @type {const} */ ('pre'),
  /** @param {string} code @param {string} id */
  transform(code, id) {
    if (!id.includes('img-auto-parallax/dist/')) return;
    return code
      .replace(/new URL\("\.\.\/models\/[^"]+\.onnx", import\.meta\.url\)/g, 'new URL("data:,")')
      .replace(
        'import("onnxruntime-web/webgpu")',
        'Promise.reject(new Error("img-auto-parallax : modèle retiré du build"))',
      );
  },
};

// https://astro.build/config
export default defineConfig({
  // Adresse publique du site : sert aux liens absolus (canonical, aperçus des liens,
  // sitemap). N'influe pas sur l'hébergement : le site marche à n'importe quelle adresse.
  // Sur Netlify, son adresse (variable URL, fournie au build) ; ailleurs, le domaine final.
  site: process.env.URL ?? 'https://studio-mimine.leo-baudry.fr',
  // Ancienne adresse de la page Studio
  redirects: { '/agence': '/studio' },
  // Photos (<Photo>, src/components/Photo.astro) : qualité par format. L'AVIF a sa propre
  // échelle : à 50, il pèse environ deux fois moins qu'un WebP à 75, pour un rendu égal.
  image: {
    service: {
      entrypoint: 'astro/assets/services/sharp',
      config: { webp: { quality: 75 }, avif: { quality: 50 } },
    },
  },
  vite: {
    // Tailwind CSS v4 via le plugin Vite officiel (pas @astrojs/tailwind)
    plugins: [tailwindcss(), withoutDepthModel],
    // img-auto-parallax : ne pas pré-optimiser (worker et wasm d'onnxruntime)
    optimizeDeps: {
      exclude: ['img-auto-parallax', 'onnxruntime-web'],
    },
  },
});
