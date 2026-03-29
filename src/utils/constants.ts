import { AppSettings } from '../types/Settings';

export const DEFAULT_SETTINGS: AppSettings = {
  carousel: {
    speed: 5000,          // 5 seconds per requirement CRSL-02
    backgroundColor: '#ffffff',
    textColor: '#ffffff',
    fontFamily: 'sans-serif',
    fontSize: 20,
    defaultDescription: '',
    filterableMetadataKeys: [],
    rotate: true,
    resumeDelay: 0,
    allowDescriptionEdit: false
  }
};

export const FONT_OPTIONS: { label: string; value: string }[] = [
  { label: 'Sans-serif', value: 'sans-serif' },
  { label: 'Serif', value: 'serif' },
  { label: 'Monospace', value: 'monospace' },
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Courier New', value: '"Courier New", monospace' },
  { label: 'Trebuchet MS', value: '"Trebuchet MS", sans-serif' },
  { label: 'Palatino', value: '"Palatino Linotype", serif' },
];

export const STORAGE_KEYS = {
  IMAGES: 'gallery_images',
  SETTINGS: 'gallery_settings'
};

export const IMAGE_CONSTRAINTS = {
  MAX_RESOLUTION: 2048,    // Max dimension for resizing (Phase 2)
  MAX_FILE_SIZE_MB: 10,    // Max file size for upload (Phase 2)
  SUPPORTED_FORMATS: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
};
