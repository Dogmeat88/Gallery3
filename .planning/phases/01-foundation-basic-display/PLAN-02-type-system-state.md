---
wave: 2
depends_on: [PLAN-01]
files_modified:
  - src/types/Image.ts
  - src/types/Settings.ts
  - src/stores/useImageStore.ts
  - src/stores/useSettingsStore.ts
  - src/services/storageService.ts
  - src/utils/constants.ts
autonomous: auto
---

# PLAN-02: Type Definitions and State Management

**Objective:** Create TypeScript interfaces for image metadata and settings, implement Zustand stores for state management, and build storage service abstraction over Capacitor APIs.

**Why:** Establishes data architecture and state management foundation. Type-safe interfaces prevent runtime errors. Zustand stores provide global state for carousel control. Storage service abstracts Capacitor Filesystem/Preferences APIs for testability.

**Context:**
- @.planning/phases/01-foundation-basic-display/01-RESEARCH.md (lines 300-500: Architecture Patterns, Zustand examples, Storage patterns)
- @.planning/REQUIREMENTS.md (TECH-04, TECH-06, TECH-07, META-01 through META-04)

---

## Tasks

<task id="01-create-type-definitions" type="auto">
<files>
- src/types/Image.ts (created)
- src/types/Settings.ts (created)
- src/utils/constants.ts (created)
</files>

<action>
Create TypeScript interfaces for domain models and configuration:

1. Create src/types/Image.ts:
   ```typescript
   export interface ImageMetadata {
     id: string;           // Unique identifier (timestamp + random)
     name: string;         // Display name for artwork
     price: string;        // Display price (string for formatting like "$1,200")
     sold: boolean;        // Availability status
     order: number;        // Display sequence (0-indexed)
     fileName: string;     // Filename in Filesystem (e.g., "1234567890_abc123.jpg")
     uri: string;          // Capacitor file URI (file:// or capacitor://)
     createdAt: number;    // Timestamp when added
   }
   
   export interface ImageFormData {
     name: string;
     price: string;
     sold: boolean;
     order: number;
   }
   ```

2. Create src/types/Settings.ts:
   ```typescript
   export interface CarouselSettings {
     speed: number;              // Auto-advance delay in ms (default 5000)
   }
   
   export interface AppSettings {
     carousel: CarouselSettings;
   }
   ```

3. Create src/utils/constants.ts with defaults:
   ```typescript
   import { AppSettings } from '../types/Settings';
   
   export const DEFAULT_SETTINGS: AppSettings = {
     carousel: {
       speed: 5000           // 5 seconds per requirement CRSL-02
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
   ```

RATIONALE:
- ImageMetadata includes all fields needed for carousel display + metadata management (Phase 2)
- fileName separate from uri because uri includes directory prefix (Capacitor pattern)
- CarouselSettings hardcoded to 5000ms per CRSL-02 (Phase 3 will add configuration UI)
- Constants exported for consistency across app

AVOID:
- Using "any" type (loses type safety)
- Storing File objects in state (non-serializable, breaks Zustand persistence)
</action>

<verify>
- src/types/Image.ts exports ImageMetadata and ImageFormData interfaces
- src/types/Settings.ts exports CarouselSettings and AppSettings interfaces
- src/utils/constants.ts exports DEFAULT_SETTINGS, STORAGE_KEYS, IMAGE_CONSTRAINTS
- TypeScript compilation succeeds: `npm run build`
</verify>

<done>
Type-safe interfaces defined for images, settings, and constants. TypeScript compilation passes.
</done>
</task>

<task id="02-create-zustand-stores" type="auto">
<files>
- src/stores/useImageStore.ts (created)
- src/stores/useSettingsStore.ts (created)
</files>

<action>
Create Zustand stores for global state management:

1. Create src/stores/useImageStore.ts:
   ```typescript
   import { create } from 'zustand';
   import { ImageMetadata } from '../types/Image';
   
   interface ImageState {
     images: ImageMetadata[];
     currentIndex: number;
     isLoading: boolean;
     
     // Actions
     setImages: (images: ImageMetadata[]) => void;
     addImage: (image: ImageMetadata) => void;
     updateImage: (id: string, updates: Partial<ImageMetadata>) => void;
     removeImage: (id: string) => void;
     reorderImages: (fromIndex: number, toIndex: number) => void;
     setCurrentIndex: (index: number) => void;
     setLoading: (loading: boolean) => void;
   }
   
   export const useImageStore = create<ImageState>((set) => ({
     images: [],
     currentIndex: 0,
     isLoading: false,
     
     setImages: (images) => set({ images }),
     
     addImage: (image) => set((state) => ({ 
       images: [...state.images, image].sort((a, b) => a.order - b.order)
     })),
     
     updateImage: (id, updates) => set((state) => ({
       images: state.images.map(img => 
         img.id === id ? { ...img, ...updates } : img
       )
     })),
     
     removeImage: (id) => set((state) => ({
       images: state.images.filter(img => img.id !== id)
     })),
     
     reorderImages: (fromIndex, toIndex) => set((state) => {
       const newImages = [...state.images];
       const [removed] = newImages.splice(fromIndex, 1);
       newImages.splice(toIndex, 0, removed);
       
       // Update order field to match new positions
       return {
         images: newImages.map((img, idx) => ({ ...img, order: idx }))
       };
     }),
     
     setCurrentIndex: (currentIndex) => set({ currentIndex }),
     setLoading: (isLoading) => set({ isLoading }),
   }));
   ```

