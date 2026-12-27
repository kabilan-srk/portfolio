// Scheduled [arrival, departure] of each train at our stops, Indian time. Trains keep different
// times in each direction, so each number has its own table. A missing stop means no halt there.
import { HALT, LAST, STOPS, TRAINS, legOf } from './journey';

// Checked on 27 December 2026 against ConfirmTkt, RailYatri and RailRadar. For 12672 at Katpadi and
// Arakkonam sites disagree (03:53 and 04:43); the ones with 2026 dates give the times used here.
export const TIMES = {
  12672: { TUP: ['23:05', '23:10'], ED: ['00:00', '00:05'], SA: ['00:57', '01:00'], KPD: ['04:08', '04:10'], AJJ: ['04:53', '04:55'], MAS: ['06:25', null] },
  12671: { MAS: [null, '21:05'], AJJ: ['22:03', '22:05'], KPD: ['22:53', '22:55'], SA: ['01:47', '01:50'], ED: ['02:55', '03:00'], TUP: ['03:43', '03:45'] },
  12680: { TUP: ['07:03', '07:05'], ED: ['07:45', '07:50'], SA: ['08:42', '08:45'], JTJ: ['10:33', '10:35'], KPD: ['11:38', '11:40'], AJJ: ['12:28', '12:30'], MAS: ['13:45', null] },
  12679: { MAS: [null, '14:30'], AJJ: ['15:23', '15:25'], KPD: ['16:13', '16:15'], JTJ: ['17:28', '17:30'], SA: ['19:12', '19:15'], ED: ['20:10', '20:15'], TUP: ['20:58', '21:00'] },
};
const KM = [0, 50, 117, 238, 322, 384, 453]; // along the line from Tiruppur, to place a stop that is passed

export const trainNumber = (mood, dir) => (dir > 0 ? TRAINS[mood].number : TRAINS[mood].back);
export const halt = (number, i) => TIMES[number][STOPS[i].code] ?? null;

const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

// Arrival and departure at every stop as minutes that keep counting past midnight,
// with an estimate, by distance, where the train passes without stopping.
const plans = {};
function plan(number, dir) {
  if (plans[number]) return plans[number];
  const order = STOPS.map((_, i) => (dir > 0 ? i : LAST - i));
  const out = [];
  let last = -1;
  const next = (t) => { let m = minutes(t); while (m < last) m += 1440; last = m; return m; };
  for (const i of order) {
    const h = halt(number, i);
    if (h) { const a = h[0] && next(h[0]), d = h[1] && next(h[1]); out[i] = [a ?? d, d ?? a]; }
  }
  for (const i of order) {
    if (out[i]) continue;
    const a = out[i - dir][1], b = out[i + dir][0];
    const t = a + ((b - a) * (KM[i] - KM[i - dir])) / (KM[i + dir] - KM[i - dir]);
    out[i] = [t, t];
  }
  return (plans[number] = out);
}

// The time on the train's own journey at position p.
export function trainTime(p, number, dir) {
  const times = plan(number, dir);
  const { i, f } = legOf(p);
  const [low, high] = [times[i], times[i + 1]];
  let t;
  if (dir > 0) {
    if (f < HALT) t = low[1];
    else if (f > 1 - HALT) t = high[0];
    else t = low[1] + ((high[0] - low[1]) * (f - HALT)) / (1 - 2 * HALT);
  } else if (f > 1 - HALT) t = high[1];
  else if (f < HALT) t = low[0];
  else t = high[1] + ((low[0] - high[1]) * (1 - HALT - f)) / (1 - 2 * HALT);
  const total = Math.floor(t + 1e-6) % 1440;
  const h = Math.floor(total / 60), m = total % 60;
  return { h, m, minute: ((t % 1440) + 1440) % 1440, text: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}` };
}
