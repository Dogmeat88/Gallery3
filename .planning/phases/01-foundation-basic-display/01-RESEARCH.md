# Phase 1: Foundation & Basic Display - Research

**Researched:** 2026-02-09  
**Domain:** Ionic React + Capacitor + Swiper mobile gallery app  
**Confidence:** HIGH

## Summary

Phase 1 establishes the technical foundation and delivers a working full-screen carousel displaying images with metadata overlays. The phase focuses on project scaffolding, core dependency integration, and Android-specific platform configuration for immersive display.

This phase implements 17 requirements spanning project setup (Ionic React 8.x + Capacitor 8.x + Vite 7.x), state management (Zustand 5.x), carousel implementation (Swiper 12.x), storage APIs (Filesystem + Preferences), and Android display configuration (portrait lock, status bar hiding, screen timeout prevention).

**Primary recommendation:** Follow official Ionic React + Capacitor scaffold patterns, use Directory.Data for image storage, configure Android orientation/status bar in AndroidManifest.xml (not CSS), and implement Swiper with virtual slides from the start to avoid memory issues.

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Ionic React | 8.7.17 | Mobile UI framework | Industry standard for hybrid Android apps. Provides native-like Material Design components optimized for Android. Active monthly releases, verified current as of Jan 2026. Better than React Native for web-first teams. |
| Capacitor | 8.0.2 | Native runtime bridge | Official web-to-native bridge. Version 8 (Jan 2026) brings improved SystemBars handling for Android, minSdkVersion 24, AGP 9.0 support. Only modern alternative (Cordova deprecated). |
| React | 19.2.4 | UI framework | Latest stable with Concurrent features and automatic batching. React 19 brings performance improvements critical for image-heavy apps. Official framework for Ionic React. |
| TypeScript | 5.9.3 | Type system | Compile-time safety for Capacitor plugin APIs and complex state. Version 5.9+ has improved JSX handling and React 19 compatibility. |
| Vite | 7.3.1 | Build tool & dev server | Fast HMR and optimized builds. Official Ionic recommendation replacing Webpack. Version 7+ has native TypeScript support and better mobile optimization. |
| Swiper | 12.1.0 | Touch carousel | PRIMARY carousel solution. Official Ionic recommendation since ion-slides deprecated in v6. Best mobile gesture handling. Version 12+ has SVG icons, improved autoplay, and better mobile gestures. |
| Zustand | 5.0.11 | State management | Lightweight state for image metadata, carousel settings, and UI state. Simpler than Redux for this app size (5-20 images, simple settings). Version 5+ has middleware improvements and React 19 compatibility. |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @capacitor/filesystem | 8.0.0 | File system access | REQUIRED - Store images in Directory.Data. Capacitor 8 compatible. |
| @capacitor/preferences | 8.0.0 | Local key-value storage | REQUIRED - Store settings and image metadata. Replaces deprecated Storage plugin. |
| @capacitor/screen-orientation | 8.0.0 | Orientation lock | REQUIRED - Lock app to portrait mode. Android + iOS support. |
| @capacitor/status-bar | 8.0.0 | Status bar styling | REQUIRED - Hide status bar for full-screen immersive display. |
| @capacitor/splash-screen | 8.0.0 | Splash screen | REQUIRED - Native splash screen during app launch. |
| @ionic/pwa-elements | Latest | Web camera/photo UI | REQUIRED - Web-based camera interface for browser testing fallback. |
| Vitest | 4.0.18 | Unit testing | Fast Vite-native test runner. Use with @testing-library/react for component tests. |
| @capawesome/keep-awake (community) | Latest | Screen timeout prevention | REQUIRED Phase 1 - Prevents screen sleep during slideshow. Community plugin, stable and maintained. |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Ionic React | React Native | React Native offers deeper native integration and custom native modules, but overkill for this web-first team and offline-only app. Ionic simpler for hybrid apps. |
| Capacitor | Cordova | NEVER use Cordova in 2026. Deprecated, abandoned plugins, worse performance, no modern tooling. |
| Swiper | React Slick / Embla Carousel | Alternatives viable only if Swiper lacks specific behavior. Swiper is standard for Ionic and has best mobile touch handling. |
| Zustand | Redux Toolkit | Redux only for very large apps (>20 complex features). Overkill for this 5-screen app. |
| Zustand | Jotai | Jotai viable for atomic state or complex derived state. Zustand simpler for this use case. |

