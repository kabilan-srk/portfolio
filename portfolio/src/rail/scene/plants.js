// Trees and palms made of painted leaf cards.
import * as THREE from 'three';
import { canvasTexture, random } from './core';

// Quads that can be seen from both sides, but are always lit as if from outside the crown.
function cards() {
  const position = [], normal = [], uv = [];
  return {
    quad(corners, normals, uvs) {
      for (const [a, b, c] of [[0, 1, 2], [0, 2, 3], [2, 1, 0], [3, 2, 0]]) {
        for (const k of [a, b, c]) { position.push(...corners[k]); normal.push(...normals[k]); uv.push(...uvs[k]); }
      }
    },
    build() {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      return geo;
    },
  };
}

// A round, uneven crown about 2.4 m in radius.
export function crownShape(count = 20, seed = 3) {
  const rnd = random(seed), out = cards();
  const n = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(), p = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    const y = 1 - ((i + 0.5) / count) * 1.7, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4;
    n.set(Math.cos(a) * r, y, Math.sin(a) * r).normalize();
    right.set(rnd.range(-1, 1), rnd.range(-1, 1), rnd.range(-1, 1)).cross(n).normalize();
    up.crossVectors(n, right);
    const out3 = rnd.range(1, 1.6), size = rnd.range(1.15, 1.6);
    const at = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => p.copy(n).multiplyScalar(out3).addScaledVector(right, u * size).addScaledVector(up, v * size).toArray());
    // light the card like the round crown it belongs to, brighter on top
    const lit = at.map((c) => p.fromArray(c).add({ x: 0, y: 0.7, z: 0 }).normalize().toArray());
    out.quad(at, lit, [[0, 0], [1, 0], [1, 1], [0, 1]]);
  }
  return out.build();
}

// One palm frond, 3.9 m long, drooping. It grows along +y and droops towards -x.
export function frondShape() {
  const out = cards(), steps = 5;
  const point = (t, side) => [-1.5 * t * t, 3.9 * t * (1 - 0.12 * t), side * 0.72];
  const up = [1, 0.25, 0];
  for (let i = 0; i < steps; i++) {
    const a = i / steps, b = (i + 1) / steps;
    out.quad([point(a, -1), point(a, 1), point(b, 1), point(b, -1)], [up, up, up, up], [[0, a], [1, a], [1, b], [0, b]]);
  }
  return out.build();
}

export function leafTexture() {
  const rnd = random(11);
  return canvasTexture(256, 256, (g) => {
    const greens = ['#3f6a2c', '#557f38', '#2f5424', '#6d9446', '#486f30', '#7c9c4c'];
    for (let i = 0; i < 420; i++) {
      const a = rnd.range(0, 6.283), r = Math.sqrt(rnd.next()) * 112;
      g.fillStyle = greens[i % greens.length];
      g.beginPath();
      g.ellipse(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, rnd.range(6, 12), rnd.range(3, 5), rnd.range(0, 3.1), 0, 7);
      g.fill();
    }
  });
}

export function frondTexture() {
  const rnd = random(12);
  return canvasTexture(128, 512, (g) => {
    for (let y = 500; y > 14; y -= 5) { // leaflets, longest in the middle, pointing to the tip
      const t = 1 - y / 512, reach = 60 * Math.sin(Math.PI * (0.12 + t * 0.86));
      for (const s of [-1, 1]) {
        g.strokeStyle = ['#4c7a34', '#5d8a3c', '#3d662b', '#79994a'][Math.floor(rnd.range(0, 4))];
        g.lineWidth = 4.2;
        g.beginPath(); g.moveTo(64, y); g.lineTo(64 + s * reach, y - reach * 0.55 - rnd.range(0, 6)); g.stroke();
      }
    }
    g.strokeStyle = '#8a8a4a'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(64, 512); g.lineTo(64, 12); g.stroke();
  });
}

export const leafy = (map) => new THREE.MeshStandardMaterial({ map, alphaTest: 0.42, roughness: 0.95 });
