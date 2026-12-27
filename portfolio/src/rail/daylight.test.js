import { expect, it } from 'vitest';
import { lightAt, sunAt } from './daylight';
import { trainTime } from './timetable';

const darkAt = (p, number, dir) => lightAt(trainTime(p, number, dir).minute).dark;

it('gives each train the light of its own timetable', () => {
  expect(darkAt(0, '12672', 1)).toBe(1); // leaves Tiruppur at 23:10
  expect(darkAt(6, '12672', 1)).toBeLessThan(0.6); // reaches Chennai at 06:25, at sunrise
  expect(darkAt(6, '12680', 1)).toBe(0); // 13:45
  expect(darkAt(6, '12679', -1)).toBe(0); // leaves Chennai at 14:30
  expect(darkAt(0, '12679', -1)).toBe(1); // reaches Tiruppur at 20:58
});

it('blends without jumps, through midnight too', () => {
  for (let m = 0; m < 1440; m++) expect(Math.abs(lightAt(m + 1).dark - lightAt(m).dark)).toBeLessThan(0.02);
});

it('moves the sun from Chennai\'s side to Tiruppur\'s side', () => {
  expect(sunAt(400).x).toBeGreaterThan(0.9);
  expect(sunAt(1050).x).toBeLessThan(-0.9);
  expect(sunAt(727).y).toBeGreaterThan(0.8);
});
