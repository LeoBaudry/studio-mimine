// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // Adresse publique du site : sert aux liens absolus (canonical, aperçus des liens,
  // sitemap). À remplacer par le vrai domaine une fois connu.
  site: 'https://studio-mimine.fr',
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
    plugins: [tailwindcss()],
    // img-auto-parallax : ne pas pré-optimiser (worker et wasm d'onnxruntime)
    optimizeDeps: {
      exclude: ['img-auto-parallax', 'onnxruntime-web'],
    },
  },
});
