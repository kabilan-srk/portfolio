/* global process */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { TRAIN_URL } from '../train';
import { buildPaletteItems } from '../paletteItems';
import { COMMANDS } from '../terminalCommands';

it('links to a page that exists and is part of the build', () => {
  const file = TRAIN_URL.slice(1);
  expect(existsSync(join(process.cwd(), file))).toBe(true);
  expect(readFileSync(join(process.cwd(), 'vite.config.js'), 'utf8')).toContain(`'${file}'`);
});

it('can be reached from the palette and the terminal', () => {
  const items = buildPaletteItems({ view: 'dashboard', projects: [] });
  expect(items.some((i) => i.id === 'train')).toBe(true);
  expect(COMMANDS).toContain('train');
});
