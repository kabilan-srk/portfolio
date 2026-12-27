// What the light is like at each minute of the day, in Tamil Nadu in late December:
// sunrise about 06:25, sunset about 17:50. The scene blends between these looks.
const SUNRISE = 385, SUNSET = 1070;

// `dark` is 0 in full daylight and 1 at night. It switches on lamps, windows and headlights.
export const LOOKS = {
  night: { dark: 1, high: 0x040a1c, low: 0x24386a, fog: 0x122044, cloudC: 0x2c3c66, glow: 0x24386a, sunC: 0x9fbcff, ground: 0x2a2010, hemi: 1.6, sun: 1.6, exposure: 1.2, bloom: 0.55, env: 0.12, cloud: 0.22, warm: 0 },
  dawn: { dark: 0.62, high: 0x2a4a86, low: 0xe0a58c, fog: 0xb08f95, cloudC: 0xe89a80, glow: 0xffa04a, sunC: 0xffb27a, ground: 0x3a2c1c, hemi: 1.3, sun: 1.3, exposure: 1.02, bloom: 0.35, env: 0.28, cloud: 0.7, warm: 1 },
  day: { dark: 0, high: 0x2f79c4, low: 0xd9ecf7, fog: 0xc4dcea, cloudC: 0xffffff, glow: 0xfff0d0, sunC: 0xffe6c0, ground: 0x4a3f28, hemi: 1.4, sun: 2.6, exposure: 0.92, bloom: 0.1, env: 0.55, cloud: 0.85, warm: 0.15 },
  gold: { dark: 0.2, high: 0x3f6fae, low: 0xf4cf9c, fog: 0xdcbd9a, cloudC: 0xffd3a0, glow: 0xffb04e, sunC: 0xffbf74, ground: 0x4a3620, hemi: 1.15, sun: 2.5, exposure: 0.95, bloom: 0.2, env: 0.42, cloud: 0.8, warm: 0.9 },
  dusk: { dark: 0.8, high: 0x1a2c5e, low: 0xc0685a, fog: 0x5d4a66, cloudC: 0x9a5568, glow: 0xff7436, sunC: 0xd99a9a, ground: 0x2e2218, hemi: 1.35, sun: 1.0, exposure: 1.08, bloom: 0.45, env: 0.2, cloud: 0.6, warm: 1 },
};
const KEYS = [[0, 'night'], [300, 'night'], [370, 'dawn'], [430, 'day'], [980, 'day'], [1050, 'gold'], [1100, 'dusk'], [1160, 'night'], [1440, 'night']];

// The two looks either side of this minute, and how far we are from one to the other.
export function lightAt(minute) {
  const m = ((minute % 1440) + 1440) % 1440;
  const k = Math.max(1, KEYS.findIndex(([at]) => at > m));
  const [from, a] = KEYS[k - 1], [to, b] = KEYS[k];
  const t = (m - from) / (to - from);
  return { a, b, t, dark: LOOKS[a].dark + (LOOKS[b].dark - LOOKS[a].dark) * t };
}

// Direction to the sun. Chennai is east of Tiruppur (+x), and in winter the sun keeps to the south (+z).
export function sunAt(minute) {
  const a = ((minute - SUNRISE) / (SUNSET - SUNRISE)) * Math.PI;
  return { x: Math.cos(a), y: Math.sin(a) * 0.85, z: 0.35 + 0.25 * Math.max(0, Math.sin(a)) };
}
