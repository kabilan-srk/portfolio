// Track, ground, rivers and the country between stations, following the real line (see route.js).
import * as THREE from 'three';
import { Water } from 'three/examples/jsm/objects/Water.js';
import { box, breathe, canvasTexture, many, panel, random, std, words } from './core';
import { crownShape, frondShape, frondTexture, leafTexture, leafy } from './plants';
import { createHomes } from './homes';
import { STOPS } from '../journey';
import { LEG, RIVERS } from '../route';
import { parkedLoco } from './fleet';
import { LINE2 } from './life';

const START = -700;
const END = STOPS[STOPS.length - 1].x + 40; // the line ends at Chennai Central
const CHUNK = 500;

// Weathered hill: a cone whose ridges and gullies repeat around the axis, so the seam closes.
function hillShape(k) {
  const geo = new THREE.ConeGeometry(1, 1, 72, 26);
  const a = geo.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i), z = a.getZ(i), h = a.getY(i) + 0.5;
    const ang = Math.atan2(z, x), r = Math.hypot(x, z);
    const ridge = Math.sin(ang * 3 + k) * 0.16 + Math.sin(ang * 7 + k * 2 + h * 5) * 0.09 + Math.sin(ang * 17 + h * 11 + k) * 0.035;
    const wide = r * (1 + ridge * Math.sqrt(1 - h)) * (1 + 0.35 * Math.sin(h * 3.1));
    a.setXYZ(i, Math.cos(ang) * wide, h * (0.86 + 0.1 * Math.sin(ang * 2 + k) * (1 - h)) - 0.5 + ridge * 0.16 * (1 - h) - 0.1 * h ** 6, Math.sin(ang) * wide);
  }
  geo.computeVertexNormals();
  return geo;
}

// A clump of grass: a few leaning blades.
function tuftShape() {
  const v = [];
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4, x = Math.cos(a) * 0.16, z = Math.sin(a) * 0.16, w = 0.035;
    v.push(x - w * Math.sin(a), 0, z + w * Math.cos(a), x + w * Math.sin(a), 0, z - w * Math.cos(a), x * 2.6, 0.38 + (i % 3) * 0.14, z * 2.6);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  // light the blades like the ground they stand on
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(v.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  return geo;
}

// Small waves, as a normal map that repeats without a seam.
function rippleMap(size = 256) {
  const rnd = random(77), data = new Uint8Array(size * size * 4);
  const waves = Array.from({ length: 26 }, () => ({ x: Math.round(rnd.range(-11, 11)), y: Math.round(rnd.range(-11, 11)), a: rnd.range(0.3, 1), p: rnd.range(0, 6.28) }));
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      let dx = 0, dy = 0;
      for (const w of waves) {
        const s = Math.cos(((i * w.x + j * w.y) / size) * Math.PI * 2 + w.p) * w.a * 0.05;
        dx += s * w.x; dy += s * w.y;
      }
      const l = Math.hypot(dx, dy, 3), k = (j * size + i) * 4;
      data[k] = 128 + (dx / l) * 127; data[k + 1] = 128 + (dy / l) * 127; data[k + 2] = 128 + (3 / l) * 127; data[k + 3] = 255;
    }
  }
  const map = new THREE.DataTexture(data, size, size);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter; map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = map.needsUpdate = true;
  return map;
}

