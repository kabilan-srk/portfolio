// The trains met on the other line. Colours follow photographs on Wikipedia of WAG-12B 60222,
// the Chennai suburban EMU, the blue and white Vande Bharat and Arakkonam's WAP-4 22829.
import * as THREE from 'three';
import { box, canvasTexture, many, std } from './core';
import { shell } from './train';
import { LINE2 } from './life';

const PX = 44; // texture pixels per metre
const steel = std(0x6d6a66, { metalness: 0.8, roughness: 0.4 });
const dark = std(0x17191d, { metalness: 0.5 });
const grey = std(0x8e949b, { metalness: 0.6, roughness: 0.45 });
const lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 5.4, 4.2) });
const tail = new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 0.2, 0.15) });
const wheel = new THREE.CylinderGeometry(0.5, 0.5, 2, 20).rotateX(Math.PI / 2);
const glowing = []; // painted sides whose windows light up at night

// Painted sides for a vehicle: draw(g, lit) works in metres, y down from the roof edge.
function sides(parent, x, length, height, y, draw, cache) {
  const paint = (lit) => canvasTexture(Math.round(length * PX), Math.round(height * PX), (g) => {
    g.scale(PX, PX);
    if (lit) { g.fillStyle = '#000'; g.fillRect(0, 0, length, height); }
    draw(g, lit);
  });
  let mat = cache?.mat;
  if (!mat) {
    mat = std(0xffffff, { map: paint(false), emissive: 0xffffff, emissiveMap: paint(true), emissiveIntensity: 0, metalness: 0.25, roughness: 0.45 });
    glowing.push(mat);
    if (cache) cache.mat = mat;
  }
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(length, height), mat);
    m.position.set(x, y, s * 1.55);
    if (s < 0) m.rotation.y = Math.PI;
    parent.add(m);
  }
}

const windows = (g, lit, from, to, step, w, y, h, glass = '#16202a') => {
  for (let x = from; x + w <= to; x += step) {
    g.fillStyle = lit ? '#ffd493' : glass;
    g.beginPath(); g.roundRect(x, y, w, h, 0.08); g.fill();
  }
};
const text = (g, words, x, y, size, color) => {
  g.fillStyle = color; g.font = `bold ${size}px Helvetica, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(words, x, y);
};

function bogies(g, at, axles = 2) {
  many(g, new THREE.BoxGeometry(axles * 1.5, 0.45, 2.3), dark, at.length, (o, i) => o.position.set(at[i], 0.55, 0));
  many(g, wheel, steel, at.length * axles, (o, i) => o.position.set(at[Math.floor(i / axles)] + ((i % axles) - (axles - 1) / 2) * 1.7, 0.13, 0));
}

function pantograph(g, x) {
  box(g, 0.1, 1.5, 0.1, dark, x + 0.55, 5, 0).rotation.z = 0.8;
  box(g, 0.08, 1.5, 0.08, dark, x + 0.55, 5.95, 0).rotation.z = -0.8;
  box(g, 0.14, 0.08, 2.1, dark, x, 6.46, 0);
}

// A box locomotive with raked cabs; its front face is at x.
function loco(g, x, length, { color, band, face, name, number, ink = '#fff', rear = true }) {
  const s = new THREE.Shape();
  s.moveTo(0.25, 1.05); s.lineTo(0, 2.3); s.lineTo(0.55, 3.95); s.quadraticCurveTo(0.8, 4.25, 1.3, 4.25);
  if (rear) { s.lineTo(length - 1.3, 4.25); s.quadraticCurveTo(length - 0.8, 4.25, length - 0.55, 3.95); s.lineTo(length, 2.3); s.lineTo(length - 0.25, 1.05); } else { s.lineTo(length, 4.25); s.lineTo(length, 1.05); }
  const geo = new THREE.ExtrudeGeometry(s, { depth: 2.92, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 2 }).translate(x, 0, -1.46);
  const body = new THREE.Mesh(geo, std(color, { metalness: 0.3, roughness: 0.42 }));
  body.castShadow = true;
  g.add(body);
  const hex = `#${new THREE.Color(color).getHexString()}`;
  sides(g, x + length / 2, length - 2, 2.9, 2.62, (c, lit) => {
    if (lit) return;
    c.fillStyle = hex; c.fillRect(0, 0, length, 2.9);
    if (band) { c.fillStyle = band; c.fillRect(0, 1.75, length, 0.36); }
    for (let i = 0; i < 5; i++) {
      const vx = 2.2 + i * ((length - 6) / 5);
      c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(vx, 0.35, 1.7, 0.85);
      c.fillStyle = 'rgba(255,255,255,.16)'; for (let y = 0.42; y < 1.15; y += 0.13) c.fillRect(vx + 0.06, y, 1.58, 0.05);
    }
    c.fillStyle = '#10161c'; c.fillRect(0.35, 0.35, 0.7, 0.8);
    text(c, `${name}  ${number}`, length / 2 - 1, 1.5, 0.36, ink);
  });
  const front = canvasTexture(256, 256, (c) => {
    c.fillStyle = face; c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#0b1117'; c.fillRect(14, 22, 108, 92); c.fillRect(134, 22, 108, 92);
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2; for (let y = 34; y < 112; y += 12) { c.beginPath(); c.moveTo(14, y); c.lineTo(242, y); c.stroke(); }
    if (band) { c.fillStyle = band; c.fillRect(0, 146, 256, 36); }
    text(c, name, 62, 212, 26, ink); text(c, number, 196, 212, 26, ink);
  });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.86, 1.75), std(0xffffff, { map: front, roughness: 0.35 }));
  glass.rotation.set(0, -Math.PI / 2, 0); glass.rotateX(-0.32); glass.position.set(x + 0.2, 3.12, 0);
  g.add(glass);
  for (const z of [-0.85, 0.85]) box(g, 0.14, 0.24, 0.3, lamp, x + 0.02, 1.95, z, 0.04);
  box(g, 0.14, 0.3, 0.34, lamp, x + 0.52, 4.1, 0, 0.05);
  for (const z of [-0.95, 0.95]) box(g, 0.6, 0.4, 0.4, dark, x - 0.15, 1.05, z, 0.08);
  box(g, length - 4, 0.22, 2.1, grey, x + length / 2, 4.38, 0, 0.06);
  box(g, length * 0.35, 0.65, 2.2, dark, x + length / 2, 0.75, 0, 0.1);
}

