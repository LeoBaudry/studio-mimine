import * as THREE from 'three';
import type { SceneMount } from '../types';

/** Scène de démonstration : un icosaèdre filaire qui tourne. */
const mount: SceneMount = (container, { reduceMotion }) => {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 4;

  const geometry = new THREE.IcosahedronGeometry(1.2, 1);
  const material = new THREE.MeshNormalMaterial({ wireframe: true });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  const render = () => renderer.render(scene, camera);

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = container;
    renderer.setSize(width, height);
    camera.aspect = width / height || 1;
    camera.updateProjectionMatrix();
    render();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  if (!reduceMotion) {
    renderer.setAnimationLoop((time) => {
      mesh.rotation.x = time * 0.0003;
      mesh.rotation.y = time * 0.0005;
      render();
    });
  }

  return () => {
    renderer.setAnimationLoop(null);
    observer.disconnect();
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
};

export default mount;
