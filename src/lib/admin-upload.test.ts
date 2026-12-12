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

  it('stores achievement images under portfolio-media', () => {
    const result = resolveUploadTarget('achievementImage', {
      type: 'image/png',
      size: 2200,
      name: 'cert.png',
    });
    expect(result.publicPath).toMatch(/^\/portfolio-media\/achievement-\d+-[a-z0-9]+\.png$/);
    expect(result.fileName).toBe(result.publicPath.slice(1));
  });

  it('stores achievement link files as pdf or image', () => {
    const pdf = resolveUploadTarget('achievementLink', {
      type: 'application/pdf',
      size: 2200,
      name: 'cert.pdf',
    });
    expect(pdf.publicPath).toMatch(/\.pdf$/);

    const image = resolveUploadTarget('achievementLink', {
      type: 'image/jpeg',
      size: 2200,
      name: 'photo.jpg',
    });
    expect(image.publicPath).toMatch(/\.jpg$/);
  });
});