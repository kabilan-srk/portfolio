// A WAP-7 style electric locomotive and LHB style coaches, built in code.
import * as THREE from 'three';
import { box, breathe, canvasTexture, random, std } from './core';
import { crowd } from './people';

const LIVERY = {
  night: { body: '#b0231e', band: '#c4c7cb', name: 'NILAGIRI SF EXPRESS', tamil: 'நீலகிரி அதிவிரைவு வண்டி' },
  day: { body: '#1f4f96', band: '#a9cdea', name: 'INTERCITY SF EXPRESS', tamil: 'இன்டர்சிட்டி அதிவிரைவு வண்டி' },
};
const rnd = random(9);

// `scale` shrinks the texture on small devices; drawing stays in 4096 x 512 units.
function coachSide(mood, number, lit, scale) {
  const c = LIVERY[mood];
  return canvasTexture(4096 * scale, 512 * scale, (g) => {
    g.scale(scale, scale);
    g.fillStyle = lit ? '#000' : c.body;
    g.fillRect(0, 0, 4096, 512);
    if (!lit) {
      g.fillStyle = c.band;
      g.fillRect(0, 372, 4096, 140);
      g.fillStyle = '#e8e3d6';
      g.fillRect(0, 360, 4096, 12);
      g.fillStyle = 'rgba(0,0,0,.18)';
      for (let x = 0; x < 4096; x += 512) g.fillRect(x, 0, 3, 512); // panel joints
      for (let i = 0; i < 2600; i++) { // rain streaks and brake dust
        g.fillStyle = `rgba(60,40,25,${rnd.range(0.02, 0.09)})`;
        g.fillRect(rnd.range(0, 4096), rnd.range(380, 512), rnd.range(2, 10), rnd.range(3, 26));
      }
    }
    for (let i = 0; i < 17; i++) {
      const x = 370 + i * 200;
      const on = rnd.next() < 0.82;
      if (!lit) {
        g.fillStyle = '#d9d6cc';
        g.beginPath(); g.roundRect(x - 8, 116, 156, 172, 22); g.fill();
        const glass = g.createLinearGradient(x, 124, x + 140, 280);
        glass.addColorStop(0, '#46606f'); glass.addColorStop(0.5, '#0d151d'); glass.addColorStop(1, '#243542');
        g.fillStyle = glass;
      } else g.fillStyle = on ? '#ffd493' : '#241c12';
      g.beginPath(); g.roundRect(x, 124, 140, 156, 16); g.fill();
      if (lit && on && rnd.next() < 0.6) { // someone sitting by the window
        g.fillStyle = 'rgba(40,22,10,.75)';
        const px = x + rnd.range(35, 105);
        g.beginPath(); g.arc(px, 214, 24, 0, 7); g.fill();
        g.beginPath(); g.roundRect(px - 36, 236, 72, 44, 18); g.fill();
      }
      g.fillStyle = lit ? '#3a2a16' : '#b9bdc2';
      for (let k = 0; k < 4; k++) g.fillRect(x, 150 + k * 32, 140, 6); // window bars
    }
    if (lit) return;
    for (const x of [60, 3880]) { // doors
      g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - 6, 56, 168, 456);
      g.fillStyle = c.body; g.fillRect(x, 62, 156, 450);
      g.fillStyle = '#0d151d'; g.beginPath(); g.roundRect(x + 36, 108, 84, 150, 14); g.fill();
      g.fillStyle = '#d8d8d8'; g.fillRect(x - 18, 130, 9, 300); g.fillRect(x + 164, 130, 9, 300);
    }
    g.fillStyle = '#f4c20d'; g.fillRect(1560, 306, 980, 62);
    g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 30px Helvetica'; g.fillText(c.name, 2050, 323);
    g.font = 'bold 24px "Tamil Sangam MN"'; g.fillText(c.tamil, 2050, 352);
    g.fillStyle = '#fff'; g.font = 'bold 52px Helvetica'; g.fillText(number, 300, 72);
    g.font = '30px Helvetica'; g.fillText(/^[BC]/.test(number) ? 'SR  AIR CONDITIONED' : 'SR  SECOND CLASS', 3520, 72);
  });
}