**Installation:**
```bash
# Create project with Ionic CLI
ionic start gallery-app blank --type=react --capacitor

# Core Capacitor plugins (official)
npm install @capacitor/filesystem @capacitor/preferences \
  @capacitor/screen-orientation @capacitor/status-bar @capacitor/splash-screen

# UI and state management
npm install swiper zustand @ionic/pwa-elements

# Community plugin for keep-awake
npm install @capawesome/capacitor-keep-awake

# Dev dependencies
npm install -D vitest @testing-library/react @testing-library/user-event \
  @vitest/ui @types/node

# Add Android platform
npx cap add android
```

## Architecture Patterns

### Recommended Project Structure

```
src/
├── pages/                 # Page components (routed views)
│   ├── MainPage.tsx       # Full-screen carousel view
│   └── SettingsPage.tsx   # Settings and image management
├── components/            # Reusable UI components
│   ├── Carousel.tsx       # Swiper wrapper with auto-advance
│   ├── ImageUploader.tsx  # File picker integration
│   └── ImageEditor.tsx    # Metadata editor (name, price, sold)
├── services/              # Business logic & Capacitor integration
│   ├── imageService.ts    # Image CRUD, file management
│   ├── settingsService.ts # App configuration persistence
│   └── storageService.ts  # Storage abstraction
├── stores/                # Zustand stores
│   ├── useImageStore.ts   # Image metadata state
│   └── useSettingsStore.ts# Settings state (speed, effects)
├── hooks/                 # Custom React hooks
│   ├── useGallery.ts      # Gallery operations
│   ├── useSettings.ts     # Settings operations
│   └── useCarousel.ts     # Carousel control (pause, resume)
├── types/                 # TypeScript interfaces
│   ├── Image.ts           # Image metadata interface
│   └── Settings.ts        # Settings interface
├── utils/                 # Helper functions
│   ├── imageUtils.ts      # Image format validation, resizing
│   └── constants.ts       # Default values, enums
└── App.tsx                # Root component with IonReactRouter
```

