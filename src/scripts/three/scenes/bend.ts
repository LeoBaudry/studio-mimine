/**
 * Images courbées : un seul canvas fixe pour toute la page, un plan par <img data-bend>,
 * calé chaque frame sur la position DOM de l'image et déformé dans le vertex shader :
 * l'image arrive du bas déformée et se redresse en atteignant le centre de l'écran,
 * courbure renforcée par la vitesse de scroll (Lenis).
 * Chargé à la demande par <div data-three="bend">, détruit au changement de page.
 */
import * as THREE from 'three';
import { gsap } from '@/scripts/gsap';
import { getLenis } from '@/scripts/lenis';
import type { SceneMount } from '../types';
import vertexShader from '../shaders/bend.vert.glsl?raw';
import fragmentShader from '../shaders/bend.frag.glsl?raw';

/* ------------------------------ Réglages ------------------------------ */
const BEND = {
  /** position (part de la hauteur d'écran, depuis le centre) où la courbure est max */
  range: 0.5,
};
const VELOCITY = {
  /** vitesse Lenis (px/frame) correspondant à la courbure max */
  max: 40,
  /** lissage (0..1, plus petit = plus doux) */
  smoothing: 0.1,
};
/* ---------------------------------------------------------------------- */

const noop = () => {};

const mount: SceneMount = (container, { reduceMotion }) => {
  const images = [...document.querySelectorAll<HTMLImageElement>('img[data-bend]')];
  if (reduceMotion || images.length === 0) return noop;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return noop; // pas de WebGL : les images DOM restent visibles, droites
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  const geometry = new THREE.PlaneGeometry(1, 1, 32, 32);

  const items = images.map((img) => {
    const texture = new THREE.Texture(img);
    texture.colorSpace = THREE.SRGBColorSpace;
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      uniforms: {
        uTexture: { value: texture },
        uBend: { value: 0 },
        uVelocity: { value: 0 },
        uImageSize: { value: new THREE.Vector2(1, 1) },
        uPlaneSize: { value: new THREE.Vector2(1, 1) },
      },
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.visible = false;
    scene.add(mesh);

    const item = { img, mesh, material, texture, ready: false };
    const onReady = () => {
      texture.needsUpdate = true;
      material.uniforms.uImageSize!.value.set(img.naturalWidth, img.naturalHeight);
      item.ready = true;
      img.style.opacity = '0'; // le plan WebGL remplace l'image DOM
    };
    if (img.complete && img.naturalWidth) onReady();
    else img.addEventListener('load', onReady, { once: true });
    return item;
  });

  const resize = () => {
    const { innerWidth: w, innerHeight: h } = window;
    renderer.setSize(w, h);
    Object.assign(camera, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 });
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  let velocity = 0;
  let menuOpen = false;

  const tick = () => {
    // Menu ouvert (<main> réduit en carte) : on rend la main aux images DOM.
    const open = Boolean(document.getElementById('main')?.inert);
    if (open !== menuOpen) {
      menuOpen = open;
      renderer.domElement.style.visibility = open ? 'hidden' : '';
      items.forEach((item) => item.ready && (item.img.style.opacity = open ? '' : '0'));
    }
    if (menuOpen) return;

    const target = THREE.MathUtils.clamp((getLenis()?.velocity ?? 0) / VELOCITY.max, -1, 1);
    velocity += (target - velocity) * VELOCITY.smoothing;

    const { innerWidth: w, innerHeight: h } = window;
    for (const item of items) {
      if (!item.ready) continue;
      const r = item.img.getBoundingClientRect();
      item.mesh.visible = r.bottom > 0 && r.top < h;
      if (!item.mesh.visible) continue;

      item.mesh.scale.set(r.width, r.height, 1);
      item.mesh.position.set(r.left + r.width / 2 - w / 2, h / 2 - r.top - r.height / 2, 0);
      const centerOffset = (r.top + r.height / 2 - h / 2) / (h * BEND.range);
      const u = item.material.uniforms;
      u.uBend!.value = THREE.MathUtils.clamp(centerOffset, 0, 1);
      u.uVelocity!.value = velocity;
      u.uPlaneSize!.value.set(r.width, r.height);
    }
    renderer.render(scene, camera);
  };
  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    window.removeEventListener('resize', resize);
    items.forEach(({ img, material, texture }) => {
      img.style.opacity = '';
      texture.dispose();
      material.dispose();
    });
    geometry.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
};

export default mount;
