// Renderer, sky, lights, camera and the frame loop.
import * as THREE from 'three';
import { bendPoint, straight } from './bend';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { V, breathe, random } from './core';
import { createTrain } from './train';
import { createStations } from './stations';
import { createWorld } from './world';
import { createFleet } from './fleet';
import { STAND, VIEWS, createSets } from './camera';
import { LAST, STOPS, sceneAt } from '../journey';
import { ONCOMING, bend } from '../route';
import { trainNumber, trainTime } from '../timetable';
import { LOOKS, lightAt, sunAt } from '../daylight';

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// Going back to Tiruppur the engine leads from the other end, so the front of the train is
// further down the line than on the way out. At Chennai it is a full train length away.
const lead = (p, dir) => (dir > 0 ? 0 : 60 + 176 * smooth(5, 6, p));

export async function createJourney(el, { reducedMotion = false, mood = 'night' } = {}) {
  // phones and small machines get fewer passengers, less grass and smaller textures
  const lite = innerWidth < 760 || (navigator.hardwareConcurrency || 8) <= 4;
  const renderer = new THREE.WebGLRenderer({ powerPreference: 'high-performance' });
  let ratio = Math.min(window.devicePixelRatio, lite ? 1.5 : 2);
  renderer.setPixelRatio(ratio);
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x122044, 110, 620);
  const setEnvironment = () => { scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; };
  setEnvironment();
  const camera = new THREE.PerspectiveCamera(44, innerWidth / innerHeight, 0.5, 3000);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.5, 0.45, 0.85);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  if (!lite) composer.addPass(new SMAAPass(innerWidth * ratio, innerHeight * ratio));

  const hemi = new THREE.HemisphereLight(0x8fb0ff, 0x2a2010, 1);
  const sun = new THREE.DirectionalLight(0xaecbff, 1);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(lite ? 2048 : 4096);
  sun.shadow.bias = -0.0004;
  Object.assign(sun.shadow.camera, { left: -110, right: 110, top: 60, bottom: -60, near: 1, far: 420 });
  scene.add(hemi, sun, sun.target);

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() }, amount: { value: 0 }, t: { value: 0 }, g: { value: new THREE.Color() }, s: { value: V(1, 0, 0) }, warm: { value: 0 } },
    vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 a,b,c,g,s;uniform float amount,t,warm;varying vec3 p;
      float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
      void main(){
        vec3 d=normalize(p);
        float h=clamp(d.y*2.6,0.,1.);
        vec3 col=mix(b,a,pow(h,.7));
        // the low sun warms the sky around it
        float near=max(0.,dot(normalize(d.xz+1e-5),normalize(s.xz)));
        col=mix(col,g,warm*pow(near,4.)*(1.-smoothstep(0.,.55,d.y)));
        // drifting clouds on a flat layer overhead, thinning out at the horizon
        vec2 q=d.xz/max(d.y+.12,.06)*1.1+t*.006;
        float n=0.,w=.5;for(int i=0;i<5;i++){n+=noise(q)*w;q=q*2.07+3.1;w*=.5;}
        col=mix(col,c,smoothstep(.46,.78,n)*amount*smoothstep(.02,.2,d.y));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), skyMat);
  const rnd = random(2);
  const points = [];
  for (let i = 0; i < 2800; i++) {
    const a = rnd.range(0, 6.283), y = rnd.range(0.05, 1), r = Math.sqrt(1 - y * y);
    points.push(Math.cos(a) * r * 1400, y * 1400, Math.sin(a) * r * 1400);
  }
  const stars = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(points, 3)),
    straight(new THREE.PointsMaterial({ size: 2, transparent: true, sizeAttenuation: false, color: 0xcfe0ff, fog: false })),
  );
  const orb = new THREE.Mesh(new THREE.SphereGeometry(24, 32, 16), straight(new THREE.MeshBasicMaterial({ fog: false })));
  const sunOrb = new THREE.Mesh(orb.geometry, straight(new THREE.MeshBasicMaterial({ fog: false })));
  scene.add(sky, stars, orb, sunOrb);

  await breathe();
  const world = await createWorld(scene, { lite });
  const stations = await createStations({ lite });
  stations.groups.forEach((g) => scene.add(g));
  const train = await createTrain({ lite, mood });
  scene.add(train.group);
  await breathe();

  const fleet = createFleet(scene, { lite });
  const sets = createSets(scene);

  let paused = false, touched = 0, dirty = 3, drawn = 0, lost = false, onLost = () => {};
  // The light follows the clock of the train: see daylight.js.
  const nightDir = V(-0.35, 0.55, 0.75), sunDir = V(0, 1, 0), skySun = V(0, 1, 0);
  const tone = new THREE.Color(), blend = (target, from, to, t) => target.set(from).lerp(tone.set(to), t);
  let lamps = -1, exposure = 1, minuteShown = -1;
  function daylight(minute) {
    if (minute === minuteShown) return;
    minuteShown = minute;
    const { a, b, t, dark } = lightAt(minute);
    const [m, n] = [LOOKS[a], LOOKS[b]];
    const mix = (key) => m[key] + (n[key] - m[key]) * t;
    const u = skyMat.uniforms;
    blend(u.a.value, m.high, n.high, t);
    blend(u.b.value, m.low, n.low, t);
    blend(u.c.value, m.cloudC, n.cloudC, t);
    blend(u.g.value, m.glow, n.glow, t);
    blend(scene.fog.color, m.fog, n.fog, t);
    blend(sun.color, m.sunC, n.sunC, t);
    blend(hemi.groundColor, m.ground, n.ground, t);
    u.amount.value = mix('cloud');
    u.warm.value = mix('warm');
    scene.environmentIntensity = mix('env');
    hemi.intensity = mix('hemi');
    sun.intensity = mix('sun');
    bloom.strength = mix('bloom');
    exposure = mix('exposure');
    skySun.copy(sunAt(minute)).normalize();
    u.s.value.copy(skySun);
    // the light swings from the sun to the moon while neither is strong; never quite flat on the ground
    sunDir.copy(skySun).setY(Math.max(0.22, skySun.y)).normalize().lerp(nightDir, smooth(0.6, 1, dark)).normalize();
    stars.visible = dark > 0.7;
    stars.material.opacity = smooth(0.7, 1, dark);
    orb.visible = dark > 0.9;
    orb.material.color.set(0xdfe8ff).multiplyScalar(1.4);
    sunOrb.visible = skySun.y > -0.06 && dark < 0.95;
    sunOrb.material.color.copy(sun.color).multiplyScalar(2.4);
    const on = smooth(0.3, 0.75, dark);
    if (Math.abs(on - lamps) > 0.004 || on === 0 || on === 1) {
      if (on !== lamps) [stations, train, fleet, sets].forEach((part) => part.setLight(on));
      lamps = on;
    }
    world.setLight(on, sunDir, sun.color);
  }

  // which train: the Nilagiri (night) or the Intercity (day)
  function setMood(k) {
    mood = k;
    train.setMood(k);
    minuteShown = -1;
    dirty = 3;
  }
  setMood(mood);

  // build the other trains one at a time while the visitor reads the first panel
  const kinds = [...new Set(ONCOMING.flat())];
  const builder = setInterval(() => { if (kinds.length) fleet.prepare(kinds.shift()); else clearInterval(builder); }, 900);

  const clock = new THREE.Clock();
  const off = V(0, 0, 0), aim = V(0, 0, 0);
  let p = 0, goal = 0, lastX = null, dir = 1, peak = 0, turning = 0, speed = 0, part = '', view = 'film', met = 0, idle = 0;
  let frameId = 0, listener = () => {}, onHorn = () => {};
  let flash = 0, slow = 0, frames = 0;
  const wake = () => { touched = performance.now(); dirty = 3; };

  // Look around a little with the pointer, and find the engine under it.
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  const caster = new THREE.Raycaster();
  const engineBox = new THREE.Box3();
  const overEngine = (e) => {
    caster.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), camera);
    const x = train.group.position.x, tail = x - dir * 21, { side, up } = bend(x);
    engineBox.min.set(Math.min(x, tail), up, side - 1.6);
    engineBox.max.set(Math.max(x, tail), up + 5, side + 1.6);
    return caster.ray.intersectsBox(engineBox);
  };
  const move = (e) => {
    wake();
    if (e.pointerType !== 'mouse') return;
    if (!reducedMotion) { look.tx = e.clientX / innerWidth - 0.5; look.ty = e.clientY / innerHeight - 0.5; }
    el.style.cursor = overEngine(e) ? 'pointer' : '';
  };
  const click = (e) => { if (overEngine(e)) onHorn(); };
  el.addEventListener('pointermove', move);
  el.addEventListener('click', click);

  // Lower the resolution if this machine cannot hold about 40 frames a second.
  function keepUp(seconds) {
    if (seconds > 0.5) return; // the tab was in the background
    slow += seconds;
    if (++frames < 60) return;
    if (slow / frames > 1 / 40 && ratio > 0.75) {
      ratio = Math.max(0.75, ratio * 0.8);
      renderer.setPixelRatio(ratio);
      composer.setPixelRatio(ratio);
    }
    slow = frames = 0;
  }

  // Face the other way. Done in the dark, between two shots.
  function turn(next) {
    dir = next;
    peak = goal;
    lastX = null;
    part = '';
  }

  // Send the next train down the other line.
  function meet(x, leg, ahead) {
    const kinds = ONCOMING[leg];
    if (x > STOPS[LAST].x - 480 && dir > 0) return; // the line ends at Chennai Central
    fleet.send(kinds[met++ % kinds.length], x, dir, ahead);
  }

  // Standing at a station with nothing passing, half the frames are enough; with motion off
  // or paused, none are needed until something changes. This saves the battery.
  function resting(stamp) {
    const calm = speed < 0.05 && (!fleet.busy || paused) && Math.abs(goal - p) < 1e-4 && !turning && !flash && performance.now() - touched > 1000;
    if (lost) return true;
    if (!calm) return false;
    slow = frames = 0;
    if ((reducedMotion || paused) && dirty <= 0) return true;
    return stamp - drawn < 30;
  }

  function frame(stamp = 0) {
    frameId = requestAnimationFrame(frame);
    if (resting(stamp)) return;
    drawn = stamp;
    dirty--;
    const quiet = reducedMotion || paused; // no ambient motion
    const real = clock.getDelta();
    const dt = Math.min(real, 0.05);
    keepUp(real);
    const now = clock.elapsedTime;

    // going back by a little more than a nudge of the wheel turns the train round
    peak = dir > 0 ? Math.max(peak, goal) : Math.min(peak, goal);
    if (!turning && (peak - goal) * dir > 0.07) turning = 0.5;
    if (turning) {
      const before = turning;
      turning = reducedMotion ? 0 : Math.max(0, turning - dt);
      if (before >= 0.25 && turning < 0.25) turn(-dir);
    }

    p = reducedMotion || Math.abs(goal - p) > 2 ? goal : p + (goal - p) * Math.min(1, dt * 4);
    const at = sceneAt(p);
    const x = at.x - lead(p, dir);
    const shot = at.view === 'leave' || at.view === 'arrive' ? at.view : (view === 'film' ? at.view : view);
    const cut = part !== `${at.i}${at.k}${shot}`;
    const moved = lastX === null || Math.abs(x - lastX) > 40 ? 0 : x - lastX;
    lastX = x;
    train.group.position.x = x;
    train.group.rotation.y = dir > 0 ? 0 : Math.PI;
    train.wheels.forEach((w) => { w.rotation.z -= (moved * dir) / 0.52; });
    if (!cut) speed += (Math.abs(moved) / Math.max(dt, 0.001) - speed) * Math.min(1, dt * 5);

    // camera: standing shots belong to a station, the rest to the moving train
    let fov = 44, inside = false;
    if (at.view === 'leave' || at.view === 'arrive') {
      const stop = at.view === 'leave' ? at.i : at.i + 1;
      const stand = STAND[stop];
      const home = STOPS[stop].x - lead(stop, dir);
      const gone = x - home; // how far the train is from its stopping place
      off.set(home + dir * stand.pos.x + gone * 0.22, stand.pos.y, stand.pos.z);
      aim.set(home + dir * stand.aim.x + gone * 0.62, stand.aim.y, stand.aim.z);
    } else {
      const v = VIEWS[shot];
      const u = dir > 0 ? at.u : 1 - at.u;
      const [from, to] = v.pose(u);
      const base = v.fixed ? at.mid - lead(p, dir) : x;
      off.set(base + dir * from.x, from.y, from.z);
      aim.set((shot === 'post' ? x : base) + dir * to.x, to.y, to.z);
      fov = v.fov;
      inside = Boolean(v.inside);
    }
    if (camera.aspect < 0.9 && !inside && shot !== 'wheels') { off.z *= 1.35; off.y *= 1.2; }
    sets.show(shot, off.x, dir, speed * 3.6);
    bendPoint(off);
    bendPoint(aim);
    // the coach sways, and knocks over each rail joint
    if (!quiet && inside) {
      const shake = Math.min(1, speed / 30);
      const joint = Math.max(0, 1 - ((Math.abs(x) % 13) / 1.6)) * Math.sin(Math.abs(x) * 9);
      off.y += (Math.sin(now * 7.3) * 0.006 + joint * 0.008) * shake;
      aim.y += Math.sin(now * 3.1) * 0.05 * shake;
      aim.x += Math.sin(now * 2.3) * 0.05 * shake;
    }
    look.x += (look.tx - look.x) * Math.min(1, dt * 3);
    look.y += (look.ty - look.y) * Math.min(1, dt * 3);
    camera.position.copy(off);
    const reach = off.distanceTo(aim) * 0.16;
    if (Math.abs(aim.z - off.z) > Math.abs(aim.x - off.x)) aim.x += (off.z > aim.z ? 1 : -1) * look.x * reach;
    else aim.z += (aim.x > off.x ? 1 : -1) * look.x * reach;
    aim.y -= look.y * reach * 0.5;
    camera.lookAt(aim);
    // near a phone's panel the picture is lifted; between stations it uses the whole screen
    const lift = innerWidth <= 860 && camera.aspect < 1 && (at.view === 'leave' || at.view === 'arrive');
    if (camera.fov !== fov || lifted !== lift) {
      camera.fov = fov;
      lifted = lift;
      if (lift) camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.17, innerWidth, innerHeight);
      else camera.clearViewOffset();
      camera.updateProjectionMatrix();
    }

    // trains on the other line: one is sent out as a shot starts, so it comes into view
    if (cut) {
      part = `${at.i}${at.k}${shot}`;
      if (!reducedMotion && ['door', 'windowR', 'cab', 'aerial', 'post'].includes(shot)) meet(x, at.i, shot === 'cab' ? 190 : shot === 'windowR' ? 40 : 90);
      idle = 0;
    } else if (!quiet && !fleet.busy && speed < 0.5 && (idle += dt) > 7) {
      idle = 0;
      meet(x, at.i, 380);
    }
    const passing = reducedMotion ? 0 : fleet.update(paused && speed < 0.05 ? 0 : dt, x);

    sky.position.copy(camera.position);
    stars.position.copy(camera.position);
    orb.position.set(camera.position.x + 380, 230, -1000);
    sunOrb.position.copy(camera.position).addScaledVector(skySun, 1100);
    const here = bend(x);
    const focus = inside || shot === 'wheels' ? x - dir * 40 : x - dir * 30;
    sun.target.position.set(focus, here.up, here.side);
    train.follow(here.side * dir, here.up);
    world.chunks.forEach((g) => { g.visible = Math.abs(g.userData.x - x) < 900; });
    stations.groups.forEach((g) => { g.visible = Math.abs(g.userData.x - x) < 650; });
    if (!quiet) skyMat.uniforms.t.value = now;
    world.ripple(quiet ? null : now, x);
    const time = trainTime(p, trainNumber(mood, dir), dir);
    daylight(time.minute);
    sun.position.copy(sun.target.position).addScaledVector(sunDir, 160);
    stations.update(now, p, quiet, time, speed, x, dir);
    if (!quiet) train.wave(now, speed > 0.3 && speed < 12);
    if (flash > 0) {
      flash = Math.max(0, flash - dt * 0.7);
      train.lights(flash);
    }

    // fade through dark at each cut and while the train turns round
    let light = 1;
    if (!reducedMotion) {
      const edge = Math.min(at.view === 'leave' ? 1 : at.u, at.view === 'arrive' ? 1 : 1 - at.u);
      light = Math.min(0.12 + 0.88 * smooth(0, 0.06, edge), turning ? smooth(0, 0.22, Math.abs(turning - 0.25)) : 1);
    }
    renderer.toneMappingExposure = exposure * light;

    composer.render();
    listener({ p, dir, time: time.text, speed, passing, inside, place: at.place, moving: at.view !== 'leave' && at.view !== 'arrive' });
  }
  let lifted = null;

  function resize() {
    dirty = 3;
    camera.aspect = innerWidth / innerHeight;
    lifted = null; // set again on the next frame
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    composer.setSize(innerWidth, innerHeight);
  }
  addEventListener('resize', resize);
  addEventListener('scroll', wake, { passive: true });
  // The browser can take the graphics card away. three.js rebuilds everything but the reflections.
  const canvas = renderer.domElement;
  canvas.addEventListener('webglcontextlost', () => { lost = true; onLost(true); });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; setEnvironment(); wake(); onLost(false); });
  resize();
  // prepare shaders and pictures a few at a time, so the first frames do not freeze the page
  daylight(trainTime(0, trainNumber(mood, 1), 1).minute);
  renderer.setRenderTarget(composer.renderTarget1);
  const compiled = renderer.compileAsync(scene, camera);
  renderer.setRenderTarget(null);
  await compiled;
  const maps = new Set();
  scene.traverse(({ material }) => [material].flat().forEach((m) => { if (m?.map) maps.add(m.map); if (m?.emissiveMap) maps.add(m.emissiveMap); }));
  for (const map of maps) { renderer.initTexture(map); await breathe(); }
  frame();

  return {
    setMood,
    setPaused(value) { paused = value; wake(); },
    onLost(fn) { onLost = fn; }, // the picture stopped (true) or came back (false)
    // `facing` is 1 towards Chennai, -1 towards Tiruppur; only used with `jump`
    setProgress(value, jump = false, facing = dir) {
      goal = value;
      dirty = 3;
      if (!jump) return;
      p = value;
      turning = 0;
      speed = 0;
      turn(value >= LAST ? 1 : facing);
    },
    setView(next) { view = next; wake(); },
    onFrame(fn) { listener = fn; },
    onHorn(fn) { onHorn = fn; }, // the visitor clicked the engine
    flash() { flash = 1; },
    dispose() {
      clearInterval(builder);
      cancelAnimationFrame(frameId);
      removeEventListener('resize', resize);
      removeEventListener('scroll', wake);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('click', click);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
