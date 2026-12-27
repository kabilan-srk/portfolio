import { expect, it } from 'vitest';
import { LAST, STOPS } from './journey';
import { TIMES, halt, trainTime } from './timetable';

const both = [['12672', 1], ['12671', -1], ['12680', 1], ['12679', -1]];

it('shows the scheduled times on arrival and departure, in each direction', () => {
  for (const [number, dir] of both) {
    STOPS.forEach((s, i) => {
      const [arrive, depart] = halt(number, i) ?? [];
      const before = i - dir * 0.03, after = i + dir * 0.03;
      if (arrive && before >= 0 && before <= LAST) expect(trainTime(before, number, dir).text).toBe(arrive);
      if (depart && after >= 0 && after <= LAST) expect(trainTime(after, number, dir).text).toBe(depart);
    });
  }
});

it('never runs back in time, through midnight too', () => {
  for (const [number, dir] of both) {
    let last = null;
    for (let n = 0; n <= 600; n++) {
      const p = (dir > 0 ? n : 600 - n) / 100;
      const { h, m } = trainTime(p, number, dir);
      const now = h * 60 + m;
      if (last !== null) expect((now - last + 1440) % 1440).toBeLessThan(30);
      last = now;
    }
  }
});

it('does not claim a Jolarpettai stop for the Nilagiri', () => {
  expect(halt('12672', 3)).toBeNull();
  expect(halt('12671', 3)).toBeNull();
  expect(Object.keys(TIMES)).toHaveLength(4);
});