const coal = std(0x1d1c1c, { flatShading: true, roughness: 1 });
function openWagons(g, x, n) { // BOXN, loaded with coal
  const at = (i) => x + 5.2 + i * 10.7;
  many(g, new THREE.BoxGeometry(9.8, 2.5, 2.9), std(0x6e3a28, { roughness: 0.85 }), n, (o, i) => o.position.set(at(i), 2.2, 0)).castShadow = true;
  many(g, new THREE.BoxGeometry(0.14, 2.5, 3.06), std(0x57301f), n * 8, (o, i) => o.position.set(at(i >> 3) - 4.6 + (i % 8) * 1.31, 2.2, 0));
  many(g, new THREE.DodecahedronGeometry(1.5), coal, n * 5, (o, i) => { o.position.set(at(Math.floor(i / 5)) - 3.8 + (i % 5) * 1.9, 3.2, 0); o.scale.set(1, 0.4, 0.85); o.rotation.y = i; });
  bogies(g, Array.from({ length: n * 2 }, (_, i) => at(i >> 1) + (i % 2 ? 3.2 : -3.2)));
  return x + n * 10.7;
}
function containers(g, x, n) {
  const at = (i) => x + 7 + i * 14;
  many(g, new THREE.BoxGeometry(13.4, 0.35, 2.7), dark, n, (o, i) => o.position.set(at(i), 1, 0));
  const boxes = many(g, new THREE.BoxGeometry(6.1, 2.6, 2.44), std(0xffffff, { roughness: 0.6 }), n * 2, (o, i) => o.position.set(at(i >> 1) + (i % 2 ? 3.2 : -3.2), 2.5, 0));
  const colors = [0xa8322a, 0x23558c, 0xd9d6cc, 0x2f7050, 0xd07a26, 0x4a5560], c = new THREE.Color();
  for (let i = 0; i < n * 2; i++) boxes.setColorAt(i, c.set(colors[(i * 5 + (i >> 2)) % 6]));
  many(g, new THREE.BoxGeometry(0.08, 2.5, 2.52), std(0x3a3f45), n * 2 * 6, (o, i) => o.position.set(at(Math.floor(i / 12)) + (Math.floor(i / 6) % 2 ? 3.2 : -3.2) - 2.5 + (i % 6), 2.5, 0));
  bogies(g, Array.from({ length: n * 2 }, (_, i) => at(i >> 1) + (i % 2 ? 4.7 : -4.7)));
  return x + n * 14;
}