**Structure Rationale:**
- **pages/**: Clean separation between routed views. Ionic React uses IonPage components directly mapped to routes.
- **services/**: Centralized Capacitor API calls. Services abstract native functionality from React components, making testing easier.
- **stores/**: Zustand stores for global state. Lightweight alternative to Redux/Context for this app size.
- **hooks/**: Reusable stateful logic. Keeps components lean by extracting data operations.

### Pattern 1: Offline-First with Local Storage

**What:** All data stored locally first; no remote sync required for MVP.  
**When to use:** Gallery app for offline display (no internet at art galleries).  
**Trade-offs:**
- ✅ Instant app performance, no loading states
- ✅ Works completely offline
- ⚠️ Limited by device storage
- ⚠️ No backup/sync without additional work

**Example:**
```typescript
// Source: Official Capacitor Filesystem + Preferences API docs
// imageService.ts
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Preferences } from '@capacitor/preferences';

export class ImageService {
  private static IMAGES_KEY = 'gallery_images';
  
  async saveImage(file: File, metadata: ImageMetadata): Promise<string> {
    // Save file to filesystem (Directory.Data for private, persistent storage)
    const fileName = `${Date.now()}_${file.name}`;
    const base64Data = await this.fileToBase64(file);
    
    await Filesystem.writeFile({
      path: `images/${fileName}`,
      data: base64Data,
      directory: Directory.Data  // CRITICAL: Use Data, not Documents/External
    });
    
    // Save metadata to Preferences
    const images = await this.getImageMetadata();
    images.push({ ...metadata, fileName, uri: `images/${fileName}` });
    await Preferences.set({
      key: ImageService.IMAGES_KEY,
      value: JSON.stringify(images)
    });
    
    return fileName;
  }
  
  async getImageMetadata(): Promise<ImageMetadata[]> {
    const { value } = await Preferences.get({ key: ImageService.IMAGES_KEY });
    return value ? JSON.parse(value) : [];
  }
}
```

### Pattern 2: Swiper for Full-Screen Carousel

**What:** Swiper library provides gesture-based carousel with autoplay.  
**When to use:** Full-screen image slideshows with swipe gestures.  
**Trade-offs:**
- ✅ Battle-tested, mobile-optimized
- ✅ Rich feature set (effects, autoplay, gestures)
- ✅ Ionic-compatible
- ⚠️ 40KB+ bundle size

**Example:**
```typescript
// Source: Official Swiper React docs
// Carousel.tsx
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-fade';

export const Carousel: React.FC<CarouselProps> = ({ images, speed, effect }) => {
  const [swiperInstance, setSwiperInstance] = useState<any>(null);
  
  const handleSlideChange = () => {
    // Pause autoplay after manual swipe (spec requirement)
    if (swiperInstance?.autoplay?.running) {
      swiperInstance.autoplay.stop();
      setTimeout(() => swiperInstance.autoplay.start(), 10000); // Default 10s pause
    }
  };
  
  return (
    <Swiper
      modules={[Autoplay, EffectFade]}
      effect={effect}
      autoplay={{ delay: speed, disableOnInteraction: false }}
      virtual={true}  // CRITICAL: Enable virtual slides to avoid loading all images
      onSwiper={setSwiperInstance}
      onSlideChange={handleSlideChange}
    >
      {images.map(img => (
        <SwiperSlide key={img.id} virtualIndex={img.id}>
          <img src={img.uri} alt={img.name} />
          <div className="overlay">
            <h2>{img.name}</h2>
            <p>{img.price}</p>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
};
```

### Pattern 3: Android Platform Configuration

**What:** Configure Android-specific display behavior in AndroidManifest.xml.  
**When to use:** Portrait lock, status bar hiding, immersive mode.  
**Trade-offs:**
- ✅ Native platform integration, reliable
- ✅ Works even before React loads
- ⚠️ Requires Android platform knowledge
- ⚠️ Different approach for iOS (Capacitor plugins)

**Example:**
```xml
<!-- Source: Official Android Developer docs + Capacitor Android docs -->
<!-- android/app/src/main/AndroidManifest.xml -->
<application>
  <activity
    android:name="com.gallerygsd.MainActivity"
    android:screenOrientation="portrait"
    android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale"
    android:theme="@style/AppTheme.NoActionBarLaunch">
  </activity>
</application>

<!-- android/app/src/main/res/values/styles.xml -->
<style name="AppTheme.NoActionBarLaunch" parent="AppTheme.NoActionBar">
  <item name="android:windowFullscreen">true</item>
  <item name="android:windowLayoutInDisplayCutoutMode">shortEdges</item>
</style>

<!-- OPTIONAL: Enable largeHeap for image-heavy apps (up to 512MB) -->
<!-- android/app/src/main/AndroidManifest.xml -->
<application
  android:largeHeap="true">
```

**Then configure status bar at runtime:**
```typescript
// Source: Official Capacitor StatusBar plugin docs
// App.tsx or MainPage.tsx
import { StatusBar, Style } from '@capacitor/status-bar';
import { KeepAwake } from '@capawesome/capacitor-keep-awake';

useEffect(() => {
  // Hide status bar for immersive full-screen
  StatusBar.hide();
  
  // Prevent screen timeout during slideshow
  KeepAwake.keepAwake();
  
  return () => {
    StatusBar.show();
    KeepAwake.allowSleep();
  };
}, []);
```

### Pattern 4: Zustand State Management

**What:** Lightweight state management without Redux boilerplate.  
**When to use:** Global state for settings, image list, carousel control.  
**Trade-offs:**
- ✅ Simpler API than Redux
- ✅ No context provider wrapping needed
- ✅ Built-in DevTools support
- ⚠️ Less structured than Redux (can lead to scattered state)

**Example:**
```typescript
// Source: Official Zustand docs
// stores/useImageStore.ts
import { create } from 'zustand';

interface ImageState {
  images: ImageMetadata[];
  currentIndex: number;
  setImages: (images: ImageMetadata[]) => void;
  addImage: (image: ImageMetadata) => void;
  removeImage: (id: string) => void;
  setCurrentIndex: (index: number) => void;
}

export const useImageStore = create<ImageState>((set) => ({
  images: [],
  currentIndex: 0,
  setImages: (images) => set({ images }),
  addImage: (image) => set((state) => ({ 
    images: [...state.images, image] 
  })),
  removeImage: (id) => set((state) => ({ 
    images: state.images.filter(img => img.id !== id) 
  })),
  setCurrentIndex: (index) => set({ currentIndex: index }),
}));
```

### Anti-Patterns to Avoid

- **Using ion-slides (deprecated):** Deprecated in Ionic 6 (2021), will be removed. Use Swiper.js directly.
- **LocalStorage/IndexedDB for user data:** OS reclaims WebView storage when device runs low on space. Use Capacitor Preferences API.
- **CSS-only orientation lock:** Android orientation controlled by AndroidManifest.xml. CSS transforms cause layout issues.
- **Directory.Documents or External storage:** Requires permissions on Android 11+, accessible by other apps. Use Directory.Data.
- **Loading all images at once:** Causes memory issues (50MB per full-res image). Use Swiper virtual slides.
- **Custom gesture detection:** Conflicts with Swiper touch handling. Use Swiper's built-in gesture APIs.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Touch carousel | Custom swipe detector with touch events | Swiper.js | Handles edge cases: momentum scrolling, multitouch conflicts, device-specific quirks, RTL support, nested scrolling. Thousands of production hours of testing. |
| Image lazy loading | Manual IntersectionObserver + state | Swiper virtual slides | Handles preloading adjacent slides, memory cleanup when slides unmount, coordinate with autoplay, synchronize with gesture states. |
| Screen orientation lock | CSS transform: rotate() or JavaScript detection | AndroidManifest.xml + Capacitor ScreenOrientation plugin | CSS causes layout calculation bugs, JavaScript too late (fires after rotation), doesn't prevent system UI rotation, breaks native keyboard. |
| Local storage abstraction | Wrapper around localStorage | Capacitor Preferences API | localStorage cleared by OS on low storage, not reliable on mobile, no native performance, 5-10MB limits. Preferences uses native KeyValueStore, persists reliably. |
| File path resolution | String concatenation with Directory enums | Capacitor Filesystem.getUri() | Handles platform differences (file:// vs content:// URIs), sandboxing restrictions, app-specific paths, external storage permissions on Android 11+. |

**Key insight:** Mobile hybrid apps have platform-specific gotchas that take years to discover. Standard libraries have already encountered and solved these. Custom solutions appear simpler initially but hide complexity in edge cases that emerge in production.

## Common Pitfalls

### Pitfall 1: LocalStorage/IndexedDB Data Loss

**What goes wrong:** User uploads 20 images, configures settings. Returns next day to find empty gallery. All data lost. User loses trust, abandons app.

**Why it happens:** Android OS reclaims WebView storage when device runs low on space. LocalStorage and IndexedDB stored in WebView's cache directory, treated as "clearable cache." Documented in official Capacitor Storage guide.

**How to avoid:**
- **ALWAYS use Capacitor Preferences API** for settings and metadata
- **NEVER use LocalStorage** for user data (only for temporary UI state if at all)
- Use Directory.Data (not Cache) for file storage
- Test on low-storage device (fill device to <500MB free, force Android cleanup)

**Warning signs:**
- `localStorage.setItem()` or `window.localStorage` in services
- `import localforage` or indexedDB.open() calls
- Storing image metadata in localStorage

**Phase to address:** Phase 1 (Foundation) — Storage architecture decision. Must get right from start.

### Pitfall 2: Loading High-Res Images Without Optimization

**What goes wrong:** Each 4000x3000px image = 45-50MB decoded in memory. Loading 10 images = 500MB, exceeds Android heap limit (192-256MB default), app crashes. User sees black screen or force close.

**Why it happens:** Developers assume "modern devices have plenty of RAM." Android enforces per-app heap limits. Full-resolution camera photos decoded as uncompressed bitmaps (width × height × 4 bytes per pixel).

**How to avoid:**
- Resize images on upload to max 2048px longest dimension
- Generate 400px thumbnails for list views
- Enable `android:largeHeap="true"` in AndroidManifest (increases limit to 512MB)
- Use Swiper virtual slides to load only current + adjacent (3 images max)
- Monitor memory usage: `adb shell dumpsys meminfo <package>`

**Warning signs:**
- App crashes after loading 8-10 images
- 300-500MB memory usage in Android profiler
- Black screen instead of images
- "OutOfMemoryError" in Android logs

**Phase to address:** Phase 1 (Foundation) — Image loading strategy. Critical for Phase 2 when adding upload.

### Pitfall 3: Using Deprecated ion-slides Component

**What goes wrong:** Developers implement carousel using `ion-slides`, which was deprecated in Ionic 6 (2021). Component has known bugs, no touch gesture improvements, will be removed in future versions.

**Why it happens:** Old tutorials and Stack Overflow answers still reference `ion-slides`. Many Ionic 5 projects get upgraded but never migrate the carousel.

**How to avoid:**
- Use Swiper.js directly (official recommendation since Ionic 6)
- Install: `npm install swiper`
- Follow Ionic's React + Swiper integration guide
- Check Ionic changelog before starting project

**Warning signs:**
- Import statements show `import { IonSlides } from '@ionic/react'`
- Console warnings about deprecated components during build
- Gesture detection feels janky or conflicts with other touch events

**Phase to address:** Phase 1 (Foundation) — Carousel technology choice. Changing carousel library later is major refactor.

### Pitfall 4: Incorrect Android Orientation Lock Configuration

**What goes wrong:** App allows landscape rotation despite portrait-only requirement. When tablet auto-rotates at gallery events, artwork displays sideways to viewers.

**Why it happens:** Developers only set orientation in React component or CSS, thinking that's sufficient. Android orientation controlled by AndroidManifest.xml, requires explicit `android:screenOrientation="portrait"`.

**How to avoid:**
- Set `android:screenOrientation="portrait"` in AndroidManifest.xml:
  ```xml
  <activity
    android:name="com.yourapp.MainActivity"
    android:screenOrientation="portrait"
    android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale">
  ```
- Test on actual tablet with auto-rotate enabled
- Use Capacitor ScreenOrientation plugin for runtime control if needed

**Warning signs:**
- Orientation "lock" works on some devices but not others
- CSS-based orientation fixes using `transform: rotate()`
- Testing only on emulator with rotation disabled

**Phase to address:** Phase 1 (Foundation) — Platform configuration. Easy to fix early, annoying to discover late.

### Pitfall 5: Wrong Directory Choice for Image Storage

**What goes wrong:** Images disappear after app update (used Cache directory). Images aren't accessible after reinstall (used Data directory, expected persistence). Permission errors on Android 11+ (used Documents/ExternalStorage).

**Why it happens:** Capacitor offers 8+ directory options with different persistence, backup, and permission behaviors. Developers pick Directory.Documents thinking "images are documents" without understanding platform differences:
- **Directory.Documents**: Public on Android (accessible by other apps), requires permissions Android 10-, limited to app-created files Android 11+
- **Directory.Cache**: Can be deleted by OS anytime
- **Directory.Data**: Private, deleted on uninstall ✓ CORRECT for this use case

**How to avoid:**
- **Use Directory.Data** — private, persistent, no special permissions
- On iOS: Uses app's Documents directory
- On Android: Uses app's private files directory
- Deleted on uninstall (acceptable for this use case)

**Warning signs:**
- Permission errors on Android 11+ devices during testing
- Different behavior on iOS vs Android in file operations
- Files accessible from other apps (security concern)
- Images persist after uninstall (privacy concern)

**Phase to address:** Phase 1 (Foundation) — Filesystem architecture decision. Changing directories later requires data migration.

### Pitfall 6: Not Implementing Image Lazy Loading in Carousel

**What goes wrong:** All 20 images load into memory immediately when gallery opens, causing 5-second black screen on app launch, unresponsive UI, potential crash.

**Why it happens:** Developers pre-load all images into carousel like `images.map(img => <img src={img} />)`. React renders all images even if not visible. Swiper can handle virtual slides but requires specific configuration.

**How to avoid:**
- Enable Swiper virtual slides: `virtual={true}`
- Load only current slide + adjacent slides (3 images max in memory)
- Use `onSlideChange` to preload next image in background
- Display placeholder/skeleton while image loads

**Warning signs:**
- App freezes for 3-5 seconds on gallery open
- Memory usage spikes to 500MB+ immediately
- Laggy transitions between images

**Phase to address:** Phase 1 (Foundation) — Carousel configuration. Must enable virtual slides from start.

## Code Examples

Verified patterns from official sources:

### Project Initialization
```bash
# Source: Official Ionic CLI docs
ionic start gallery-app blank --type=react --capacitor
cd gallery-app
npm install swiper zustand @capacitor/filesystem @capacitor/preferences \
  @capacitor/screen-orientation @capacitor/status-bar @capacitor/splash-screen \
  @capawesome/capacitor-keep-awake @ionic/pwa-elements
npm install -D vitest @testing-library/react @testing-library/user-event
npx cap add android
```

### Capacitor Configuration
```typescript
// Source: Official Capacitor docs
// capacitor.config.ts
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.gallerygsd.app',
  appName: 'Gallery',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: "#000000",
      showSpinner: false,
      androidSpinnerStyle: "small",
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#000000'
    }
  }
};

export default config;
```

### Full-Screen Carousel Component
```typescript
// Source: Official Swiper + Capacitor docs
// MainPage.tsx
import { IonPage, IonContent } from '@ionic/react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade } from 'swiper/modules';
import { StatusBar } from '@capacitor/status-bar';
import { KeepAwake } from '@capawesome/capacitor-keep-awake';
import { useImageStore } from '../stores/useImageStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import 'swiper/css';
import 'swiper/css/effect-fade';

const MainPage: React.FC = () => {
  const images = useImageStore((state) => state.images);
  const { speed, effect } = useSettingsStore((state) => state.carousel);
  
  useEffect(() => {
    // Configure immersive full-screen display
    StatusBar.hide();
    KeepAwake.keepAwake();
    
    return () => {
      StatusBar.show();
      KeepAwake.allowSleep();
    };
  }, []);
  
  return (
    <IonPage>
      <IonContent fullscreen>
        <Swiper
          modules={[Autoplay, EffectFade]}
          effect={effect}
          autoplay={{ delay: speed, disableOnInteraction: false }}
          virtual={true}
          loop={true}
          className="full-screen-carousel"
        >
          {images.map((img) => (
            <SwiperSlide key={img.id} virtualIndex={img.id}>
              <div className="image-container">
                <img src={img.uri} alt={img.name} />
                <div className="overlay">
                  <h2>{img.name}</h2>
                  <p className="price">${img.price}</p>
                  {img.sold && <span className="sold-badge">SOLD</span>}
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </IonContent>
    </IonPage>
  );
};
```

### Image Storage Service
```typescript
// Source: Official Capacitor Filesystem + Preferences API docs
// services/imageService.ts
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Preferences } from '@capacitor/preferences';

const IMAGES_KEY = 'gallery_images';

export interface ImageMetadata {
  id: string;
  name: string;
  price: string;
  sold: boolean;
  order: number;
  fileName: string;
  uri: string;
}

export class ImageService {
  static async saveImage(
    file: File, 
    metadata: Omit<ImageMetadata, 'id' | 'fileName' | 'uri'>
  ): Promise<ImageMetadata> {
    // Generate unique filename
    const id = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const fileName = `${id}.jpg`;
    
    // Convert file to base64
    const base64Data = await this.fileToBase64(file);
    
    // Write to filesystem (Directory.Data for persistent, private storage)
    await Filesystem.writeFile({
      path: `images/${fileName}`,
      data: base64Data,
      directory: Directory.Data
    });
    
    // Get file URI for displaying
    const { uri } = await Filesystem.getUri({
      path: `images/${fileName}`,
      directory: Directory.Data
    });
    
    const imageMetadata: ImageMetadata = {
      id,
      fileName,
      uri,
      ...metadata
    };
    
    // Save metadata to Preferences
    const images = await this.getImages();
    images.push(imageMetadata);
    await Preferences.set({
      key: IMAGES_KEY,
      value: JSON.stringify(images)
    });
    
    return imageMetadata;
  }
  
  static async getImages(): Promise<ImageMetadata[]> {
    const { value } = await Preferences.get({ key: IMAGES_KEY });
    return value ? JSON.parse(value) : [];
  }
  
  static async deleteImage(id: string): Promise<void> {
    const images = await this.getImages();
    const image = images.find(img => img.id === id);
    
    if (image) {
      // Delete file from filesystem
      await Filesystem.deleteFile({
        path: `images/${image.fileName}`,
        directory: Directory.Data
      });
      
      // Remove from metadata
      const updatedImages = images.filter(img => img.id !== id);
      await Preferences.set({
        key: IMAGES_KEY,
        value: JSON.stringify(updatedImages)
      });
    }
  }
  
  private static fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]); // Remove data:image/jpeg;base64, prefix
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| ion-slides | Swiper.js directly | Ionic 6 (2021) | Must install swiper package, different API, better gesture handling |
| Capacitor Storage plugin | Capacitor Preferences API | Capacitor 4 (2022) | Renamed plugin, same functionality, clearer naming |
| localStorage for settings | Capacitor Preferences | Always (mobile gotcha) | Prevents data loss on low storage devices |
| Cordova | Capacitor | 2019+ | Modern plugin system, better performance, active development |
| React 18 | React 19 | 2024 | Concurrent features, automatic batching, improved performance |

**Deprecated/outdated:**
- **ion-slides**: Deprecated Ionic 6+, use Swiper directly
- **@capacitor/storage**: Renamed to @capacitor/preferences in Capacitor 4
- **Cordova plugins**: Use Capacitor alternatives
- **localStorage/IndexedDB**: Use Preferences API for mobile persistence

## Open Questions

1. **Keep-awake plugin maturity**
   - What we know: @capawesome/capacitor-keep-awake exists, community-maintained, Wake Lock API standard
   - What's unclear: Production stability, battery impact measurement
   - Recommendation: Implement in Phase 1, monitor battery usage in testing. Alternative: Native Android FLAG_KEEP_SCREEN_ON if plugin issues arise.

2. **Image resizing strategy**
   - What we know: Must resize to avoid memory issues, 2048px recommended
   - What's unclear: Best point to resize (upload time vs display time), quality vs size tradeoff
   - Recommendation: Resize at upload time (Phase 2), max 2048px longest dimension, 85% JPEG quality. Measure and adjust.

3. **Swiper virtual slides performance**
   - What we know: Virtual slides documented, recommended for large lists
   - What's unclear: How many images before performance degrades, preloading behavior
   - Recommendation: Enable from start, test with 20 images, monitor memory. Likely fine up to 100 images.

## Sources

### Primary (HIGH confidence)
- **Capacitor 8 Docs**: https://capacitorjs.com/docs — Filesystem API (Directory types, Android largeHeap), Preferences API, StatusBar plugin
- **Ionic React Docs**: https://ionicframework.com/docs/react — Project setup, navigation, performance guide (React keys requirement)
- **Swiper Docs**: https://swiperjs.com/react — React integration, virtual slides, autoplay configuration
- **Android Developer Docs**: https://developer.android.com/guide/topics/manifest/activity-element — Screen orientation manifest configuration
- **GitHub Releases**: Capacitor 8.0.2 (Jan 2026), Ionic 8.7.17 (Jan 2026), Swiper 12.1.0 (Jan 2026)
- **npm registry**: React 19.2.4, TypeScript 5.9.3, Vite 7.3.1, Zustand 5.0.11 (verified Feb 2026)

### Secondary (MEDIUM confidence)
- **Capacitor Community Plugins**: https://github.com/capawesome-team/capacitor-plugins — Keep-awake plugin documentation
- **Existing project research**: [.planning/research/](../../research/) — STACK.md, ARCHITECTURE.md, PITFALLS.md (high-confidence research completed 2026-02-09)

### Tertiary (LOW confidence - marked for validation)
- Specific memory numbers (45-50MB per image) — varies by device, needs profiling
- Exact timing for auto-carousel pause — UX preference, configurable
- Battery impact of keep-awake — needs measurement on target devices

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — All versions verified from official sources within 60 days. Capacitor 8 latest stable, Ionic 8.7.17 current.
- Architecture patterns: HIGH — Ionic React architecture patterns documented in official docs. Offline-first pattern proven for Capacitor apps.
- Pitfalls: HIGH — LocalStorage data loss, ion-slides deprecation, orientation lock documented in official guides. Image memory issues from Ionic React performance guide.
- Android configuration: HIGH — AndroidManifest.xml orientation lock documented in Android Developer docs. StatusBar plugin in official Capacitor docs.
- Keep-awake plugin: MEDIUM — Community plugin, stable and maintained, but less proven than official plugins.

**Research date:** 2026-02-09  
**Valid until:** 2026-03-09 (30 days — stable domain, versions verified recently)

---

*Phase 1 research for Gallery slideshow app*  
*References existing project research: .planning/research/STACK.md, ARCHITECTURE.md, PITFALLS.md*
