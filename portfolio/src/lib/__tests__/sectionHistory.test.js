import { describe, it, expect } from 'vitest';
import { createHistory, visit, back, forward, canBack, canForward, current } from '../sectionHistory';

describe('sectionHistory', () => {
  it('starts on home with nothing to go back or forward to', () => {
    const h = createHistory('home');
    expect(current(h)).toBe('home');
    expect(canBack(h)).toBe(false);
    expect(canForward(h)).toBe(false);
  });

  it('records visits and walks back and forward', () => {
    let h = visit(visit(createHistory('home'), 'projects'), 'skills');
    expect(current(h)).toBe('skills');
    h = back(h);
    expect(current(h)).toBe('projects');
    expect(canForward(h)).toBe(true);
    h = forward(h);
    expect(current(h)).toBe('skills');
    expect(canForward(h)).toBe(false);
  });

  it('ignores a visit to the section already shown', () => {
    const h = visit(createHistory('home'), 'home');
    expect(canBack(h)).toBe(false);
  });

  it('drops the forward entries when visiting after going back', () => {
    let h = visit(visit(createHistory('home'), 'projects'), 'skills');
    h = back(h);
    h = visit(h, 'contact');
    expect(current(h)).toBe('contact');
    expect(canForward(h)).toBe(false);
    expect(current(back(h))).toBe('projects');
  });

  it('stays put at either end', () => {
    const h = createHistory('home');
    expect(current(back(h))).toBe('home');
    expect(current(forward(h))).toBe('home');
  });
});