// Passenger vehicles share one body; `draw` paints them.
function coaches(g, x, n, length, roof, draw, { first = 0, top = 4.25 } = {}) {
  const mid = {}, body = std(roof, { metalness: 0.35, roughness: 0.5 });
  for (let i = 0; i < n; i++) {
    const cx = x + length / 2 + i * (length + 0.7);
    const m = shell(length, 3.06, 3.62, top, body);
    m.position.x = cx;
    g.add(m);
    sides(g, cx, length - 0.04, 2.62, 2.3, draw, i < first ? undefined : mid);
    box(g, length * 0.4, 0.55, 2.2, dark, cx, 0.7, 0, 0.1);
    if (i) box(g, 0.8, 2.3, 1.9, dark, cx - length / 2 - 0.35, 2.3, 0);
  }
  bogies(g, Array.from({ length: n * 2 }, (_, i) => x + length / 2 + (i >> 1) * (length + 0.7) + (i % 2 ? length * 0.35 : -length * 0.35)));
  return x + n * (length + 0.7);
}

function flatFace(g, x, draw) { // EMU and MEMU cab ends
  const map = canvasTexture(256, 256, draw);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(3.02, 3.1), std(0xffffff, { map, roughness: 0.45 }));
  m.rotation.y = -Math.PI / 2;
  m.position.set(x - 0.03, 2.55, 0);
  g.add(m);
  for (const z of [-0.95, 0.95]) box(g, 0.12, 0.3, 0.3, lamp, x - 0.08, 1.75, z, 0.08);
  for (const z of [-0.95, 0.95]) box(g, 0.5, 0.36, 0.36, dark, x - 0.25, 1.05, z, 0.08);
}

const suburban = (upper, lower, doors) => (g, lit) => {
  if (!lit) {
    g.fillStyle = upper; g.fillRect(0, 0, 30, 1.45);
    g.fillStyle = lower; g.fillRect(0, 1.45, 30, 1.3);
  }
  windows(g, lit, 0.7, 20, 1.25, 0.95, 0.42, 0.8);
  for (const x of doors) { // wide open doorways
    g.fillStyle = lit ? '#e8b877' : '#0e1318'; g.fillRect(x, 0.2, 1.5, 2.4);
    if (!lit) { g.fillStyle = '#c9ced3'; g.fillRect(x + 0.72, 0.3, 0.06, 2.2); }
  }
};

