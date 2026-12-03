/* global process */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// vitest runs from the app root (portfolio/)
const SRC = join(process.cwd(), 'src');

function rootTokens() {
  const css = readFileSync(join(SRC, 'index.css'), 'utf8');
  const root = css.match(/:root\s*{([^}]*)}/)[1];
  const tokens = {};
  for (const m of root.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) tokens[m[1]] = m[2].trim();
  return tokens;
}

function luminance(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function files(dir) {
  return readdirSync(dir).flatMap(name => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name === '__tests__' || name === 'assets' ? [] : files(p);
    return /\.(jsx?|css)$/.test(name) ? [p] : [];
  });
}

describe('palette tokens', () => {
  const t = rootTokens();

  it.each([
    ['text-primary', 'bg-primary'], ['text-muted', 'bg-primary'], ['accent', 'bg-primary'],
    ['text-primary', 'bg-secondary'], ['text-muted', 'bg-secondary'], ['accent', 'bg-secondary'],
    ['accent', 'bg-tertiary']
  ])('%s has contrast >= 4.5 on %s', (name, bg) => {
    expect(contrast(t[name], t[bg])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(['status-live', 'status-plan'])('%s has contrast >= 4.5 on bg-secondary (used as text)', name => {
    expect(contrast(t[name], t['bg-secondary'])).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps the brighter status-live inside the dark scope', () => {
    const css = readFileSync(join(SRC, 'index.css'), 'utf8');
    expect(css).toMatch(/\.dark-surface\s*{[^}]*--status-live:\s*#16a34a/);
  });

  it('uses the light palette', () => {
    expect(t['bg-primary'].toLowerCase()).toBe('#f6f8f7');
    expect(t['bg-secondary'].toLowerCase()).toBe('#ffffff');
    expect(t['accent'].toLowerCase()).toBe('#096b66');
  });

  it('defines display and body font tokens', () => {
    expect(t['font-display']).toContain('Bricolage Grotesque');
    expect(t['font-body']).toContain('Source Sans 3');
  });

  it('defines a dark-surface scope for the terminal, palette and toast', () => {
    const css = readFileSync(join(SRC, 'index.css'), 'utf8');
    expect(css).toMatch(/\.dark-surface\s*{[^}]*--bg-primary:\s*#15171a/);
  });

  it('has no hardcoded red left in source', () => {
    const offenders = files(SRC).filter(f => /rgba\(255, ?0, ?0|#ff0000/i.test(readFileSync(f, 'utf8')));
    expect(offenders).toEqual([]);
  });
});
