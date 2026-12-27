// Where the visitor watches from: a window seat, the open door, the driver's cab, beside the
// track, down in a river bed, close to the wheels, or the air.
import * as THREE from 'three';
import { V, box, canvasTexture, std } from './core';

// Standing at each station. x is measured from the front of the train, forwards.
export const STAND = [
  { pos: V(8, 7, 48), aim: V(-30, 6, 0) },
  { pos: V(25, 7, 40), aim: V(-26, 7, -4) },
  { pos: V(14, 13, 44), aim: V(-32, 5, -2) },
  { pos: V(18, 3.4, 30), aim: V(-24, 5.5, -2) },
  { pos: V(4, 6, 44), aim: V(-34, 5, 0) },
  { pos: V(30, 5, 32), aim: V(-24, 6, -4) },
  { pos: V(22, 8, 50), aim: V(-28, 9, -6) },
];

const lerp = (a, b, t) => a + (b - a) * t;
// Each view gives camera position, aim and field of view for u, 0..1 through the shot.
// `fixed` views stand on the ground while the train goes by.
export const VIEWS = {
  window: { fov: 56, inside: true, pose: (u) => [V(-57, 2.78, -0.38), V(-57 + lerp(1.1, 0.5, u), 2.72, -8)] },
  windowR: { fov: 56, inside: true, pose: (u) => [V(-57, 2.78, 0.38), V(-57 + lerp(1.1, 0.5, u), 2.72, 8)] },
  door: { fov: 58, inside: true, pose: (u) => [V(-93.6, 3.05, 1.98), V(-60, lerp(2.9, 2.5, u), lerp(4.6, 3, u))] },
  cab: { fov: 58, inside: true, pose: () => [V(-1.5, 3.3, 0.35), V(60, 0.4, 0.9)] },
  post: { fov: 48, fixed: true, pose: (u) => [V(26, 1.9, 13), V(lerp(-10, 6, u), 2.6, 0)] },
  river: { fov: 46, fixed: true, pose: (u) => [V(-6, lerp(-3.5, -1.5, u), 44), V(lerp(-46, -34, u), 0.5, 0)] },
  wheels: { fov: 60, pose: (u) => [V(lerp(-15, -9, u), 0.95, 3.15), V(lerp(-7, -2, u), 0.8, 0.6)] },
  aerial: { fov: 44, pose: (u) => [V(lerp(-150, -95, u), lerp(52, 38, u), lerp(74, 60, u)), V(-50, 0, -4)] },
};