const BUILD = {
  wag9(g, lite) { // green WAG-9 with coal wagons
    loco(g, 0, 20.5, { color: 0x2f6b4a, band: '#e6c45a', face: '#2f6b4a', name: 'WAG9', number: '31245' });
    bogies(g, [4.6, 16], 3); pantograph(g, 15.4);
    return openWagons(g, 21.5, lite ? 8 : 16);
  },
  wag12b(g, lite) { // twin-section, 38.4 m, with containers
    const blue = { color: 0x2f9be0, face: '#15191e', name: 'WAG12B', rear: false };
    loco(g, 0, 19, { ...blue, number: '60222' });
    const second = new THREE.Group(); // the other section faces backwards
    loco(second, 0, 19, { ...blue, number: '60222' });
    second.rotation.y = Math.PI; second.position.x = 38.4;
    g.add(second);
    bogies(g, [3.4, 15, 23.4, 35]); pantograph(g, 13); pantograph(g, 25.4);
    return containers(g, 39.6, lite ? 6 : 12);
  },
  wag12a(g, lite) { // the 35 m prototype
    const blue = { color: 0x2b7fc4, band: '#e9ecef', face: '#1b2733', name: 'WAG12', number: '60001', rear: false };
    loco(g, 0, 17.3, blue);
    const second = new THREE.Group();
    loco(second, 0, 17.3, blue);
    second.rotation.y = Math.PI; second.position.x = 35;
    g.add(second);
    bogies(g, [3.2, 13.8, 21.2, 31.8]); pantograph(g, 12); pantograph(g, 23);
    return openWagons(g, 36.2, lite ? 7 : 14);
  },
  passenger(g, lite) { // red WAP-4 and blue ICF coaches
    loco(g, 0, 18.8, { color: 0xc3222c, band: '#f0c419', face: '#c3222c', name: 'WAP4', number: '22829', ink: '#ffe27a' });
    bogies(g, [4.2, 14.6], 3); pantograph(g, 14);
    return coaches(g, 19.8, lite ? 6 : 11, 21.3, 0x777d84, (c, lit) => {
      if (!lit) { c.fillStyle = '#26548f'; c.fillRect(0, 0, 22, 2.7); c.fillStyle = '#9cc3e2'; c.fillRect(0, 0.3, 22, 0.98); }
      windows(c, lit, 2.3, 19.2, 0.98, 0.68, 0.42, 0.72);
      if (!lit) for (const x of [0.5, 19.7]) { c.fillStyle = '#1b3f70'; c.fillRect(x, 0.15, 0.95, 2.5); c.fillStyle = '#101820'; c.fillRect(x + 0.2, 0.4, 0.55, 0.7); }
    });
  },
  emu(g, lite) { // Chennai suburban: cream over dark green, 12 cars
    flatFace(g, 0, (c) => {
      c.fillStyle = '#e4d6a4'; c.fillRect(0, 0, 256, 256);
      c.fillStyle = '#1d4a35'; c.beginPath(); c.moveTo(0, 120); c.lineTo(128, 190); c.lineTo(256, 120); c.lineTo(256, 256); c.lineTo(0, 256); c.fill();
      c.fillStyle = '#0c1218'; c.fillRect(22, 48, 92, 66); c.fillRect(142, 48, 92, 66);
      c.fillStyle = '#ffae2e'; c.fillRect(70, 14, 116, 24); text(c, 'CHENNAI', 128, 27, 20, '#201400');
    });
    const end = coaches(g, 0, lite ? 6 : 12, 20.3, 0xb9b08c, suburban('#e4d6a4', '#1d4a35', [3.2, 9.4, 15.6]));
    pantograph(g, 27); pantograph(g, 90);
    return end;
  },
  memu(g, lite) { // green and cream MEMU, 8 cars
    flatFace(g, 0, (c) => {
      c.fillStyle = '#2f6b45'; c.fillRect(0, 0, 256, 256);
      c.fillStyle = '#e8d48a'; c.fillRect(0, 118, 256, 40);
      c.fillStyle = '#0c1218'; c.fillRect(24, 44, 90, 64); c.fillRect(142, 44, 90, 64);
      text(c, 'MEMU', 128, 200, 34, '#f4e9c0');
    });
    const end = coaches(g, 0, lite ? 5 : 8, 20.6, 0x6d7a70, (c, lit) => {
      suburban('#2f6b45', '#2f6b45', [5.4, 13.8])(c, lit);
      if (!lit) { c.fillStyle = '#e8d48a'; c.fillRect(0, 1.42, 5.4, 0.36); c.fillRect(6.9, 1.42, 6.9, 0.36); c.fillRect(15.3, 1.42, 6, 0.36); }
    });
    pantograph(g, 6);
    return end;
  },
  vande(g) { // blue and white Vande Bharat, 8 cars, with its sloping nose at each end
    const white = std(0xf1f4f7, { metalness: 0.35, roughness: 0.28 });
    const side = (c, lit) => {
      if (!lit) {
        c.fillStyle = '#f1f4f7'; c.fillRect(0, 0, 24, 2.7);
        c.fillStyle = '#1c4fa0'; c.fillRect(0, 0.28, 24, 1.05); c.fillRect(0, 2.3, 24, 0.12);
      }
      windows(c, lit, 1.9, 21, 1.75, 1.6, 0.42, 0.76, '#0c131b');
      if (!lit) for (const x of [0.4, 21.3]) { c.fillStyle = '#dfe5ea'; c.fillRect(x, 0.12, 1.1, 2.5); c.fillStyle = '#0c131b'; c.fillRect(x + 0.32, 0.4, 0.46, 0.85); }
    };
    const nose = () => {
      const n = new THREE.Group();
      const s = new THREE.Shape();
      s.moveTo(0.35, 0.65); s.quadraticCurveTo(-0.1, 1.2, 0.25, 1.75); s.quadraticCurveTo(1.6, 3.6, 4.4, 4.25); s.lineTo(7, 4.27); s.lineTo(7, 0.65);
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 2.5, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.28, bevelSegments: 5, curveSegments: 20 }).translate(0, 0, -1.25), white);
      m.castShadow = true;
      n.add(m);
      const screen = new THREE.Shape(); // the dark windscreen, following the slope
      screen.moveTo(1.05, 2.72); screen.quadraticCurveTo(2.1, 3.75, 3.5, 4.12); screen.lineTo(3.5, 4.02); screen.quadraticCurveTo(2.2, 3.6, 1.15, 2.62);
      n.add(new THREE.Mesh(new THREE.ExtrudeGeometry(screen, { depth: 2.3, bevelEnabled: true, bevelSize: 0.13, bevelThickness: 0.05, curveSegments: 16 }).translate(-0.06, 0.08, -1.15), std(0x0a0f15, { metalness: 0.7, roughness: 0.15 })));
      for (const z of [-1, 1]) {
        box(n, 0.5, 0.14, 0.42, lamp, 0.42, 1.98, z * 0.95, 0.05).rotation.z = 0.9;
        box(n, 5, 0.9, 0.04, std(0x1c4fa0, { metalness: 0.3, roughness: 0.3 }), 4.6, 2.75, z * 1.55, 0.01);
        box(n, 1.2, 0.6, 0.05, std(0x0a0f15, { metalness: 0.7, roughness: 0.15 }), 4, 2.85, z * 1.56);
      }
      return n;
    };
    g.add(nose());
    const end = coaches(g, 7, 8, 22.6, 0xe3e8ec, side, { top: 4.28 });
    const back = nose();
    back.rotation.y = Math.PI; back.position.x = end + 6.3;
    g.add(back);
    pantograph(g, 45); pantograph(g, 130);
    return end + 6.3;
  },
};

