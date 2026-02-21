import { AppSettings } from '../types/Settings';

export const DEFAULT_SETTINGS: AppSettings = {
  carousel: {
    speed: 5000,          // 5 seconds per requirement CRSL-02
    backgroundColor: '#ffffff',
    textColor: '#ffffff'
  }
};

export const STORAGE_KEYS = {
  IMAGES: 'gallery_images',
  SETTINGS: 'gallery_settings'
};

export const IMAGE_CONSTRAINTS = {
  MAX_RESOLUTION: 2048,    // Max dimension for resizing (Phase 2)
  MAX_FILE_SIZE_MB: 10,    // Max file size for upload (Phase 2)
  SUPPORTED_FORMATS: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
};
