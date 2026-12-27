// Everything is modelled along a straight line. This bends the whole world, track, trains and
// land together, by moving each point sideways and up according to its x. It patches three.js's
// shared shader code, so it must be imported before any material is compiled.
import * as THREE from 'three';
import { CURVES, bend } from '../route';

const f = (n) => n.toFixed(3);
const glsl = `
#ifndef STRAIGHT
vec3 bendWorld(vec3 w) {
  float s, k;
  ${CURVES.map((c) => `s = (w.x - ${f(c.a)}) / ${f(c.w)};
  if (s > 0. && s < 1.) { k = .5 - .5 * cos(s * 6.2831853); w.z += k * ${f(c.side)}; w.y += k * ${f(c.up)}; }`).join('\n  ')}
  return w;
}
#else
vec3 bendWorld(vec3 w) { return w; }
#endif
`;
const chunk = THREE.ShaderChunk;
const patch = (name, from, to) => {
  if (!chunk[name].includes(from)) throw new Error(`three.js changed ${name}`);
  chunk[name] = chunk[name].replace(from, to);
};
if (!chunk.common.includes('bendWorld')) {
  chunk.common += glsl;
  patch('project_vertex', 'mvPosition = modelViewMatrix * mvPosition;', 'mvPosition = modelMatrix * mvPosition;\nmvPosition.xyz = bendWorld(mvPosition.xyz);\nmvPosition = viewMatrix * mvPosition;');
  patch('worldpos_vertex', 'worldPosition = modelMatrix * worldPosition;', 'worldPosition = modelMatrix * worldPosition;\nworldPosition.xyz = bendWorld(worldPosition.xyz);');

  // Culling happens on the CPU, so it has to know about the bend too.
  const inside = THREE.Frustum.prototype.intersectsSphere;
  const moved = new THREE.Sphere();
  THREE.Frustum.prototype.intersectsSphere = function intersectsSphere(sphere) {
    const { side, up } = bend(sphere.center.x);
    moved.copy(sphere);
    moved.center.z += side;
    moved.center.y += up;
    moved.radius = sphere.radius * 1.2 + 1;
    return inside.call(this, moved);
  };
}

// For things that are not part of the land, such as the stars.
export function straight(material) {
  material.defines = { ...material.defines, STRAIGHT: '' };
  return material;
}

export function bendPoint(v) {
  const { side, up } = bend(v.x);
  v.z += side;
  v.y += up;
  return v;
}
