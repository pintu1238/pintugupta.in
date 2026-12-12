export const PROFILE_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const RESUME_MAX_BYTES = 10 * 1024 * 1024;
export const ACHIEVEMENT_MEDIA_MAX_BYTES = 10 * 1024 * 1024;

export type UploadField = 'profileImage' | 'resume' | 'achievementImage' | 'achievementLink';

export type UploadTarget = {
  field: UploadField;
  publicPath: string;
  fileName: string;
};

function extensionForImage(mimeType: string) {
  switch (mimeType) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    default:
      return null;
  }
}

function uniquePortfolioMediaPath(extension: string) {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const fileName = `portfolio-media/achievement-${suffix}.${extension}`;
  return { fileName, publicPath: `/${fileName}` };
}

function resolveAchievementImage(field: 'achievementImage' | 'achievementLink', file: Pick<File, 'type' | 'size' | 'name'>): UploadTarget {
  if (file.size > ACHIEVEMENT_MEDIA_MAX_BYTES) {
    throw new Error('File must be 10 MB or smaller.');
  }
  if (field === 'achievementImage') {
    const extension = extensionForImage(file.type);
    if (!extension) {
      throw new Error('Achievement image must be a JPG, PNG, or WEBP file.');
    }
    const target = uniquePortfolioMediaPath(extension);
    return { field, publicPath: target.publicPath, fileName: target.fileName };
  }
  const extension = file.type === 'application/pdf' ? 'pdf' : extensionForImage(file.type);
  if (!extension) {
    throw new Error('Link file must be a PDF or an image (JPG, PNG, WEBP).');
  }
  const target = uniquePortfolioMediaPath(extension);
  return { field, publicPath: target.publicPath, fileName: target.fileName };
}

export function resolveUploadTarget(field: string, file: Pick<File, 'type' | 'size' | 'name'>): UploadTarget {
  if (field === 'profileImage') {
    const extension = extensionForImage(file.type);
    if (!extension) {
      throw new Error('Profile image must be a JPG, PNG, or WEBP file.');
    }
    if (file.size > PROFILE_IMAGE_MAX_BYTES) {
      throw new Error('Profile image must be 5 MB or smaller.');
    }
    const fileName = `pintu-kumar.${extension}`;
    return { field, publicPath: `/${fileName}`, fileName };
  }

  if (field === 'resume') {
    if (file.type !== 'application/pdf') {
      throw new Error('Resume must be a PDF file.');
    }
    if (file.size > RESUME_MAX_BYTES) {
      throw new Error('Resume must be 10 MB or smaller.');
    }
    return { field, publicPath: '/Pintu_Kumar_Resume.pdf', fileName: 'Pintu_Kumar_Resume.pdf' };
  }

  if (field === 'achievementImage' || field === 'achievementLink') {
    return resolveAchievementImage(field, file);
  }

  throw new Error('Unsupported upload field.');
}