import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { LAST, STOPS } from './journey';
import RailApp from './RailApp';

// jsdom has no WebGL, so this covers the plain page visitors get when the scene cannot start.
vi.mock('./scene', () => ({ createJourney() { throw new Error('no WebGL'); } }));
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root, el;
const button = (text) => [...el.querySelectorAll('button')].find((b) => b.textContent.includes(text));

beforeEach(async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  HTMLCanvasElement.prototype.getContext = () => null;
  el = document.body.appendChild(document.createElement('div'));
  root = createRoot(el);
  await act(async () => root.render(<RailApp />));
  await act(async () => { await new Promise((done) => { setTimeout(done, 50); }); });
});
afterEach(async () => { await act(async () => root.unmount()); el.remove(); vi.restoreAllMocks(); });

it('falls back to a plain page with every station', () => {
  expect(el.querySelector('.rail').className).toContain('plain');
  expect(el.querySelectorAll('main section')).toHaveLength(LAST + 1);
  expect(el.querySelectorAll('.route button')).toHaveLength(STOPS.length);
  expect(el.querySelectorAll('h1')).toHaveLength(1);
});

it('has a quick view with everything in it', async () => {
  const sheet = el.querySelector('dialog');
  HTMLDialogElement.prototype.showModal ??= function showModal() { this.open = true; };
  await act(async () => button('Quick view').click());
  expect(sheet.open).toBe(true);
  for (const text of ['Kissflow', 'LICET', 'Terraform', 'GCE Rescue', 'Resume']) expect(sheet.textContent).toContain(text);
});

it('shows the berths of the chosen coach', async () => {
  expect(el.querySelector('.bay').textContent).toContain('Cloud Logging');
  await act(async () => button('Used at work').click());
  expect(button('Used at work').getAttribute('aria-pressed')).toBe('true');
  expect(el.querySelectorAll('.bay li:not(.vacant)')).toHaveLength(8);
});

it('opens one project at a time', async () => {
  const [gce, sound] = el.querySelectorAll('.train button[aria-expanded]');
  expect(gce.getAttribute('aria-expanded')).toBe('true');
  await act(async () => sound.click());
  expect(gce.getAttribute('aria-expanded')).toBe('false');
  expect(el.querySelector('#project-1').hidden).toBe(false);
});