function locoSide() {
  return canvasTexture(2048, 384, (g) => {
    g.fillStyle = '#e9e6df'; g.fillRect(0, 0, 2048, 384);
    g.fillStyle = '#c4361f'; g.fillRect(0, 236, 2048, 54);
    g.fillStyle = '#6b6e72'; g.fillRect(0, 322, 2048, 62);
    for (const x0 of [330, 590, 850, 1270, 1530]) { // ventilation louvres
      g.fillStyle = '#b9b6ae'; g.fillRect(x0, 52, 200, 150);
      g.fillStyle = '#55585c';
      for (let y = 60; y < 198; y += 13) g.fillRect(x0 + 8, y, 184, 6);
    }
    for (const x of [120, 1850]) { // cab doors
      g.strokeStyle = '#8a877f'; g.lineWidth = 5; g.strokeRect(x, 40, 100, 320);
      g.fillStyle = '#0d151d'; g.fillRect(x + 18, 62, 64, 82);
      g.fillStyle = '#d9b21a'; g.fillRect(x - 16, 80, 8, 270); g.fillRect(x + 108, 80, 8, 270);
    }
    g.fillStyle = '#1b1b1b'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 46px Helvetica'; g.fillText('WAP7  30672', 1150, 130);
    g.font = 'bold 28px Helvetica'; g.fillText('SOUTHERN', 1150, 180);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(70,50,30,${rnd.range(0.02, 0.1)})`;
      g.fillRect(rnd.range(0, 2048), rnd.range(290, 384), rnd.range(2, 8), rnd.range(2, 20));
    }
  });
}

function cabFront() {
  return canvasTexture(512, 512, (g) => {
    g.fillStyle = '#e9e6df'; g.fillRect(0, 0, 512, 512);
    g.fillStyle = '#c4361f'; g.fillRect(0, 300, 512, 80);
    for (const x of [44, 278]) {
      g.fillStyle = '#2a2d31'; g.beginPath(); g.roundRect(x - 10, 66, 210, 160, 18); g.fill();
      const glass = g.createLinearGradient(x, 76, x + 190, 216);
      glass.addColorStop(0, '#5a7687'); glass.addColorStop(0.55, '#0c141c'); glass.addColorStop(1, '#2b3f4e');
      g.fillStyle = glass; g.beginPath(); g.roundRect(x, 76, 190, 140, 12); g.fill();
      g.strokeStyle = '#111'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 40, 76); g.lineTo(x + 130, 170); g.stroke();
    }
    g.fillStyle = '#1b1b1b'; g.textAlign = 'center'; g.font = 'bold 40px Helvetica';
    g.fillText('30672', 256, 280); g.fillText('WAP7', 100, 430); g.fillText('ED', 420, 430);
  });
}

// Cross-section of a coach body, extruded along the track.
export function shell(length, width, wall, roofTop, mat) {
  const s = new THREE.Shape();
  const w = width / 2;
  s.moveTo(-w + 0.12, 0.95);
  s.lineTo(w - 0.12, 0.95);
  s.lineTo(w, 1.15);
  s.lineTo(w, wall);
  s.bezierCurveTo(w, roofTop - 0.1, w * 0.55, roofTop, 0, roofTop);
  s.bezierCurveTo(-w * 0.55, roofTop, -w, roofTop - 0.1, -w, wall);
  s.lineTo(-w, 1.15);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: length, bevelEnabled: false, curveSegments: 16 });
  geo.translate(0, 0, -length / 2);
  geo.rotateY(Math.PI / 2);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

export async function createTrain({ lite = false, mood: first = 'night' } = {}) {
  const train = new THREE.Group();
  const wheels = [];
  const steel = std(0xaab0b8, { metalness: 0.9, roughness: 0.3 });
  const dark = std(0x17191d, { metalness: 0.6, roughness: 0.55 });
  const rust = std(0x3b2a20, { metalness: 0.5, roughness: 0.7 });
  const roof = std(0x8e949b, { metalness: 0.65, roughness: 0.4 });
  const tread = new THREE.CylinderGeometry(0.52, 0.52, 0.14, 32).rotateX(Math.PI / 2);
  const flange = new THREE.CylinderGeometry(0.6, 0.6, 0.04, 32).rotateX(Math.PI / 2);
  const spring = new THREE.TorusGeometry(0.17, 0.035, 8, 16).rotateX(Math.PI / 2);

  function bogie(parent, x, axles) {
    box(parent, axles * 1.55 + 0.4, 0.22, 0.16, dark, x, 0.55, 1.12, 0.05);
    box(parent, axles * 1.55 + 0.4, 0.22, 0.16, dark, x, 0.55, -1.12, 0.05);
    box(parent, 0.5, 0.3, 2.2, dark, x, 0.72, 0, 0.08);
    for (let a = 0; a < axles; a++) {
      const ax = x + (a - (axles - 1) / 2) * 1.6;
      for (const z of [-0.84, 0.84]) {
        const w = new THREE.Group();
        w.position.set(ax, 0.15, z);
        w.add(new THREE.Mesh(tread, steel));
        const f = new THREE.Mesh(flange, rust);
        f.position.z = -Math.sign(z) * 0.07;
        w.add(f);
        box(w, 0.6, 0.09, 0.16, rust, 0, 0, 0);
        parent.add(w);
        wheels.push(w);
        box(parent, 0.34, 0.3, 0.2, rust, ax, 0.17, z * 1.36, 0.05);
        for (let k = 0; k < 4; k++) {
          const s = new THREE.Mesh(spring, steel);
          s.position.set(ax + 0.45, 0.28 + k * 0.08, z * 1.34);
          parent.add(s);
        }
      }
    }
  }

  function couplings(parent, end) {
    box(parent, 0.45, 2.5, 2.1, std(0x202225, { roughness: 1 }), end, 2.35, 0, 0.08);
    box(parent, 0.7, 0.18, 0.3, rust, end, 0.9, 0);
  }

  // locomotive: front face at x = 0
  const loco = new THREE.Group();
  loco.position.x = -10.3;
  train.add(loco);
  const white = std(0xe9e6df, { metalness: 0.35, roughness: 0.38 });
  const profile = new THREE.Shape();
  profile.moveTo(-9.9, 1.05);
  profile.lineTo(9.9, 1.05);
  profile.lineTo(10.1, 2.45);
  profile.lineTo(9.55, 4.0);
  profile.quadraticCurveTo(9.3, 4.25, 8.8, 4.25);
  profile.lineTo(-8.8, 4.25);
  profile.quadraticCurveTo(-9.3, 4.25, -9.55, 4.0);
  profile.lineTo(-10.1, 2.45);
  profile.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(profile, { depth: 2.9, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3 });
  bodyGeo.translate(0, 0, -1.45);
  const body = new THREE.Mesh(bodyGeo, white);
  body.castShadow = true;
  loco.add(body);

  const sideMap = locoSide();
  const sideMat = new THREE.MeshStandardMaterial({ map: sideMap, metalness: 0.3, roughness: 0.4 });
  const frontMat = new THREE.MeshStandardMaterial({ map: cabFront(), metalness: 0.3, roughness: 0.35 });
  const head = new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 8, 6) });
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(19, 3.05), sideMat);
    p.position.set(0, 2.6, s * 1.545);
    if (s < 0) p.rotation.y = Math.PI;
    loco.add(p);
  }
  for (const e of [-1, 1]) {
    const face = new THREE.Group(); // the raked cab front
    face.position.set(e * 9.9, 3.2, 0);
    face.rotation.y = e * Math.PI / 2;
    loco.add(face);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.75), frontMat);
    glass.rotation.x = -Math.atan2(0.55, 1.55);
    glass.position.z = 0.02;
    face.add(glass);
    const lower = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.3), white);
    lower.position.set(0, -1.45, 0.28);
    face.add(lower);
    for (const z of [-1.05, -0.8, 0.8, 1.05]) box(loco, 0.12, 0.2, 0.2, head, e * 10.2, 2.05, z, 0.05);
    box(loco, 0.12, 0.34, 0.34, head, e * 9.75, 4.05, 0, 0.1);
    box(loco, 0.5, 0.35, 3.1, dark, e * 10.0, 1.0, 0, 0.08); // buffer beam
    for (const z of [-0.95, 0.95]) {
      box(loco, 0.6, 0.16, 0.16, steel, e * 10.45, 1.0, z);
      box(loco, 0.12, 0.42, 0.42, dark, e * 10.78, 1.0, z, 0.06);
    }
    const guard = box(loco, 0.12, 0.6, 2.9, std(0xc4361f), e * 10.05, 0.42, 0);
    guard.rotation.z = e * 0.3;
  }
  box(loco, 16.5, 0.2, 2.2, roof, 0, 4.38, 0, 0.08);
  for (let x = -6.5; x <= 6.5; x += 1.3) box(loco, 0.16, 0.32, 0.16, std(0x7a2d22, { roughness: 0.3 }), x, 4.62, 0.55, 0.06);
  box(loco, 14, 0.05, 0.05, steel, 0, 4.82, 0.55);
  for (const x of [-6, 6]) { // pantographs
    const lower = box(loco, 0.1, 1.55, 0.1, dark, x - 0.55, 5.0, 0);
    lower.rotation.z = -0.82;
    const upper = box(loco, 0.08, 1.5, 0.08, dark, x - 0.55, 5.95, 0);
    upper.rotation.z = 0.82;
    box(loco, 0.14, 0.08, 2.1, dark, x, 6.48, 0);
    box(loco, 1.6, 0.12, 1.5, dark, x, 4.5, 0);
  }
  box(loco, 7, 0.7, 2.3, dark, 0, 0.75, 0, 0.12); // transformer
  bogie(loco, -6.2, 3);
  bogie(loco, 6.2, 3);
  const beam = new THREE.SpotLight(0xfff0cc, 900, 130, 0.33, 0.6, 1.5);
  beam.position.set(10.3, 2.4, 0);
  beam.target.position.set(70, -0.5, 0);
  loco.add(beam, beam.target);

  // coaches, each with side paint for both trains
  const bodyMat = std(0xb0231e, { metalness: 0.35, roughness: 0.4 });
  const sides = [];
  const numbers = {
    night: ['B1', 'B2', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'GS'],
    day: ['C1', 'C2', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'GS'],
  };
  const detail = lite ? 0.5 : 1;
  // three patterns of lit windows, shared by all the coaches
  const lit = [0, 1, 2].map(() => coachSide('night', '', true, detail / 2));
  for (let i = 0; i < numbers.night.length; i++) {
    await breathe();
    const coach = new THREE.Group();
    coach.position.x = -33 - i * 24;
    train.add(coach);
    coach.add(shell(23, 3.06, 3.62, 4.28, bodyMat));
    const ridge = shell(22.6, 2.3, 4.0, 4.36, roof);
    ridge.position.y = 0.02;
    coach.add(ridge);
    const mat = new THREE.MeshStandardMaterial({ metalness: 0.3, roughness: 0.38, emissive: 0xffffff, emissiveMap: lit[i % 3] });
    sides.push({ mat, paint: { [first]: coachSide(first, numbers[first][i], false, detail) } });
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(22.9, 2.66), mat);
      p.position.set(0, 2.29, s * 1.545);
      if (s < 0) p.rotation.y = Math.PI;
      coach.add(p);
    }
    couplings(coach, 11.75);
    for (let x = -4; x <= 4; x += 2) box(coach, 1.5, 0.55, 2.2, dark, x, 0.68, 0, 0.14); // underframe tanks
    bogie(coach, -8, 2);
    bogie(coach, 8, 2);
  }

  function setMood(mood) {
    bodyMat.color.set(LIVERY[mood].body);
    sides.forEach(({ mat, paint }, i) => {
      paint[mood] ??= coachSide(mood, numbers[mood][i], false, detail); // painted the first time it is needed
      mat.map = paint[mood];
      mat.needsUpdate = true;
    });
  }

  // `on` is 0 by day and 1 at night
  function setLight(on) {
    sides.forEach(({ mat }) => { mat.emissiveIntensity = on * 1.15; });
    glow = 0.15 + on * 0.85;
    lights(0);
  }

  // Passengers at the open doors, as on every long-distance train. They wave near a station.
  const leaning = [[0, -1], [2, 1], [3, -1], [5, 1]].flatMap(([c, end]) => [-1, 1].map((side) => ({ x: -33 - c * 24 + end * 10.55, side })));
  const riders = crowd(train, leaning.length, 1);
  for (const { x, side } of leaning) box(train, 0.86, 2.05, 0.03, std(0x0b0d10, { roughness: 1 }), x, 2.2, side * 1.55);
  function wave(t, waving) {
    leaning.forEach(({ x, side }, i) => riders.pose(i, { x, y: 1.16, z: side * 1.6, face: -side * Math.PI / 2, s: 0.98, wave: waving && i % 4 < 2 ? t * 6 + i : null }));
    riders.done();
  }
  wave(0, false);

  // `boost` 0..1 flashes the headlights when the horn sounds
  let glow = 1;
  function lights(boost) {
    beam.intensity = 900 * Math.max((glow - 0.15) / 0.85, boost) * (1 + boost);
    head.color.setRGB(9, 8, 6).multiplyScalar(glow + boost * 1.4);
  }

  // the light itself is not bent by the shader, so move it with the track
  function follow(side, up) {
    beam.position.set(10.3, 2.4 + up, side);
    beam.target.position.set(70, -0.5 + up, side);
  }

  return { group: train, wheels, setMood, setLight, lights, follow, wave };
}
