import { describe, expect, it } from 'vitest';
import { HALT, LAST, STOPS, legOf, sceneAt, stationName, trainX } from './journey';
import { LEG, ONCOMING, RIVERS, SHOTS, bend } from './route';

describe('journey', () => {
  it('stands at every station at whole numbers, and just before and after', () => {
    STOPS.forEach((s, i) => {
      expect(trainX(i)).toBeCloseTo(s.x);
      if (i) expect(trainX(i - HALT * 0.9)).toBeCloseTo(s.x);
      if (i < LAST) expect(trainX(i + HALT * 0.9)).toBeCloseTo(s.x);
    });
  });
  it('never runs backwards and stays on the line', () => {
    let last = -Infinity;
    for (let p = -0.5; p <= LAST + 0.5; p += 0.003) {
      const x = trainX(p);
      expect(x).toBeGreaterThanOrEqual(last);
      last = x;
    }
    expect(legOf(99)).toEqual({ i: LAST - 1, f: 1 });
  });
  it('gives every leg its own run of shots, with trains to meet', () => {
    const runs = SHOTS.map((leg) => leg.map(([view]) => view).join());
    expect(new Set(runs).size).toBe(LAST);
    expect(ONCOMING).toHaveLength(LAST);
    expect(sceneAt(1.42).place).toBe('the Cauvery'); // after Erode, not before it
  });
  it('keeps stations and bridges on straight, level track', () => {
    const flat = (x) => expect(bend(x)).toEqual({ side: 0, up: 0 });
    STOPS.forEach((s) => { for (let d = -200; d <= 200; d += 20) flat(s.x + d); });
    RIVERS.filter((r) => r.name !== 'Palar').forEach((r) => { flat(r.a); flat((r.a + r.b) / 2); flat(r.b); });
    expect(bend(LEG * 2 + 688).up).toBeGreaterThan(8); // the climb by Lokur
  });
  it('shows readable names', () => {
    expect(stationName(3)).toBe('Jolarpettai Junction');
    expect(stationName(6)).toBe('MGR Chennai Central');
  });
});
