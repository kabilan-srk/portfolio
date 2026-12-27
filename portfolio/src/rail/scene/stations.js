// The seven stations. Building fronts follow photographs on Wikimedia Commons.
import * as THREE from 'three';
import { box, breathe, many, panel, random, std, words } from './core';
import { addPlatformLife, addSignal } from './life';
import { STOPS } from '../journey';
import { halt } from '../timetable';

const BACK = -22; // z of the building line, behind platform 1
const hands = []; // clock hands, set to the train's timetable

function nameBoard(names, w = 6.4, h = 3.6) {
  return (g) => {
    g.fillStyle = '#f4c20d'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#111'; g.lineWidth = 0.14; g.strokeRect(0.12, 0.12, w - 0.24, h - 0.24);
    g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle';
    [['Tamil Sangam MN', names[0]], ['Devanagari Sangam MN', names[2]], ['Helvetica', names[1]]].forEach(([font, text], i) => {
      g.font = `bold ${h * 0.2}px "${font}", sans-serif`;
      g.fillText(text, w / 2, h * (0.22 + i * 0.28), w * 0.9);
    });
  };
}

function clock(parent, x, y, z) {
  panel(parent, 3, 3, (g) => {
    g.fillStyle = '#e4e9ee'; g.fillRect(0, 0, 3, 3);
    g.beginPath(); g.arc(1.5, 1.5, 1.35, 0, 7); g.fillStyle = '#fff'; g.fill();
    g.lineWidth = 0.16; g.strokeStyle = '#1d2b3a'; g.stroke();
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      g.beginPath(); g.moveTo(1.5 + Math.cos(a) * 1.05, 1.5 + Math.sin(a) * 1.05);
      g.lineTo(1.5 + Math.cos(a) * 1.22, 1.5 + Math.sin(a) * 1.22); g.lineWidth = 0.07; g.stroke();
    }
  }, x, y, z, 0.25);
  const black = std(0x101418);
  const hand = (length, width) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z + 0.06);
    box(pivot, width, length, 0.04, black, 0, length / 2 - 0.1, 0);
    parent.add(pivot);
    return pivot;
  };
  hands.push({ hour: hand(0.75, 0.15), minute: hand(1.1, 0.1) });
}

// A front with rows of windows, lit at night.
function windows(parent, x, y, z, w, floors, step, glass) {
  for (let f = 0; f < floors; f++) {
    for (let dx = -w / 2 + step / 2; dx < w / 2; dx += step) box(parent, step * 0.55, 1.6, 0.15, glass, x + dx, y + f * 3, z);
  }
}

