// The stops, and how scroll position maps to where the train is.
import { LEG, SHOTS } from './route';

export const STOPS = [
  { code: 'TUP', names: ['திருப்பூர்', 'TIRUPPUR', 'तिरुप्पूर'] },
  { code: 'ED', names: ['ஈரோடு', 'ERODE JUNCTION', 'ईरोड'] },
  { code: 'SA', names: ['சேலம்', 'SALEM JUNCTION', 'सेलम'] },
  { code: 'JTJ', names: ['ஜோலார்பேட்டை', 'JOLARPETTAI JN', 'जोलारपेट्टै'] },
  { code: 'KPD', names: ['காட்பாடி', 'KATPADI JUNCTION', 'काटपाडी'] },
  { code: 'AJJ', names: ['அரக்கோணம்', 'ARAKKONAM JN', 'अरक्कोणम'] },
  { code: 'MAS', names: ['சென்னை சென்ட்ரல்', 'MGR CHENNAI CENTRAL', 'चेन्नै सेंट्रल'] },
].map((s, i) => ({ ...s, x: i * LEG }));
// What a visitor finds at each stop.
export const SECTIONS = ['Start', 'About', 'LICET', 'Kissflow', 'Skills', 'Projects', 'Contact'];
// `back` is the number of the same train from Chennai.
export const TRAINS = {
  night: { number: '12672', back: '12671', name: 'Nilagiri SF Express', label: 'Nilagiri night' },
  day: { number: '12680', back: '12679', name: 'Intercity SF Express', label: 'Intercity day' },
};
export const LAST = STOPS.length - 1;
export const HALT = 0.06; // share of each leg, at both ends, where the train stands still
const CRUISE = 105; // metres covered in one shot, about 110 km/h at the speed the buttons ride
const PARTS = SHOTS[0].length + 2; // pull out, the shots, pull in

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function legOf(p) {
  const q = clamp(p, 0, LAST);
  const i = Math.min(LAST - 1, Math.floor(q));
  return { i, f: q - i };
}

// A ride is a film: the train pulls out, a few stretches of line are shown at true speed,
// and it pulls in. The line between those stretches is cut. Returns the leg, the part of it,
// how far through that part we are, and the place where the train is.
export function sceneAt(p) {
  const { i, f } = legOf(p);
  const t = clamp((f - HALT) / (1 - 2 * HALT), 0, 1) * PARTS;
  const k = Math.min(PARTS - 1, Math.floor(t));
  const u = t - k;
  const start = STOPS[i].x;
  if (k === 0) return { i, k, u, view: 'leave', x: start + 60 * u * u, place: null };
  if (k === PARTS - 1) return { i, k, u, view: 'arrive', x: start + LEG - 95 * (1 - u) ** 2, place: null };
  const [view, from, place] = SHOTS[i][k - 1];
  return { i, k, u, view, x: start + from + CRUISE * u, mid: start + from + CRUISE / 2, place };
}

export const trainX = (p) => sceneAt(p).x;

// 'TIRUPPUR' -> 'Tiruppur', 'MGR CHENNAI CENTRAL' -> 'MGR Chennai Central'
export const stationName = (i) => STOPS[i].names[1]
  .replace(/\bJN$/, 'JUNCTION')
  .replace(/\w+/g, (w) => (w === 'MGR' ? w : w[0] + w.slice(1).toLowerCase()));