2. Create src/stores/useSettingsStore.ts:
   ```typescript
   import { create } from 'zustand';
   import { AppSettings } from '../types/Settings';
   import { DEFAULT_SETTINGS } from '../utils/constants';
   
   interface SettingsState {
     settings: AppSettings;
     
     // Actions
     setSettings: (settings: AppSettings) => void;
     updateCarouselSpeed: (speed: number) => void;
     resetToDefaults: () => void;
   }
   
   export const useSettingsStore = create<SettingsState>((set) => ({
     settings: DEFAULT_SETTINGS,
     
     setSettings: (settings) => set({ settings }),
     
     updateCarouselSpeed: (speed) => set((state) => ({
       settings: {
         ...state.settings,
         carousel: { ...state.settings.carousel, speed }
       }
     })),
     
     resetToDefaults: () => set({ settings: DEFAULT_SETTINGS }),
   }));
   ```

RATIONALE per research:
- Zustand simpler than Redux for this app size (5-20 images, basic settings)
- Image store manages list, current index, and CRUD operations
- Settings store manages carousel configuration
- Actions are explicit methods (better than raw setState for discoverability)
- reorderImages updates order field to maintain sort integrity

AVOID:
- Using React Context (Zustand has better performance for frequent updates)
- Storing non-serializable data (File objects, DOM nodes) in stores
</action>

<verify>
- src/stores/useImageStore.ts exports useImageStore hook
- src/stores/useSettingsStore.ts exports useSettingsStore hook
- TypeScript compilation succeeds: `npm run build`
- Can import and use stores in components: `const images = useImageStore(state => state.images)`
</verify>

<done>
Zustand stores created with typed actions for images and settings. TypeScript compilation passes.
</done>
</task>

<task id="03-create-storage-services" type="auto">
<files>
- src/services/storageService.ts (created)
</files>

<action>
Create storage service abstracting Capacitor Filesystem and Preferences APIs:

1. Create src/services/storageService.ts:
   ```typescript
   import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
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
       return value ? JSON.parse(value) : DEFAULT_SETTINGS;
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
   ```

RATIONALE per research Pattern 1 (Offline-First):
- Preferences API for metadata (survives low storage, unlike localStorage)
- Directory.Data for private persistent storage (no permissions required)
- Abstraction layer makes testing easier (can mock without Capacitor runtime)
- getImageFileUri returns Capacitor URI for displaying in <img> tags

AVOID per research Pitfall 1:
- NEVER use localStorage for metadata (cleared by OS on low storage)
- NEVER use Directory.Documents (requires permissions Android 11+)
- NEVER use Directory.Cache (can be deleted by OS anytime)
</action>

<verify>
- src/services/storageService.ts exports StorageService class
- TypeScript compilation succeeds: `npm run build`
- No Capacitor runtime errors (can test in browser with web fallbacks)
- Class has methods: saveImageMetadata, getImageMetadata, saveSettings, getSettings
</verify>

<done>
Storage service created abstracting Capacitor Filesystem and Preferences APIs with type-safe methods.
</done>
</task>

---

## Success Criteria

1. ✅ TypeScript interfaces defined for ImageMetadata, ImageFormData, AppSettings, CarouselSettings
2. ✅ Zustand stores created for image state and settings state with typed actions
3. ✅ Storage service abstracts Capacitor APIs with methods for saving/loading images and settings
4. ✅ Default constants exported (carousel speed 5000ms, pause 10000ms, effect 'fade')
5. ✅ TypeScript compilation passes with no errors

**Measurable:** `npm run build` succeeds, all stores and services are importable, types are enforced.

---

## Must-Haves (Goal-Backward)

Phase 1 goal: Working full-screen carousel displaying images with overlays.

To achieve this, we **must have:**
- ✅ ImageMetadata type (defines carousel data structure)
- ✅ CarouselSettings type (defines auto-advance speed, effects)
- ✅ useImageStore (provides image list to carousel)
- ✅ useSettingsStore (provides speed/effect configuration to carousel)
- ✅ StorageService (persists state across app restarts)

These stores and types are **required** for PLAN-03 (Carousel Implementation).

---

**Coverage:**
- TECH-04: Zustand state management ✓
- TECH-06: Filesystem API for images (abstracted in StorageService) ✓
- TECH-07: Preferences API for settings (abstracted in StorageService) ✓
- TECH-08: Offline-first architecture foundation ✓
- META-01, META-02, META-03, META-04: Metadata structure defined ✓

**Next:** PLAN-03 (Full-Screen Carousel with Overlays)