const BUILDINGS = {
  // Tiruppur: no usable photo of the front, so a plain platform building and blue sheet roof.
  TUP(g, x, glass) {
    box(g, 70, 6, 8, std(0xe6dcc4), x, 2, BACK);
    windows(g, x, 1.4, BACK + 4.05, 68, 2, 4, glass);
    box(g, 71, 0.5, 9, std(0x9a4a35), x, 5.2, BACK);
    panel(g, 16, 1.8, words('#c9ccc8', '#14306b', 'TIRUPPUR  திருப்பூர்', 16, 1.8), x - 6, 8.2, BACK + 4);
  },
  ED(g, x, glass) {
    const wall = std(0xe4e9ee), blue = std(0x8fb4d6), trim = std(0x3f6f9f), tile = std(0x9a3f2b, { roughness: 0.6 });
    box(g, 62, 7, 10, blue, x, 2.4, BACK);
    windows(g, x, 2, BACK + 5.05, 60, 1, 5, glass);
    box(g, 64, 0.7, 12, wall, x, 6.2, BACK);
    box(g, 64, 1, 0.4, wall, x, 7, BACK + 5.8);
    for (let dx = -29; dx <= 29; dx += 2.2) box(g, 0.5, 0.55, 0.5, trim, x + dx, 7, BACK + 6.05);
    const tx = x + 9;
    box(g, 10, 11, 9, wall, tx, 11.5, BACK);
    box(g, 10.6, 0.6, 9.6, trim, tx, 12.6, BACK);
    box(g, 11.2, 0.7, 10.2, wall, tx, 17.2, BACK);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(7.6, 4.2, 4), tile);
    cone.position.set(tx, 19.6, BACK); cone.rotation.y = Math.PI / 4; g.add(cone);
    box(g, 0.25, 2, 0.25, tile, tx, 22.3, BACK);
    clock(g, tx, 14.9, BACK + 4.55);
    for (const dx of [-24, -11, 26]) {
      for (const a of [-1.2, 1.2]) for (const b of [-1.2, 1.2]) box(g, 0.25, 1.8, 0.25, wall, x + dx + a, 8.2, BACK + 3 + b);
      box(g, 3.4, 0.3, 3.4, wall, x + dx, 9.2, BACK + 3);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 12, 0, 6.3, 0, Math.PI / 2), std(0xcdd6de, { metalness: 0.4 }));
      dome.position.set(x + dx, 9.3, BACK + 3); dome.scale.y = 0.7; g.add(dome);
    }
    panel(g, 15, 1.9, words('#c9ccc8', '#14306b', 'ERODE JUNCTION', 15, 1.9), x - 9, 12.2, BACK + 2);
    panel(g, 12, 1.6, words('#c9ccc8', '#a3221c', 'ஈரோடு சந்திப்பு', 12, 1.6), x - 10, 10.2, BACK + 2.1);
  },
  SA(g, x, glass) {
    const red = std(0xd4462c), cream = std(0xe9ded0), yellow = std(0xf2b90c), dark = std(0x8f2f1d);
    box(g, 70, 12, 9, cream, x, 5, BACK);
    for (const y of [4.2, 7.4, 11]) box(g, 71, 0.55, 10, red, x, y, BACK);
    for (let dx = -35; dx <= 35; dx += 7) box(g, 0.7, 12, 0.6, red, x + dx, 5, BACK + 4.7);
    windows(g, x, 1.6, BACK + 4.55, 68, 3, 3.5, glass);
    box(g, 30, 0.5, 6, yellow, x + 4, 4.6, BACK + 7);
    box(g, 30, 1.1, 0.3, dark, x + 4, 4, BACK + 10);
    for (let dx = -10; dx <= 18; dx += 7) box(g, 0.6, 5, 0.6, red, x + dx, 1.8, BACK + 9.6);
    box(g, 5, 4, 5, cream, x, 13, BACK);
    box(g, 5.6, 0.5, 5.6, red, x, 15.2, BACK);
    clock(g, x, 13.1, BACK + 2.55);
    panel(g, 18, 1.8, words('#1d4f9a', '#fff', 'SALEM JUNCTION  சேலம் சந்திப்பு', 18, 1.8), x - 16, 13.4, BACK + 5.1);
  },
  JTJ(g, x, glass) {
    const wall = std(0xdcd8cc), green = std(0x2f6b58);
    box(g, 80, 5, 7, wall, x, 1.5, BACK);
    windows(g, x, 1.4, BACK + 3.55, 78, 1, 4, glass);
    for (let dx = -36; dx <= 36; dx += 18) {
      for (const side of [-1, 1]) box(g, 17, 0.2, 4.6, green, x + dx, 5, BACK + side * 2.1).rotation.x = side * 0.32;
      box(g, 17, 0.2, 0.4, std(0xece8dd), x + dx, 5.75, BACK);
    }
    panel(g, 11, 6, nameBoard(STOPS[3].names, 11, 6), x - 8, 9.5, BACK + 4, 0.35);
    for (const dx of [-13.4, -2.6]) box(g, 0.45, 7, 0.45, std(0xf4c20d), x + dx, 4.5, BACK + 3.9);
  },
  KPD(g, x, glass) {
    const white = std(0xece8dd), red = std(0xa3372a), black = std(0x1a1410);
    box(g, 76, 8, 9, white, x, 3, BACK);
    for (let dx = -34; dx <= 34; dx += 6.8) { // arcade
      box(g, 4, 3.6, 0.2, black, x + dx, 1.2, BACK + 4.55);
      const arch = new THREE.Mesh(new THREE.CircleGeometry(2, 28, 0, Math.PI), black);
      arch.position.set(x + dx, 3, BACK + 4.66); g.add(arch);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.2, 8, 32, Math.PI), red);
      rim.position.set(x + dx, 3, BACK + 4.7); g.add(rim);
      box(g, 0.8, 6, 0.8, white, x + dx + 3.4, 2, BACK + 4.8);
      box(g, 2.2, 0.8, 0.2, glass, x + dx, 3.2, BACK + 4.75);
    }
    box(g, 77, 0.4, 9.6, red, x, 6.9, BACK);
    for (let dx = -37; dx <= 37; dx += 1.6) box(g, 0.8, 0.8, 0.5, white, x + dx, 7.6, BACK + 4.6);
    panel(g, 22, 1.6, words('#c9ccc8', '#a3221c', 'KATPADI JUNCTION  காட்பாடி', 22, 1.6), x, 9, BACK + 4.6);
  },
  AJJ(g, x, glass) {
    const cream = std(0xd9b95c), orange = std(0xc4642a), band = std(0x2c4252, { metalness: 0.6, roughness: 0.25 });
    box(g, 56, 10, 9, cream, x, 4, BACK);
    box(g, 44, 3, 0.3, band, x - 3, 6.6, BACK + 4.6);
    for (let dx = -23; dx <= 17; dx += 2.5) box(g, 0.15, 3, 0.35, cream, x + dx, 6.6, BACK + 4.65);
    for (let dx = -26; dx <= 26; dx += 6.5) box(g, 0.9, 5, 0.9, orange, x + dx, 1.8, BACK + 5.6);
    box(g, 57, 0.6, 11, orange, x, 4.5, BACK + 0.6);
    windows(g, x, 1.6, BACK + 4.55, 54, 1, 4.5, glass);
    box(g, 57, 0.8, 9.6, orange, x, 9.2, BACK);
    panel(g, 24, 1.8, words('#8f1f1a', '#fff', 'ARAKKONAM JUNCTION  அரக்கோணம்', 24, 1.8), x - 4, 10.6, BACK + 4.6);
  },
  MAS(g, x, glass) {
    // Chennai Central: red brick, white bands, a tall clock tower and pointed turrets.
    const brick = std(0x9e2b22), white = std(0xf1ece2), roof = std(0x5a1a15);
    const turret = (dx, w, h) => {
      box(g, w, h, w, brick, x + dx, h / 2 - 1, BACK);
      for (let y = 4; y < h - 1; y += 4) box(g, w + 0.35, 0.4, w + 0.35, white, x + dx, y, BACK);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(w * 0.8, w * 1.3, 4), roof);
      cap.position.set(x + dx, h - 1 + w * 0.65, BACK); cap.rotation.y = Math.PI / 4; g.add(cap);
    };
    box(g, 96, 13, 9, brick, x, 5.5, BACK);
    for (const y of [4.6, 8.6, 12.2]) box(g, 97, 0.45, 9.6, white, x, y, BACK);
    for (let dx = -46; dx <= 46; dx += 4) {
      box(g, 2, 2.4, 0.2, glass, x + dx, 2, BACK + 4.6);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.18, 8, 20, Math.PI), white);
      arch.position.set(x + dx, 3.2, BACK + 4.65); g.add(arch);
      box(g, 1.6, 1.8, 0.2, glass, x + dx, 6.6, BACK + 4.6);
      box(g, 1.6, 1.6, 0.2, glass, x + dx, 10.4, BACK + 4.6);
    }
    turret(0, 9, 30);
    for (const dx of [-24, 24]) turret(dx, 5.5, 20);
    for (const dx of [-47, 47]) turret(dx, 4.5, 17);
    clock(g, x, 24, BACK + 4.6);
    panel(g, 34, 2.4, words('#c9ccc8', '#8f1f1a', 'MGR CHENNAI CENTRAL  சென்னை சென்ட்ரல்', 34, 2.4), x, 16, BACK + 5);
    for (const z of [-0.84, 0.84]) box(g, 1, 1.4, 0.5, std(0xc4361f), x + 4, -0.1, z); // end of the line
  },
};