// One locomotive on its own, for the sidings at Erode shed.
export function parkedLoco(parent, x, z, k) {
  const g = new THREE.Group();
  const kinds = [
    { color: 0xe9e6df, band: '#c4361f', face: '#e9e6df', name: 'WAP7', number: '30281', ink: '#1b1b1b' },
    { color: 0xc3222c, band: '#f0c419', face: '#c3222c', name: 'WAP4', number: '22650' },
    { color: 0x2f6b4a, band: '#e6c45a', face: '#2f6b4a', name: 'WAG9', number: '31180' },
  ];
  loco(g, 0, 19.5, kinds[k % 3]);
  bogies(g, [4.4, 15.1], 3);
  g.position.set(x, 0, z);
  parent.add(g);
}

export function createFleet(scene, { lite }) {
  const built = {};
  let now = null, lamp = 1;
  const get = (kind) => {
    if (!built[kind]) {
      const g = new THREE.Group();
      const length = BUILD[kind](g, lite);
      for (const z of [-0.9, 0.9]) box(g, 0.1, 0.2, 0.2, tail, length + 0.1, 2, z);
      g.visible = false;
      scene.add(g);
      built[kind] = { group: g, length, speed: { vande: 42, emu: 22, memu: 25, passenger: 28 }[kind] ?? 20 };
      glow();
    }
    return built[kind];
  };
  const glow = () => glowing.forEach((m) => { m.emissiveIntensity = lamp * 1.1; });

  return {
    // Bring a train on, `ahead` metres in front of ours, coming towards us. `dir` is our direction.
    send(kind, x, dir, ahead) {
      if (now) now.group.visible = false;
      now = get(kind);
      now.dir = -dir;
      now.group.visible = true;
      now.group.position.set(x + dir * ahead, 0, LINE2);
      now.group.rotation.y = dir > 0 ? 0 : Math.PI;
    },
    prepare: get, // build before it is needed, so its first appearance does not stutter
    get busy() { return Boolean(now); },
    // Returns 0..1, how close it is, for the sound.
    update(dt, x) {
      if (!now) return 0;
      const pos = now.group.position;
      pos.x += now.dir * now.speed * dt;
      const front = pos.x, rear = front - now.dir * now.length;
      const [lo, hi] = front < rear ? [front, rear] : [rear, front];
      if (hi < x - 700 || lo > x + 700) { now.group.visible = false; now = null; return 0; }
      return Math.max(0, 1 - Math.max(0, lo - x, x - hi) / 110);
    },
    setLight(on) { lamp = on; glow(); },
  };
}