export async function createWorld(scene, { lite = false } = {}) {
  const rnd = random(5);
  const R = rnd.range;
  // patchy grass and red soil, repeated across the ground
  const earth = canvasTexture(1024, 1024, (g) => {
    g.fillStyle = '#5c6f3b'; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 60; i++) { // worn, dusty patches
      const x = R(0, 1024), y = R(0, 1024), r = R(40, 150);
      const soft = g.createRadialGradient(x, y, 0, x, y, r);
      soft.addColorStop(0, i % 3 ? 'rgba(70,92,44,.35)' : 'rgba(140,104,66,.4)'); soft.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = soft; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const tones = ['#33491f', '#7b9150', '#8d8350', '#8a6a42', '#48622d', '#a39a6a'];
    for (let i = 0; i < 26000; i++) { // blades, pebbles and litter
      g.fillStyle = tones[i % tones.length]; g.globalAlpha = R(0.2, 0.65);
      g.fillRect(R(0, 1024), R(0, 1024), R(1, 3), R(1, 6));
    }
  });
  const stones = canvasTexture(256, 256, (g) => {
    g.fillStyle = '#5b544c'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
      const v = Math.round(R(70, 165));
      g.fillStyle = `rgb(${v},${v - 6},${v - 14})`;
      g.beginPath(); g.ellipse(R(0, 256), R(0, 256), R(2, 5), R(2, 4), R(0, 3), 0, 7); g.fill();
    }
  });
  stones.wrapS = stones.wrapT = THREE.RepeatWrapping;
  const ballast = (length) => {
    const map = stones.clone();
    map.repeat.set(length / 3, 2);
    return std(0xffffff, { map, roughness: 1 });
  };
  earth.wrapS = earth.wrapT = THREE.RepeatWrapping;
  const soil = (length) => {
    const map = earth.clone();
    map.repeat.set(length / 45, 1000 / 45);
    return std(0xffffff, { map, roughness: 1 });
  };
  const rows = std(0xffffff, { roughness: 1, map: canvasTexture(256, 64, (g) => { // furrows
    for (let x = 0; x < 256; x++) { const v = Math.round(150 + Math.cos((x / 256) * Math.PI * 16) * 62); g.fillStyle = `rgb(${v},${v - 4},${v - 14})`; g.fillRect(x, 0, 1, 64); }
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(40,30,15,${R(0.05, 0.25)})`; g.fillRect(R(0, 256), R(0, 64), R(1, 4), R(1, 3)); }
  }) });
  rows.map.wrapS = rows.map.wrapT = THREE.RepeatWrapping;
  rows.map.repeat.set(3, 3);
  const blade = std(0xffffff, { side: THREE.DoubleSide, roughness: 1 });
  const bankSoil = soil(45);
  bankSoil.map.repeat.set(1 / 45, 1 / 45);
  bankSoil.color.set(0xc9b090);
  const steel = std(0xaab0b8, { metalness: 0.9, roughness: 0.3 });
  const pole = std(0x6d737b, { metalness: 0.6 });
  const winMat = new THREE.MeshBasicMaterial({ color: 0xffc56b });
  const chunks = [];

  const atStation = (x) => STOPS.some((s) => x > s.x - 240 && x < s.x + 215);
  const overWater = (x) => RIVERS.some((q) => x > q.a - 12 && x < q.b + 12);
  // which leg x is on, and how far along it
  const onLeg = (x, leg, from = 0, to = LEG) => x > leg * LEG + from && x < leg * LEG + to;
  const byShed = (x, z) => onLeg(x, 0, 960, 1200) && z < 0 && z > -52;
  const near = (x, code, d = 420) => Math.abs(x - STOPS.find((s) => s.code === code).x) < d;

  const banks = [START, ...RIVERS.flatMap((q) => [q.a, q.b]), END + 600];
  for (let i = 0; i < banks.length; i += 2) {
    const a = banks[i], b = banks[i + 1], length = Math.min(b, END) - a;
    box(scene, b - a, 8, 1000, soil(b - a), (a + b) / 2, -5.2, 0);
    box(scene, length, 0.5, 12, ballast(length), a + length / 2, -1, LINE2 / 2);
  }
  for (const line of [0, LINE2]) { // up and down lines
    for (const z of [-0.84, 0.84]) box(scene, END - START, 0.16, 0.09, steel, (START + END) / 2, -0.45, line + z);
    many(scene, new THREE.BoxGeometry(0.28, 0.14, 2.7), std(line ? 0x8b857b : 0x7d766b), Math.floor((END - START) / 0.9), (o, i) => o.position.set(START + i * 0.9, -0.62, line));
    for (const y of [6.45, 7.3]) box(scene, END - START, 0.035, 0.035, pole, (START + END) / 2, y, line);
  }

  const trunk = new THREE.CylinderGeometry(0.16, 0.3, 7, 8);
  const frond = frondShape(), fronds = leafy(frondTexture());
  const crowns = [crownShape(lite ? 14 : 22, 3), crownShape(lite ? 14 : 22, 8)], leaves = leafy(leafTexture());
  const bark = std(0x5c4735, { roughness: 1 }), bole = new THREE.CylinderGeometry(0.13, 0.24, 3.6, 7);
  const homesKit = createHomes();
  const tuft = tuftShape();
  const rock = new THREE.IcosahedronGeometry(1, 1);
  const hills = [hillShape(1), hillShape(4.2)];

  for (let x0 = START; x0 < END + 200; x0 += CHUNK) {
    const g = new THREE.Group();
    g.userData.x = x0 + CHUNK / 2;
    scene.add(g);
    chunks.push(g);
    const rx = () => x0 + R(0, CHUNK);

    many(g, new THREE.BoxGeometry(0.3, 9, 0.3), pole, CHUNK / 50, (o, i) => o.position.set(x0 + i * 50, 3.5, -4.1));
    many(g, new THREE.BoxGeometry(0.14, 0.14, 4.4), pole, CHUNK / 50, (o, i) => o.position.set(x0 + i * 50, 7.3, -2));

    const spots = [];
    const middle = x0 + CHUNK / 2;
    const ghat = onLeg(middle, 2), farms = onLeg(middle, 0) || onLeg(middle, 3), city = onLeg(middle, 5, 500);
    const wanted = city ? 120 : farms ? 190 : ghat ? 330 : 240;
    for (let tries = 0; spots.length < wanted && tries < 3000; tries++) {
      const x = rx();
      const z = (rnd.next() < 0.6 ? -1 : 1) * R(ghat ? 15 : 14, 200);
      // clear of water, station buildings and the camera side close to the line
      if (overWater(x) || (atStation(x) && z > -48 && z < 90) || byShed(x, z) || (z > 0 && z < (ghat ? 24 : 45))) continue;
      spots.push([x, z, R(0.7, 1.5)]);
    }
    // coconut palms fill the Palar valley; the hills are scrub and forest
    const share = Math.floor(spots.length * (ghat ? 0.12 : onLeg(middle, 3) ? 0.7 : 0.42));
    const palms = spots.slice(0, share);
    const trees = spots.slice(share);
    many(g, trunk, bark, palms.length, (o, i) => {
      const [x, z, s] = palms[i];
      o.position.set(x, 3.5 * s - 1.2, z); o.scale.setScalar(s);
    });
    const c = new THREE.Color();
    const tops = many(g, frond, fronds, palms.length * 11, (o, i) => {
      const [x, z, s] = palms[Math.floor(i / 11)];
      o.position.set(x, 7 * s - 1.25, z);
      o.rotation.set(0, (i % 11) * 0.571 + x, 0.55 + (i % 3) * 0.32 + rnd.next() * 0.2, 'YXZ');
      o.scale.setScalar(s);
    });
    tops.castShadow = !lite;
    for (let i = 0; i < tops.count; i++) tops.setColorAt(i, c.setHSL(0.2, 0.25, 0.62 + ((i * 7) % 11) * 0.025));
    // a third are bushes, the rest stand on a trunk
    many(g, bole, bark, trees.length, (o, i) => {
      const [x, z, s] = trees[i];
      o.position.set(x, 1.8 * s - 1.3, z); o.rotation.z = Math.sin(x) * 0.08; o.scale.setScalar(i % 3 ? s : 0);
    }).castShadow = !lite;
    crowns.forEach((shape, half) => {
      const list = trees.filter((_, i) => i % 2 === half);
      const m = many(g, shape, leaves, list.length, (o, i) => {
        const [x, z, s] = list[i], bush = (i * 2 + half) % 3 === 0;
        o.position.set(x, bush ? 0.5 * s - 0.9 : 4.6 * s - 1.2, z);
        o.scale.set(s * (bush ? 0.75 : 1.05), s * (bush ? 0.6 : 0.95), s * (bush ? 0.75 : 1.05)); o.rotation.y = R(0, 6);
      });
      m.castShadow = !lite;
      for (let i = 0; i < list.length; i++) m.setColorAt(i, c.setHSL(R(0.17, 0.3), R(0.15, 0.4), R(0.55, 0.85)));
    });

    // Hills. Tall around Salem and Jolarpettai, and on the right as well where the line climbs
    // below Yercaud and runs down the Palar valley. Low and rocky after Katpadi; none near Chennai.
    const tall = ghat || near(middle, 'SA', 700) || near(middle, 'JTJ', 700);
    const rocky = onLeg(middle, 4) || near(middle, 'KPD', 500);
    const height = onLeg(middle, 5) ? 0.12 : onLeg(middle, 0) ? 0.45 : tall ? 1.8 : 1;
    for (const hill of hills) {
      many(g, hill, std(rocky ? 0x7a6552 : 0x35523a, { roughness: 1 }), 6, (o, i) => {
        const h = R(30, 66) * height;
        const right = (ghat || onLeg(middle, 3)) && i % 2;
        o.position.set(rx(), h / 2 - 8, right ? R(330, 480) : -R(330, 520)); o.scale.set(h * R(1.4, 2.6), h, h * 1.2); o.rotation.y = R(-0.4, 0.4);
      });
    }
    if (onLeg(middle, 1, 900, 1400)) { // Kanjamalai, close on the left before Salem
      many(g, hills[0], std(0x3b5a3c, { roughness: 1 }), 1, (o) => { o.position.set(LEG + 1130, 48, -330); o.scale.set(330, 120, 200); });
    }
    if (ghat) { // shallow rock cuttings through the climb
      many(g, rock, std(0x7d6a58, { flatShading: true, roughness: 1 }), 300, (o, i) => {
        const x = rx();
        o.position.set(x, -0.9, i % 2 ? -R(6.6, 10) : R(11, 15));
        if (atStation(x)) o.scale.setScalar(0); else o.scale.set(R(0.8, 2.6), R(0.6, 2.8), R(0.8, 1.8));
        o.rotation.set(R(0, 6), R(0, 6), 0);
      }).castShadow = true;
    }
    if (farms) { // ploughed land, paddy and groundnut in strips
      const beds = [];
      const plots = many(g, new THREE.BoxGeometry(1, 0.06, 1), rows, 60, (o, i) => {
        const x = rx(), z = i % 3 ? -R(18, 190) : R(60, 190), w = R(18, 46), d = R(12, 30);
        const free = !(atStation(x) || overWater(x + 25) || overWater(x - 25) || byShed(x, z));
        o.position.set(x, -1.17 + i * 0.0006, z);
        o.scale.set(free ? w : 0, free ? 1 : 0, free ? d : 0);
        if (free && i % 5 !== 1 && i % 5 !== 3) beds.push([x, z, w, d]);
      });
      for (let i = 0; i < 60; i++) plots.setColorAt(i, c.set([0x9fb56a, 0xb39272, 0xbcc07a, 0xa5846a, 0x86a868][i % 5]));
      // the crop itself, planted in rows, on the plots closest to the line
      beds.sort((a, b) => Math.abs(a[1]) - Math.abs(b[1]));
      const crop = [];
      for (const [x, z, w, d] of beds) {
        for (let u = -w / 2 + 0.7; u < w / 2; u += 1.35) for (let v = -d / 2 + 0.4; v < d / 2; v += 0.8) if (crop.length < (lite ? 900 : 5200)) crop.push([x + u, z + v]);
      }
      const plants = many(g, tuft, blade, crop.length, (o, i) => { o.position.set(crop[i][0], -1.16, crop[i][1]); o.rotation.y = R(0, 6); o.scale.set(1.5, R(0.9, 1.3), 1.5); });
      for (let i = 0; i < crop.length; i++) plants.setColorAt(i, c.setHSL(0.24, 0.5, R(0.16, 0.26)));
    }

    const blades = many(g, tuft, blade, lite ? 1200 : 6500, (o) => {
      const x = rx();
      let z = R(9.5, 58);
      if (atStation(x) && z < 16) z += 8;
      if (overWater(x)) o.scale.setScalar(0); else o.scale.setScalar(R(0.4, 1.15));
      o.position.set(x, -1.22, z); o.rotation.y = R(0, 6);
    });
    const tint = new THREE.Color();
    for (let i = 0; i < blades.count; i++) blades.setColorAt(i, tint.setHSL(R(0.17, 0.27), R(0.3, 0.5), R(0.09, 0.2)));
    if (rocky) {
      many(g, rock, std(0x8a7260, { flatShading: true, roughness: 1 }), 160, (o) => {
        const z = -R(22, 160), x = rx();
        o.position.set(x, -0.5, atStation(x) ? z - 40 : z); o.scale.set(R(1, 6), R(1, 5), R(1, 5)); o.rotation.set(R(0, 6), R(0, 6), 0);
        if (overWater(x)) o.scale.setScalar(0); // no ground here to stand on
      });
    }

    // houses, thickest close to towns and Chennai
    const homes = [];
    const town = city || near(middle, 'MAS', 700) ? 170 : ghat ? 14 : 45;
    for (let i = 0; i < town; i++) {
      const x = rx(), z = (city && i % 3 === 0 ? 1 : -1) * R(city ? 26 : 48, 180), w = R(6, 12), h = R(3, city ? 22 : 8), d = R(6, 10);
      if (overWater(x) || byShed(x, z) || (atStation(x) && z > -48 && z < 90)) continue;
      homes.push([x, z, h > 9.5 ? w * 1.2 : w, h, d]);
    }
    homesKit.build(g, homes, !lite);
    await breathe();
  }

  // long sheds: the loco shed outside Erode, and the coach works at Perambur
  function shed(x, z, length, color, sign) {
    const g = chunks.find((c) => Math.abs(c.userData.x - x) <= CHUNK / 2);
    box(g, length, 7, 16, std(0xcabfa6, { roughness: 0.9 }), x, 2.3, z);
    for (const s of [-1, 1]) box(g, length + 2, 0.25, 9.4, std(color, { metalness: 0.4, roughness: 0.5 }), x, 7.2, z + s * 4.3).rotation.x = s * 0.34;
    many(g, new THREE.BoxGeometry(4.6, 5, 0.2), std(0x20262c), Math.floor(length / 9), (o, i) => o.position.set(x - length / 2 + 6 + i * 9, 1.3, z + 8.05));
    panel(g, 26, 2, words('#f4c20d', '#111', sign, 26, 2), x, 5.2, z + 8.2, 0.3);
    return g;
  }
  const yard = shed(1085, -36, 110, 0x5b6e7c, 'ERODE ELECTRIC LOCO SHED');
  for (const z of [-13, -19]) for (const d of [-0.84, 0.84]) box(yard, 170, 0.16, 0.09, steel, 1085, -0.85, z + d);
  for (let i = 0; i < 9; i++) parkedLoco(yard, 1004 + (i % 5) * 34 + (i > 4 ? 12 : 0), i > 4 ? -19 : -13, i);
  shed(5 * LEG + 1010, -34, 130, 0x7a4a3c, 'PERAMBUR CARRIAGE WORKS');

  // Rivers and their bridges.
  const girder = std(0x7a4636, { metalness: 0.5, roughness: 0.55 });
  const brick = std(0x9a5a44, { roughness: 0.95 });
  const bulb = new THREE.SphereGeometry(0.22, 10, 8);
  const ripples = rippleMap();
  const waves = [];
  for (const q of RIVERS) {
    const wide = q.b - q.a, mid = (q.a + q.b) / 2, dry = q.bed === 'sand';
    // the Palar and the Ponnai are mostly sand, with a narrow stream
    if (dry) box(scene, wide, 0.6, 1000, std(0xc2a677, { roughness: 1 }), mid, -8.4, 0);
    const width = dry ? wide * 0.28 : wide;
    // the river mirrors the bridge, the train and the sky
    const water = new Water(new THREE.PlaneGeometry(width, 1000), {
      textureWidth: lite ? 256 : 768, textureHeight: lite ? 256 : 512, waterNormals: ripples, waterColor: 0x1d4a4c, distortionScale: 0.9, fog: true,
    });
    water.material.uniforms.size.value = 11;
    water.rotation.x = -Math.PI / 2;
    water.position.set(dry ? mid + wide * 0.12 : mid, -7.95, 0);
    scene.add(water);
    waves.push(water);
    // earth banks sloping down to the bed, with stones set in them
    for (const s of [1, -1]) {
      const edge = s > 0 ? q.a : q.b;
      const slope = new THREE.Shape([[0, -1.2], [9, -8.6], [0, -8.6]].map(([x, y]) => new THREE.Vector2(edge + s * x, y)));
      const bank = new THREE.Mesh(new THREE.ExtrudeGeometry(slope, { depth: 1000, bevelEnabled: false }).translate(0, 0, -500), bankSoil);
      bank.receiveShadow = true;
      scene.add(bank);
    }
    many(scene, rock, std(0x5a574f, { flatShading: true, roughness: 1 }), 260, (o, i) => {
      const t = R(0.05, 1), size = R(0.4, 1.3);
      o.position.set(i % 2 ? q.a + t * 9 : q.b - t * 9, -1.2 - t * 7.4, R(-170, 170)); o.scale.set(size, size * 0.7, size); o.rotation.set(R(0, 6), R(0, 6), 0);
    });
    if (dry) many(scene, crowns[0], leaves, 50, (o) => { o.position.set(R(q.a + 11, q.b - 11), -7.9, R(-160, -14)); o.scale.setScalar(R(0.2, 0.55)); });

    if (q.bridge === 'arch') { // brick arches, as the Ponnai bridge has stood since 1865
      const span = 10, s = new THREE.Shape();
      s.moveTo(q.a, -0.85); s.lineTo(q.a, -8.4);
      for (let x = q.a; x < q.b - 1; x += span) { // pier, then an arch
        s.lineTo(x + 1, -8.4); s.lineTo(x + 1, -5.6);
        s.absarc(x + span / 2 + 0.5, -5.6, span / 2 - 0.5, Math.PI, 0, true);
        s.lineTo(x + span, -8.4);
      }
      s.lineTo(q.b, -8.4); s.lineTo(q.b, -0.85);
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: LINE2 + 5.6, bevelEnabled: false, curveSegments: 12 }).translate(0, 0, -2.8), brick);
      m.castShadow = m.receiveShadow = true;
      scene.add(m);
      for (const z of [-3, LINE2 + 3]) box(scene, wide, 1, 0.5, std(0xb0755a, { roughness: 1 }), mid, -0.35, z);
      many(scene, new THREE.BoxGeometry(2.1, 7.4, LINE2 + 6.8), std(0x8d5340, { roughness: 1 }), Math.floor(wide / (span * 4)) + 1, (o, i) => o.position.set(q.a + i * span * 4, -4.7, LINE2 / 2));
    } else {
      for (const z of [-2.4, 2.4, LINE2 + 2.4]) box(scene, wide, 2.2, 0.4, girder, mid, -1.9, z);
      many(scene, new THREE.BoxGeometry(0.12, 2.1, 0.16), girder, Math.floor(wide / 2.5), (o, i) => o.position.set(q.a + i * 2.5, -1.9, LINE2 + 2.66)); // stiffeners
      for (let x = q.a + 20; x < q.b; x += 28) {
        box(scene, 4, 8, LINE2 + 5.6, std(0x8d877b, { roughness: 1 }), x, -6.8, LINE2 / 2, 0.6);
        box(scene, 5, 0.6, LINE2 + 6.4, std(0xa49d8f), x, -3, LINE2 / 2);
        many(scene, bulb, winMat, 2, (o, i) => o.position.set(x, 0.75, i ? LINE2 + 2.6 : -2.6));
      }
      for (const z of [-2.6, LINE2 + 2.6]) {
        box(scene, wide, 0.12, 0.12, pole, mid, 0.5, z);
        many(scene, new THREE.BoxGeometry(0.1, 1.4, 0.1), pole, Math.floor(wide / 2), (o, i) => o.position.set(q.a + i * 2, -0.2, z));
      }
    }
    box(scene, wide, 0.3, LINE2 + 4.8, std(0x3a3330), mid, -0.95, LINE2 / 2);
  }

  function ripple(t, x) {
    for (const water of waves) {
      water.visible = Math.abs(water.position.x - x) < 620; // drawing the reflection costs a second look at the scene
      if (t !== null) water.material.uniforms.time.value = t * 0.35;
    }
  }

  const windowOff = new THREE.Color(0x33414d), windowOn = new THREE.Color(0xffc56b);
  // `on` is 0 by day and 1 at night; `sun` and `color` are the direction and colour of the light
  function setLight(on, sun, color) {
    winMat.color.lerpColors(windowOff, windowOn, on);
    homesKit.setLight(on);
    for (const { material: { uniforms: u } } of waves) {
      u.sunDirection.value.copy(sun).normalize();
      u.sunColor.value.copy(color).multiplyScalar(1 - on * 0.75);
      u.waterColor.value.set(0x1d4a4c).multiplyScalar(1 - on * 0.85);
    }
  }

  return { chunks, ripple, setLight };
}
