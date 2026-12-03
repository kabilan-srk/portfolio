import { describe, it, expect } from 'vitest';
import { buildSearchUrl } from '../searchUrl';

describe('buildSearchUrl', () => {
  it('builds a google search url with the query encoded', () => {
    expect(buildSearchUrl('sre & gcp')).toBe('https://www.google.com/search?q=sre%20%26%20gcp');
  });
  it('trims and returns null for blank input', () => {
    expect(buildSearchUrl('   ')).toBeNull();
    expect(buildSearchUrl('')).toBeNull();
    expect(buildSearchUrl('  kabilan ')).toBe('https://www.google.com/search?q=kabilan');
  });
});
