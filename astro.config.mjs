// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  vite: {
    // Tailwind CSS v4 via le plugin Vite officiel (pas @astrojs/tailwind)
    plugins: [tailwindcss()],
    // img-auto-parallax : ne pas pré-optimiser (worker et wasm d'onnxruntime)
    optimizeDeps: {
      exclude: ['img-auto-parallax', 'onnxruntime-web'],
    },
  },
});
