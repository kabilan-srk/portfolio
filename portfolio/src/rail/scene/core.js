// Small helpers shared by every part of the scene.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Hands the page back to the browser for a moment, so building the scene never freezes it.
export const breathe = () => (globalThis.scheduler?.yield ? globalThis.scheduler.yield() : new Promise((done) => {
  const { port1, port2 } = new MessageChannel();
  port1.onmessage = () => { port1.close(); done(); };
  port2.postMessage(0);
}));

export function random(seed = 5) {
  let s = seed;
  const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return { next, range: (a, b) => a + next() * (b - a) };
}

export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });

// Long boxes are cut into slices so they can follow the curves in bend.js.
export function box(parent, w, h, d, mat, x, y, z, r = 0) {
  const m = new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d, w > 30 ? Math.ceil(w / 8) : 1), mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function many(parent, geo, mat, n, place) {
  const mesh = new THREE.InstancedMesh(geo, mat, n);
  const o = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    o.position.set(0, 0, 0);
    o.rotation.set(0, 0, 0);
    o.scale.set(1, 1, 1);
    place(o, i);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  }
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}

// A flat painted board. `draw` works in world units.
export function panel(parent, w, h, draw, x, y, z, glow = 0.3, px = 64) {
  const map = canvasTexture(Math.round(w * px), Math.round(h * px), (g) => { g.scale(px, px); draw(g); });
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: glow }),
  );
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

export const words = (bg, fg, text, w, h) => (g) => {
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.fillStyle = fg;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `bold ${h * 0.6}px Helvetica, "Tamil Sangam MN", "Devanagari Sangam MN", sans-serif`;
  g.fillText(text, w / 2, h / 2, w * 0.94);
};
