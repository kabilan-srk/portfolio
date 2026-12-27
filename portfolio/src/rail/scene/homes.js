// Houses along the line: tiled village houses, two-storey houses with flat roofs, and flats.
import * as THREE from 'three';
import { canvasTexture, many, random, std } from './core';

const rnd = random(31);
const pane = (g, lit, x, y, w, h) => {
  if (lit) { g.fillStyle = rnd.next() < 0.6 ? '#ffc56b' : '#000'; g.fillRect(x, y, w, h); return; }
  g.fillStyle = '#8a8378'; g.fillRect(x - 3, y - 3, w + 6, h + 6);
  g.fillStyle = '#26323b'; g.fillRect(x, y, w, h);
  g.fillStyle = '#c9c4b8'; // grille and the concrete shade above
  for (let k = 1; k < 4; k++) g.fillRect(x + (w * k) / 4, y, 1.5, h);
  g.fillRect(x - 6, y - 9, w + 12, 5);
  g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x - 6, y - 4, w + 12, 5);
};
const door = (g, lit, x, y, w, h) => {
  if (lit) return;
  g.fillStyle = '#4a2f1f'; g.fillRect(x, y, w, h);
  g.fillStyle = '#6f4a30'; g.fillRect(x + 3, y + 4, w / 2 - 5, h - 8); g.fillRect(x + w / 2 + 2, y + 4, w / 2 - 5, h - 8);
};
const FRONTS = [
  [256, 128, (g, lit) => { door(g, lit, 108, 46, 36, 76); pane(g, lit, 34, 48, 40, 36); pane(g, lit, 182, 48, 40, 36); }],
  [256, 256, (g, lit) => {
    door(g, lit, 30, 168, 36, 82);
    pane(g, lit, 96, 172, 44, 40); pane(g, lit, 182, 172, 44, 40);
    for (const x of [34, 108, 182]) pane(g, lit, x, 44, 42, 42);
    if (!lit) { // the slab between floors, and a balcony rail
      g.fillStyle = '#b9b4a8'; g.fillRect(0, 126, 256, 9);
      g.fillStyle = '#5a5f64'; for (let x = 96; x < 256; x += 8) g.fillRect(x, 102, 2, 24);
      g.fillRect(96, 100, 160, 3);
    }
  }],
  [256, 512, (g, lit) => {
    for (let f = 0; f < 5; f++) {
      for (let c = 0; c < 4; c++) pane(g, lit, 18 + c * 60, 34 + f * 98, 34, 40);
      if (!lit) {
        g.fillStyle = '#aaa59a'; g.fillRect(0, 92 + f * 98, 256, 7);
        g.fillStyle = '#e3e3de'; g.fillRect(58 + (f % 3) * 60, 78 + f * 98, 16, 11); // air conditioner
      }
    }
  }],
];

function front([w, h, draw], lit) {
  return canvasTexture(w, h, (g) => {
    g.fillStyle = lit ? '#000' : '#f4f1ea'; g.fillRect(0, 0, w, h);
    if (!lit) {
      for (let i = 0; i < 90; i++) { // rain stains running down from the roof
        g.fillStyle = `rgba(70,60,45,${rnd.range(0.02, 0.08)})`;
        g.fillRect(rnd.range(0, w), 0, rnd.range(2, 7), rnd.range(10, h * 0.7));
      }
      g.fillStyle = 'rgba(110,70,45,.35)'; g.fillRect(0, h - 12, w, 12); // splashed soil
    }
    draw(g, lit);
  });
}

const PAINT = [0xd98f6a, 0x8fb0c4, 0xe0cb9a, 0xc78a72, 0xd9ddd8, 0xa9c2a2, 0xd9a5b0, 0xe6d27a];

export function createHomes() {
  const walls = FRONTS.map((f) => new THREE.MeshStandardMaterial({ map: front(f, false), emissive: 0xffffff, emissiveMap: front(f, true), emissiveIntensity: 0, roughness: 0.9 }));
  const slab = std(0xffffff, { roughness: 1 });
  const cube = new THREE.BoxGeometry(1, 1, 1);
  const tiles = std(0xffffff, { roughness: 0.9, map: canvasTexture(64, 64, (g) => {
    g.fillStyle = '#9c4a30'; g.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 64; y += 8) { g.fillStyle = '#6f3020'; g.fillRect(0, y, 64, 2); g.fillStyle = '#b4603f'; g.fillRect(0, y + 3, 64, 2); }
  }) });
  tiles.map.wrapS = tiles.map.wrapT = THREE.RepeatWrapping;
  tiles.map.repeat.set(3, 3);
  const gable = new THREE.Shape([[-0.5, 0], [0.5, 0], [0, 1]].map(([x, y]) => new THREE.Vector2(x, y)));
  const roof = new THREE.ExtrudeGeometry(gable, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5).rotateY(Math.PI / 2);
  const tank = new THREE.CylinderGeometry(0.6, 0.65, 1.3, 14);
  const black = std(0x1d1f22, { roughness: 0.6 });

  return {
    // `homes` is a list of [x, z, width, height, depth], standing on the ground at y = -1.2
    build(g, homes, shadows) {
      const sorted = [[], [], []];
      homes.forEach((h) => sorted[h[3] < 4.4 ? 0 : h[3] < 9.5 ? 1 : 2].push(h));
      const c = new THREE.Color();
      sorted.forEach((list, k) => {
        if (!list.length) return;
        const wall = walls[k];
        const m = many(g, cube, [wall, wall, slab, slab, wall, wall], list.length, (o, i) => { const [x, z, w, h, d] = list[i]; o.position.set(x, h / 2 - 1.2, z); o.scale.set(w, h, d); });
        m.castShadow = shadows;
        list.forEach((h, i) => m.setColorAt(i, c.set(PAINT[(i * 5 + k) % PAINT.length])));
        if (k === 0) {
          many(g, roof, tiles, list.length, (o, i) => { const [x, z, w, h, d] = list[i]; o.position.set(x, h - 1.25, z); o.scale.set(w + 1, d * 0.32, d + 1.4); }).castShadow = shadows;
          return;
        }
        const rim = many(g, cube, slab, list.length, (o, i) => { const [x, z, w, h, d] = list[i]; o.position.set(x, h - 0.95, z); o.scale.set(w + 0.4, 0.5, d + 0.4); });
        list.forEach((h, i) => rim.setColorAt(i, c.set(PAINT[(i * 5 + k) % PAINT.length]).multiplyScalar(0.8)));
        many(g, tank, black, list.length, (o, i) => { const [x, z, w, h] = list[i]; o.position.set(x + w * 0.28, h, z); }); // water tanks
      });
    },
    setLight(on) { walls.forEach((m) => { m.emissiveIntensity = on * 1.1; }); },
  };
}
