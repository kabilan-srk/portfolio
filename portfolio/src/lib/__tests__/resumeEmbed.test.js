import { describe, it, expect } from 'vitest';
import { resumeEmbedUrl } from '../resumeEmbed';

describe('resumeEmbedUrl', () => {
  it('turns a Google Drive view link into its embeddable preview link', () => {
    expect(resumeEmbedUrl('https://drive.google.com/file/d/ABC_123-x/view?usp=sharing'))
      .toBe('https://drive.google.com/file/d/ABC_123-x/preview');
  });
  it('leaves any other url unchanged', () => {
    expect(resumeEmbedUrl('https://example.com/cv.pdf')).toBe('https://example.com/cv.pdf');
  });
  it('returns an empty string for a missing url', () => {
    expect(resumeEmbedUrl('')).toBe('');
    expect(resumeEmbedUrl(undefined)).toBe('');
  });
});
