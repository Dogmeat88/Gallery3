import { Filesystem, Directory } from '@capacitor/filesystem';
import { Preferences } from '@capacitor/preferences';
import { ImageMetadata } from '../types/Image';
import { AppSettings } from '../types/Settings';
import { STORAGE_KEYS, DEFAULT_SETTINGS } from '../utils/constants';

/**
 * Storage service for image files and metadata.
 * Uses Capacitor Filesystem (Directory.Data) for images.
 * Uses Capacitor Preferences for metadata/settings.
 * 
 * CRITICAL: Directory.Data chosen over Documents/External because:
 * - Private to app (no permissions needed)
 * - Persistent across app updates
 * - Deleted on uninstall (acceptable for this use case)
 * Per research: Pitfall 5 - Wrong Directory Choice
 */
export class StorageService {
  // Image metadata operations
  
  static async saveImageMetadata(images: ImageMetadata[]): Promise<void> {
    await Preferences.set({
      key: STORAGE_KEYS.IMAGES,
      value: JSON.stringify(images)
    });
  }
  
  static async getImageMetadata(): Promise<ImageMetadata[]> {
    const { value } = await Preferences.get({ key: STORAGE_KEYS.IMAGES });
    return value ? JSON.parse(value) : [];
  }
  
  static async getImageFileUri(fileName: string): Promise<string> {
    const { uri } = await Filesystem.getUri({
      path: `images/${fileName}`,
      directory: Directory.Data
    });
    return uri;
  }
  
  static async writeImageFile(fileName: string, base64Data: string): Promise<string> {
    await Filesystem.writeFile({
      path: `images/${fileName}`,
      data: base64Data,
      directory: Directory.Data
    });
    
    return await this.getImageFileUri(fileName);
  }
  
  static async deleteImageFile(fileName: string): Promise<void> {
    await Filesystem.deleteFile({
      path: `images/${fileName}`,
      directory: Directory.Data
    });
  }
  
  // Settings operations
  
  static async saveSettings(settings: AppSettings): Promise<void> {
    await Preferences.set({
      key: STORAGE_KEYS.SETTINGS,
      value: JSON.stringify(settings)
    });
  }
  
  static async getSettings(): Promise<AppSettings> {
    const { value } = await Preferences.get({ key: STORAGE_KEYS.SETTINGS });
    if (!value) return DEFAULT_SETTINGS;
    const stored = JSON.parse(value) as AppSettings;
    // Deep-merge with defaults so new fields added after initial save are always present
    return {
      ...DEFAULT_SETTINGS,
      ...stored,
      carousel: {
        ...DEFAULT_SETTINGS.carousel,
        ...stored.carousel,
      }
    };
  }
  
  // Utility methods
  
  static async clearAllData(): Promise<void> {
    // Clear metadata
    await Preferences.remove({ key: STORAGE_KEYS.IMAGES });
    await Preferences.remove({ key: STORAGE_KEYS.SETTINGS });
    
    // Delete all image files
    // Note: Filesystem.rmdir not available in Capacitor 8, delete files individually
    const images = await this.getImageMetadata();
    for (const img of images) {
      try {
        await this.deleteImageFile(img.fileName);
      } catch (e) {
        console.warn(`Failed to delete ${img.fileName}:`, e);
      }
    }
  }
}
