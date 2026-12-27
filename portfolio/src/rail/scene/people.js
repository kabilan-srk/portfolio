// People. Each has legs or a saree, a body, two arms and a head, and can walk and wave.
import * as THREE from 'three';
import { many, std } from './core';

const CLOTHES = [0xb5342c, 0x2d5fa8, 0xe0a526, 0x3b8a5a, 0xd9d4c7, 0x7a3f8f, 0xc76a8a, 0x39424e, 0xe8e6df, 0x1f7f86];
const TROUSERS = [0x2b3140, 0x4a4238, 0x5a6472, 0x23262b];
const SKIN = [0x8a5a3c, 0x6f4630, 0xa06d4a];

// They face +x. Limbs hang from the point where they turn.
const PARTS = {
  saree: [new THREE.CylinderGeometry(0.16, 0.23, 0.92, 10), 0, 0.5, 0],
  legL: [new THREE.CapsuleGeometry(0.075, 0.72, 3, 8).translate(0, -0.42, 0), 0, 0.92, -0.09],
  legR: [new THREE.CapsuleGeometry(0.075, 0.72, 3, 8).translate(0, -0.42, 0), 0, 0.92, 0.09],
  body: [new THREE.CapsuleGeometry(0.18, 0.34, 4, 10).scale(0.8, 1, 1.05), 0, 1.16, 0],
  armL: [new THREE.CapsuleGeometry(0.05, 0.5, 3, 8).translate(0, -0.27, 0), 0, 1.38, -0.23],
  armR: [new THREE.CapsuleGeometry(0.05, 0.5, 3, 8).translate(0, -0.27, 0), 0, 1.38, 0.23],
  head: [new THREE.SphereGeometry(0.125, 12, 10), 0, 1.63, 0],
  hair: [new THREE.SphereGeometry(0.137, 12, 8, 0, 6.3, 0, 1.7), -0.015, 1.655, 0],
};

// Make `n` people. Call pose() for each, then done().
export function crowd(parent, n, seed = 0) {
  const cloth = std(0xffffff, { roughness: 0.9 });
  const saree = (i) => (i + seed) % 5 < 2;
  const c = new THREE.Color();
  const meshes = Object.entries(PARTS).map(([name, [geo, x, y, z]]) => {
    const mesh = many(parent, geo, cloth, n, () => {});
    for (let i = 0; i < n; i++) {
      const top = CLOTHES[(i * 7 + seed + 3) % 10], k = i + seed;
      mesh.setColorAt(i, c.set({ saree: top, legL: TROUSERS[k % 4], legR: TROUSERS[k % 4], body: saree(i) ? CLOTHES[(k * 3) % 10] : top, hair: k % 9 === 4 ? 0x8b8883 : 0x15110f }[name] ?? SKIN[k % 3]));
    }
    mesh.castShadow = true;
    mesh.frustumCulled = false;
    return { name, mesh, at: new THREE.Vector3(x, y, z) };
  });
  const base = new THREE.Matrix4(), local = new THREE.Matrix4(), none = new THREE.Matrix4().makeScale(0, 0, 0);
  const pos = new THREE.Vector3(), size = new THREE.Vector3(), turn = new THREE.Quaternion(), e = new THREE.Euler();
  const one = new THREE.Vector3(1, 1, 1);

  return {
    // `stride` is the phase of the walk, null when standing. `wave` is null or a phase.
    pose(i, { x, y = 0.1, z, face = 0, s = 1, stride = null, wave = null, hidden = false }) {
      const step = stride === null ? 0 : Math.sin(stride) * 0.5;
      pos.set(x, y + (stride === null ? 0 : Math.abs(Math.cos(stride)) * 0.03), z);
      base.compose(pos, turn.setFromEuler(e.set(0, face, 0)), size.setScalar(s));
      for (const { name, mesh, at } of meshes) {
        if (hidden || (name === 'saree') !== saree(i) && (name === 'saree' || name.startsWith('leg'))) { mesh.setMatrixAt(i, none); continue; }
        e.set(0, 0, 0);
        if (name === 'legL' || name === 'armR') e.z = step;
        if (name === 'legR' || name === 'armL') e.z = -step;
        if (name === 'armL') e.x = 0.1;
        if (name === 'armR') { e.x = -0.1; if (wave !== null) e.set(-2.7 + Math.sin(wave) * 0.35, 0, 0); }
        local.compose(at, turn.setFromEuler(e), one).premultiply(base);
        mesh.setMatrixAt(i, local);
      }
    },
    done() { for (const { mesh } of meshes) mesh.instanceMatrix.needsUpdate = true; },
  };
}
