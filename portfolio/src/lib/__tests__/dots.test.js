import { describe, it, expect } from 'vitest';
import { createDots, stepDots, linkPairs } from '../dots';

// small seeded generator so the tests are deterministic
function seeded(seed) {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}

describe('createDots', () => {
  it('returns the requested count inside bounds', () => {
    const dots = createDots(28, 800, 600, seeded(7));
    expect(dots).toHaveLength(28);
    for (const d of dots) {
      expect(d.x).toBeGreaterThanOrEqual(0);
      expect(d.x).toBeLessThanOrEqual(800);
      expect(d.y).toBeGreaterThanOrEqual(0);
      expect(d.y).toBeLessThanOrEqual(600);
      expect(d.r).toBeGreaterThan(0);
    }
  });
});

describe('stepDots', () => {
  it('keeps every dot inside bounds after 1000 steps', () => {
    const dots = createDots(28, 320, 200, seeded(3));
    for (let i = 0; i < 1000; i++) stepDots(dots, 320, 200);
    for (const d of dots) {
      expect(d.x).toBeGreaterThanOrEqual(0);
      expect(d.x).toBeLessThanOrEqual(320);
      expect(d.y).toBeGreaterThanOrEqual(0);
      expect(d.y).toBeLessThanOrEqual(200);
    }
  });
});

describe('linkPairs', () => {
  it('returns only pairs within maxDist', () => {
    const dots = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 100, y: 100 }];
    expect(linkPairs(dots, 20)).toEqual([[0, 1]]);
  });

  it('returns nothing for zero or one dot', () => {
    expect(linkPairs([], 50)).toEqual([]);
    expect(linkPairs([{ x: 1, y: 1 }], 50)).toEqual([]);
  });
});
