import { describe, it, expect } from 'vitest';
import { monthGrid } from '../calendar';

describe('monthGrid', () => {
  it('lays out December 2026 (starts on a Tuesday, 31 days) in Sunday-first weeks', () => {
    const g = monthGrid(2026, 11);
    expect(g[0]).toEqual([null, null, 1, 2, 3, 4, 5]);
    expect(g[g.length - 1]).toEqual([27, 28, 29, 30, 31, null, null]);
    expect(g.every(w => w.length === 7)).toBe(true);
  });
  it('handles a leap-year February', () => {
    const g = monthGrid(2028, 1);
    expect(g.flat().filter(Boolean).length).toBe(29);
  });
});
