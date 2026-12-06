import { describe, expect, it } from 'vitest';
import { resolveUploadTarget } from './admin-upload';

describe('resolveUploadTarget', () => {
  it('accepts supported profile image types', () => {
    const result = resolveUploadTarget('profileImage', {
      type: 'image/jpeg',
      size: 1200,
      name: 'photo.jpg',
    });
    expect(result.publicPath).toBe('/pintu-kumar.jpg');
    expect(result.fileName).toBe('pintu-kumar.jpg');
  });

  it('accepts resume PDFs', () => {
    const result = resolveUploadTarget('resume', {
      type: 'application/pdf',
      size: 2200,
      name: 'resume.pdf',
    });
    expect(result.publicPath).toBe('/Pintu_Kumar_Resume.pdf');
  });

  it('rejects unsupported resume types', () => {
    expect(() => resolveUploadTarget('resume', {
      type: 'image/png',
      size: 2200,
      name: 'resume.png',
    })).toThrow(/PDF/);
  });
});