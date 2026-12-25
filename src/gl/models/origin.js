import * as THREE from 'three';
import { createWatch } from '../watch.js';

// 01 ORIGIN — the v1 watch, wrapped as a showcase model (shared geometry base for other models).
export function createOrigin(mats) {
  const watch = createWatch(mats);
  const root = new THREE.Group();
  root.name = 'Origin';
  root.add(watch.root);
  return {
    id: 'origin',
    root,
    update(state) { watch.update(state); },
    dispose() { watch.dispose(); },
  };
}