// The parts of the train seen from inside it.
export function createSets(scene) {
  const wallMat = std(0xd8d2bf, { roughness: 0.6 });
  const metal = std(0xb9bdc2, { metalness: 0.85, roughness: 0.3 });
  const blue = std(0x2c4f86, { roughness: 0.7 });
  const lit = [wallMat, blue];

  // a sleeper-class window seat, looking out towards -z
  const seat = new THREE.Group();
  box(seat, 0.9, 2.6, 0.08, wallMat, -1.12, 2.7, -1.44);
  box(seat, 0.9, 2.6, 0.08, wallMat, 1.12, 2.7, -1.44);
  box(seat, 1.4, 0.9, 0.08, wallMat, 0, 1.86, -1.44);
  box(seat, 1.4, 0.8, 0.08, wallMat, 0, 3.62, -1.44);
  for (const x of [-0.68, 0.68]) box(seat, 0.05, 0.98, 0.14, metal, x, 2.76, -1.42, 0.02);
  for (const y of [2.29, 3.24]) box(seat, 1.42, 0.05, 0.14, metal, 0, y, -1.42, 0.02);
  for (let k = 1; k < 5; k++) box(seat, 1.36, 0.018, 0.018, metal, 0, 2.29 + k * 0.19, -1.47); // window bars
  box(seat, 0.72, 0.03, 0.34, wallMat, 0, 2.22, -1.22, 0.01); // folding table
  for (const x of [-1.05, 1.05]) box(seat, 0.22, 1, 1.5, blue, x, 2.25, -0.68, 0.06); // berth backs
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.026, 0.08, 16), std(0xf3efe4));
  cup.position.set(0.2, 2.275, -1.2);
  const tea = new THREE.Mesh(new THREE.CircleGeometry(0.031, 16).rotateX(-Math.PI / 2), std(0xa8652c));
  tea.position.set(0.2, 2.312, -1.2);
  seat.add(cup, tea);

  // the doorway: a jamb and the long grab rails outside it
  const door = new THREE.Group();
  for (const x of [1.05, 2.05]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.5, 12), std(0xe2b81c, { metalness: 0.4, roughness: 0.4 }));
    rail.position.set(x, 2.75, 1.63);
    door.add(rail);
    for (const y of [2.02, 3.48]) box(door, 0.03, 0.03, 0.1, metal, x, y, 1.58);
  }

  // the driver's desk, with a needle that shows the speed
  const cab = new THREE.Group();
  const desk = std(0x3d4a45, { roughness: 0.7 });
  box(cab, 0.7, 0.5, 2.8, desk, 0.78, 2.74, 0, 0.05).rotation.z = 0.12;
  for (const z of [-1.4, -0.42, 1.4]) box(cab, 0.06, 1.5, 0.06, desk, 1.08, 3.3, z);
  box(cab, 0.3, 0.32, 2.9, desk, 0.95, 4.12, 0);
  const dial = canvasTexture(256, 256, (g) => {
    g.fillStyle = '#0b0d0e'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
    g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.font = 'bold 24px Helvetica'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let v = 0; v <= 160; v += 20) {
      const a = (-220 + (v / 160) * 260) * (Math.PI / 180);
      g.lineWidth = 5; g.beginPath(); g.moveTo(128 + Math.cos(a) * 118, 128 + Math.sin(a) * 118); g.lineTo(128 + Math.cos(a) * 102, 128 + Math.sin(a) * 102); g.stroke();
      g.fillText(v, 128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80);
    }
    g.font = '18px Helvetica'; g.fillText('km/h', 128, 176);
  });
  const gauge = new THREE.Group();
  gauge.position.set(0.62, 3.06, 0.35);
  gauge.rotation.set(0, -Math.PI / 2, 0);
  gauge.rotateX(-0.5);
  gauge.scale.setScalar(0.72);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.135, 32), std(0xffffff, { map: dial, emissive: 0xffffff, emissiveMap: dial, emissiveIntensity: 0.25 }));
  const pivot = new THREE.Group();
  pivot.position.z = 0.006;
  box(pivot, 0.1, 0.008, 0.004, new THREE.MeshBasicMaterial({ color: 0xff5a2e }), 0.045, 0, 0);
  gauge.add(face, pivot);
  cab.add(gauge);
  for (const [z, c] of [[0.1, 0xe03a2a], [0.02, 0x35c26a], [-0.06, 0xf0c030]]) box(cab, 0.04, 0.03, 0.05, new THREE.MeshBasicMaterial({ color: c }), 0.56, 2.99, z, 0.01);

  const sets = { window: seat, windowR: seat, door, cab };
  scene.add(seat, door, cab);
  return {
    // Show the set for this view around the camera, at the track position x.
    show(view, x, dir, kmh) {
      for (const g of [seat, door, cab]) g.visible = sets[view] === g;
      const g = sets[view];
      if (!g) return;
      g.position.set(x, 0, 0);
      g.rotation.y = view === 'windowR' ? Math.PI : view === 'cab' && dir < 0 ? Math.PI : 0;
      if (view === 'door') g.scale.x = dir;
      pivot.rotation.z = (220 - (Math.min(160, kmh) / 160) * 260) * (Math.PI / 180);
    },
    setLight(on) {
      for (const m of lit) { m.emissive.copy(m.color); m.emissiveIntensity = 0.06 + on * 0.26; }
      desk.emissive.copy(desk.color); desk.emissiveIntensity = 0.05 + on * 0.05;
    },
  };
}
