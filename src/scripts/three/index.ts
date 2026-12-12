/**
 * Chargement à la demande des scènes Three.js.
 * <div data-three="demo"></div> charge src/scripts/three/scenes/demo.ts.
 *
 * IMPORTANT : ce fichier ne doit JAMAIS importer `three` directement.
 * Seules les scènes l'importent ; import.meta.glob les place dans des chunks
 * séparés, téléchargés uniquement si la page contient un [data-three].
 */
import { prefersReducedMotion } from '@/scripts/motion';
import type { SceneCleanup, SceneMount } from './types';

const scenes = import.meta.glob<{ default: SceneMount }>('./scenes/*.ts');

let cleanups: SceneCleanup[] = [];
let generation = 0;

export async function mountThreeScenes(scope: ParentNode = document) {
  const containers = [...scope.querySelectorAll<HTMLElement>('[data-three]')];
  if (containers.length === 0) return;

  const current = ++generation;

  await Promise.all(
    containers.map(async (el) => {
      const name = el.dataset.three;
      const load = scenes[`./scenes/${name}.ts`];
      if (!load) {
        console.warn(`[three] Scène introuvable : ${name}`);
        return;
      }
      const { default: mount } = await load();
      // La page a changé pendant le téléchargement : on ne monte rien.
      if (current !== generation || !el.isConnected) return;
      cleanups.push(mount(el, { reduceMotion: prefersReducedMotion() }));
    }),
  );
}

export function disposeThreeScenes() {
  generation++;
  cleanups.forEach((cleanup) => cleanup());
  cleanups = [];
}