// The electronic train board seen on Tiruppur's platform.
function trainBoard(g, x) {
  panel(g, 8, 3.6, (c) => {
    c.fillStyle = '#07090b'; c.fillRect(0, 0, 8, 3.6);
    c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = 'bold .44px Helvetica';
    c.fillStyle = '#ff6ab4'; c.fillText('Tiruppur', 4, 0.42);
    c.fillStyle = '#f2e61c'; c.fillRect(0.2, 0.78, 7.6, 0.5);
    c.fillStyle = '#000'; c.textAlign = 'left'; c.font = 'bold .28px Helvetica';
    c.fillText('TRAIN NO', 0.35, 1.03); c.fillText('TRAIN NAME', 2, 1.03); c.fillText('TO', 5.75, 1.03); c.fillText('DEP', 6.75, 1.03);
    c.font = 'bold .42px Helvetica';
    ['12672', '12680'].map((n, i) => [n, ['NILAGIRI SF EXP', 'INTERCITY SF EXP'][i], halt(n, 0)[1]]).forEach(([n, name, time], i) => {
      const y = 1.75 + i * 0.75;
      c.fillStyle = '#e58cff'; c.fillText(n, 0.35, y);
      c.fillStyle = '#ffe21c'; c.fillText(name, 2, y, 3.55);
      c.fillStyle = '#35e05a'; c.fillText('MAS', 5.75, y, 0.8); c.fillText(time, 6.75, y, 1);
    });
  }, x, 4.3, -4.7, 0.9, 96);
}

