import path from 'node:path';

export const IMAGE_CONFIG = {
  UPLOAD_DIR: path.join(process.cwd(), 'data', 'img-data'),
  MAX_FILE_SIZE: 2 * 1024 * 1024,
  ALLOWED_TYPES: new Set<string>(['image/jpeg', 'image/png', 'image/avif']),
} as const;
