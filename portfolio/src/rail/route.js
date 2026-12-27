// The line itself, shortened. Curves, rivers, climbs and places follow the real track between
// Tiruppur and Chennai Central, measured from OpenStreetMap (© OpenStreetMap contributors, ODbL)
// and SRTM heights. Each leg here is 1400 m; the real ones run from 50 to 121 km.
export const LEG = 1400;

// [leg, from, to, sideways, up] in metres. Each is a smooth swing out and back.
export const CURVES = [
  [0, 215, 1155, -30, 0], // long easy curve by Uttukuli
  [1, 215, 465, 8, 0], // the tight reverse curves out of Erode, about 600 m radius
  [1, 830, 1150, -8, 0],
  [2, 215, 530, 12, 0], // Danishpet to Lokur: one curve straight into the next
  [2, 530, 845, -12, 0],
  [2, 845, 1160, 12, 0],
  [2, 215, 1160, 0, 9], // and climbing, from about 320 m to 440 m
  [3, 215, 600, 10, 0],
  [3, 880, 1160, -6, 0],
  [4, 760, 1150, 5, 0], // nearly straight all the way to Arakkonam
  [5, 800, 980, 4, 0], // the curves past Perambur
  [5, 980, 1160, -4, 0],
].map(([leg, a, b, side, up]) => ({ a: leg * LEG + a, w: b - a, side, up }));

export const RIVERS = [
  { name: 'Cauvery', a: LEG + 470, b: LEG + 810, bridge: 'girder', bed: 'water' }, // 471 m in life
  { name: 'Palar', a: 3 * LEG + 620, b: 3 * LEG + 860, bridge: 'girder', bed: 'sand' }, // 283 m
  { name: 'Ponnai', a: 4 * LEG + 380, b: 4 * LEG + 700, bridge: 'arch', bed: 'sand' }, // built in 1865
];

// What the ride shows between stations: camera, metres from the last stop, real place.
export const SHOTS = [
  [['window', 230, 'Uttukuli'], ['post', 430, 'Vijayamangalam'], ['door', 660, 'Perundurai'], ['cab', 990, 'Erode loco shed']],
  [['cab', 220, 'the Erode curves'], ['river', 545, 'the Cauvery'], ['window', 690, 'the Cauvery'], ['door', 940, 'Kanjamalai hill']],
  [['door', 240, 'Danishpet'], ['aerial', 440, 'the Lokur climb'], ['windowR', 660, 'Bommidi'], ['cab', 900, 'Morappur']],
  [['window', 240, 'Vaniyambadi'], ['post', 440, 'Ambur'], ['river', 690, 'the Palar'], ['door', 930, 'Gudiyattam']],
  [['cab', 230, 'Tiruvalam'], ['river', 480, 'the 1865 Ponnai bridge'], ['wheels', 720, 'Mukundarayapuram'], ['windowR', 930, 'Sholinghur']],
  [['aerial', 230, 'Tiruvallur'], ['cab', 440, 'Avadi'], ['window', 660, 'Villivakkam'], ['door', 900, 'Perambur']],
];

// Trains met on the other line, by leg. Suburban trains only run near Chennai.
export const ONCOMING = [
  ['vande', 'wag9'],
  ['wag12b', 'passenger'],
  ['wag9', 'vande', 'passenger'],
  ['memu', 'wag12a'],
  ['wag12b', 'memu', 'passenger'],
  ['emu', 'vande', 'memu', 'emu'],
];

// How far the track swings (z) and climbs (y) at x.
export function bend(x) {
  let side = 0, up = 0;
  for (const c of CURVES) {
    const s = (x - c.a) / c.w;
    if (s <= 0 || s >= 1) continue;
    const k = 0.5 - 0.5 * Math.cos(s * Math.PI * 2);
    side += c.side * k;
    up += c.up * k;
  }
  return { side, up };
}