export async function createStations({ lite = false } = {}) {
  hands.length = 0;
  const rnd = random(21);
  const glass = std(0x22303c, { metalness: 0.7, roughness: 0.2, emissive: 0xffc877, emissiveIntensity: 0 });
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xffdf9e });
  const pole = std(0x565c65, { metalness: 0.7, roughness: 0.45 });
  const lamps = [], tubes = [], walks = [], signals = [];
  let lamp = 1; // 0 by day, 1 at night
  let stood = 0, last = 0;

  const build = (stop, n) => {
    const g = new THREE.Group();
    g.userData.x = stop.x;
    // the train halts with its engine at stop.x, so the station sits just behind that point
    const cx = stop.x - 30;
    BUILDINGS[stop.code](g, cx, glass);

    box(g, 420, 1.3, 7, std(0x9b948a), cx + 20, -0.55, -6.2);
    box(g, 420, 0.05, 0.35, std(0xf2d03c), cx + 20, 0.13, -2.9);
    box(g, 420, 0.06, 0.9, std(0xa4503f), cx + 20, 0.12, -3.6);
    const sheet = std(n === 0 ? 0x3f7fb5 : 0x7c3b30, { metalness: 0.45, roughness: 0.45 });
    box(g, 150, 0.18, 5.4, sheet, cx - 125, 5.2, -7.4);
    for (let x = cx - 195; x < cx + 60; x += 12) {
      box(g, 0.3, 5, 0.3, pole, x, 2.6, -8.4);
      box(g, 1.4, 0.12, 0.3, lampMat, x, 4.75, -6.6);
    }
    for (const dx of [-90, -34, 34]) panel(g, 5.6, 3.15, nameBoard(stop.names, 5.6, 3.15), cx + dx, 3.2, -8, 0.3);
    if (n === 0) for (const x of [cx - 4, cx + 40]) trainBoard(g, x);

    // loose gravel and steel gantries
    many(g, new THREE.DodecahedronGeometry(0.15), std(0x8a8580, { flatShading: true, roughness: 1 }), lite ? 2500 : 8000, (o) => {
      o.position.set(cx - 40 + rnd.range(-160, 160), rnd.range(-0.82, -0.68), rnd.range(-2.4, 7.6));
      o.rotation.set(rnd.range(0, 6), rnd.range(0, 6), 0);
    });
    for (let x = cx - 180; x <= cx + 90; x += 45) {
      for (const z of [-4.3, 8.4]) box(g, 0.24, 9.4, 0.24, pole, x, 3.8, z);
      for (const y of [8, 8.9]) box(g, 0.14, 0.14, 12.8, pole, x, y, 2.05);
      for (let k = 0; k < 10; k++) box(g, 0.08, 1.55, 0.08, pole, x, 8.45, -3.5 + k * 1.22).rotation.x = k % 2 ? 0.9 : -0.9;
    }
    // one tube light on every platform is on its way out
    const tube = new THREE.MeshBasicMaterial({ color: 0xffdf9e });
    box(g, 1.4, 0.14, 0.32, tube, stop.x + 14, 4.75, -6.6);
    tubes.push(tube);
    walks.push(addPlatformLife(g, stop.x, rnd, { lite }));
    signals.push(addSignal(g, stop.x));

    const light = new THREE.PointLight(0xffc877, 0, 70, 1.6);
    light.position.set(cx, 4.4, -6);
    g.add(light);
    lamps.push(light);
    return g;
  };
  const groups = [];
  for (const [n, stop] of STOPS.entries()) { groups.push(build(stop, n)); await breathe(); }

  const lampOff = new THREE.Color(0xcfcfcf), lampOn = new THREE.Color(0xffdf9e);
  function setLight(on) {
    lamp = on;
    glass.emissiveIntensity = on * 0.9;
    lampMat.color.lerpColors(lampOff, lampOn, on);
    lamps.forEach((l) => { l.intensity = on * 90; });
  }

  // `p` is the journey position, `still` turns off ambient motion, `front` is our engine's x
  function update(t, p, still, { h, m }, speed, front, dir) {
    const standing = speed < 0.3 && Math.abs(p - Math.round(p)) < 0.06;
    stood = standing ? stood + t - last : 0;
    last = t;
    // two doors on each of the first coaches
    const doors = [0, 1, 2, 3, 4].flatMap((c) => [-10.6, 10.6].map((d) => front - dir * (33 + c * 24 + d)));
    for (const { hour, minute } of hands) {
      hour.rotation.z = -((h % 12) + m / 60) * (Math.PI / 6);
      minute.rotation.z = -m * (Math.PI / 30);
    }
    groups.forEach((g, i) => {
      if (!g.visible) return;
      signals[i](Math.abs(p - i) > 0.035);
      if (still) return;
      walks[i](t, speed > 0.3, standing && Math.round(p) === i ? stood : null, doors);
      const off = Math.sin(t * 2.1 + i) > 0.55 && Math.sin(t * 47) > 0;
      tubes[i].color.lerpColors(lampOff, lampOn, lamp).multiplyScalar(off ? 0.25 : 1);
    });
  }

  return { groups, setLight, update };
}
