// Life at the stations: passengers and signals.
import * as THREE from 'three';
import { box, many, panel, std, words } from './core';
import { crowd } from './people';

export const LINE2 = 5.14; // z of the second line

// Platform 2, nearest the camera: passengers, benches, luggage and a tea stall.
export function addPlatformLife(g, stopX, rnd, { lite }) {
  const cx = stopX - 60;
  const pave = std(0xa39c91, { roughness: 0.95 });
  box(g, 150, 1.3, 5.4, pave, cx, -0.55, 11.8);
  box(g, 150, 0.05, 0.3, std(0xf2d03c), cx, 0.13, 9.35);
  box(g, 150, 0.06, 0.6, std(0xa4503f), cx, 0.12, 10);
  many(g, new THREE.BoxGeometry(0.04, 0.02, 4.1), std(0x7d776d), 74, (o, i) => o.position.set(cx - 74 + i * 2, 0.11, 12.4));

  const wood = std(0x35608f, { metalness: 0.3, roughness: 0.5 });
  for (const dx of [-62, -40, 6, 28, 46]) { // steel benches
    box(g, 2.6, 0.08, 0.6, wood, cx + dx, 0.62, 12.9);
    box(g, 2.6, 0.5, 0.08, wood, cx + dx, 1, 13.2);
    for (const s of [-1.1, 1.1]) box(g, 0.08, 0.55, 0.5, wood, cx + dx + s, 0.36, 12.9);
  }

  const sx = cx + 17; // tea stall
  const teal = std(0x2a7f78);
  box(g, 4.2, 1.15, 1.8, teal, sx, 0.7, 12.9);
  box(g, 4.4, 0.1, 2, std(0xd8d3c6, { roughness: 0.3 }), sx, 1.32, 12.9);
  for (const a of [-2, 2]) for (const b of [-0.9, 0.9]) box(g, 0.09, 2.7, 0.09, teal, sx + a, 1.45, 12.9 + b);
  box(g, 4.9, 0.12, 2.8, std(0xb5342c), sx, 2.85, 12.9);
  panel(g, 4.6, 0.6, words('#f4c20d', '#111', 'தேநீர்  चाय  TEA', 4.6, 0.6), sx, 2.5, 14.32, 0.35);
  many(g, new THREE.CylinderGeometry(0.11, 0.09, 0.3, 10), std(0xc98a2b, { metalness: 0.5, roughness: 0.3 }), 9, (o, i) => o.position.set(sx - 1.6 + i * 0.4, 1.52, 13.2));

  // Passengers wait on both platforms. Some stroll, some wave as the train moves, and on
  // platform 1 some get on and off while it stands.
  const n = lite ? 26 : 64;
  const people = Array.from({ length: n }, (_, i) => {
    const near = i % 3 !== 0;
    const strolls = rnd.next() < 0.34;
    return {
      x: near ? cx + rnd.range(-70, 70) : stopX + rnd.range(-60, 34),
      z: near ? rnd.range(10.6, 12.2) : rnd.range(-7.6, -4.6),
      s: rnd.range(0.9, 1.06), face: near ? rnd.range(0.6, 2.5) : rnd.range(-2.5, -0.6), // roughly towards the track
      v: strolls ? rnd.range(0.6, 1.1) : 0,
      span: rnd.range(6, 16), phase: rnd.range(0, 40),
      waves: near && !strolls && i % 4 < 2,
      role: near || strolls ? null : ['on', 'off', null][i % 5 % 3],
      delay: rnd.range(0.5, 7),
    };
  });
  const crew = crowd(g, n, Math.round(stopX / 1400) * 3);
  // `stood` is how long our train has been standing here, null when it is not. `doors` are its x positions.
  function walk(t, moving, stood, doors) {
    people.forEach((q, i) => {
      if (q.v) { // back and forth over `span` metres, turning at each end
        const d = q.v * t + q.phase, lap = d % (q.span * 2), back = lap > q.span;
        crew.pose(i, { x: q.x + (back ? q.span * 2 - lap : lap), z: q.z, s: q.s, face: back ? Math.PI : 0, stride: d * 4.2 });
        return;
      }
      if (q.role && stood !== null && doors.length) {
        const door = doors.reduce((a, b) => (Math.abs(b - q.x) < Math.abs(a - q.x) ? b : a));
        const dx = door - q.x, dz = -2.2 - q.z, far = Math.hypot(dx, dz);
        const gone = Math.max(0, Math.min(far, (stood - q.delay) * 1.25)); // metres walked
        const k = q.role === 'on' ? gone / far : 1 - gone / far;
        const walking = gone > 0 && gone < far;
        crew.pose(i, { x: q.x + dx * k, z: q.z + dz * k, s: q.s, hidden: k > 0.98,
          face: walking ? Math.atan2(-dz, dx) + (q.role === 'on' ? 0 : Math.PI) : q.face, stride: walking ? gone * 4.2 : null });
        return;
      }
      crew.pose(i, { x: q.x, z: q.z, s: q.s, face: q.face + Math.sin(t * 0.3 + q.phase) * 0.12, wave: q.waves && moving ? t * 7 + q.phase : null });
    });
    crew.done();
  }
  walk(0, false, null, []);
  const bags = people.filter((q) => !q.v && !q.role).slice(0, 18);
  many(g, new THREE.BoxGeometry(0.42, 0.55, 0.26), std(0x33465c), bags.length, (b, i) => {
    b.position.set(bags[i].x + 0.45, 0.38, bags[i].z + 0.1); b.rotation.y = i;
  }).castShadow = true;
  return walk;
}

// A colour light signal: red while the train stands, green once it may go.
export function addSignal(g, stopX) {
  const post = std(0x9aa0a6, { metalness: 0.6 });
  const x = stopX + 15, z = 2.55;
  box(g, 0.14, 5.2, 0.14, post, x, 1.9, z);
  box(g, 0.3, 2, 0.6, std(0x0d0e10), x, 5, z, 0.08);
  const lens = new THREE.SphereGeometry(0.2, 16, 12);
  const on = { red: new THREE.Color(7, 0.35, 0.2), green: new THREE.Color(0.2, 5, 1.6) };
  const lamp = (y) => {
    const m = new THREE.Mesh(lens, new THREE.MeshBasicMaterial());
    m.position.set(x - 0.06, y, z + 0.16);
    g.add(m);
    return m.material.color;
  };
  const green = lamp(5.5), red = lamp(4.55);
  return (go) => {
    green.copy(on.green).multiplyScalar(go ? 1 : 0.015);
    red.copy(on.red).multiplyScalar(go ? 0.015 : 1);
  };
}
