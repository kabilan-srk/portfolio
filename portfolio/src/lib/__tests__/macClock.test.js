import { describe, it, expect } from 'vitest';
import { formatMenuClock } from '../macClock';

describe('formatMenuClock', () => {
  it('formats like the macOS menu bar', () => {
    expect(formatMenuClock(new Date(2026, 11, 3, 21, 59))).toBe('Thu 3 Dec 9:59 PM');
  });
  it('shows midnight and noon as 12', () => {
    expect(formatMenuClock(new Date(2026, 11, 3, 0, 5))).toBe('Thu 3 Dec 12:05 AM');
    expect(formatMenuClock(new Date(2026, 11, 3, 12, 0))).toBe('Thu 3 Dec 12:00 PM');
  });
});
