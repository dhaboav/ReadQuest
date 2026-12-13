export const IMAGE_CONFIG = {
  FORMAT_NAME: '/img-data/',
  MAX_FILE_SIZE: 2 * 1024 * 1024,
  ALLOWED_TYPES: new Set<string>(['image/jpeg', 'image/png', 'image/avif']),
} as const;
