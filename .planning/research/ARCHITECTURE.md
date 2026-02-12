# Architecture Research

**Domain:** Ionic React + Capacitor Gallery/Slideshow App
**Researched:** February 9, 2026
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
┌────────────────────────────────────────────────────────────────┐
│                      PRESENTATION LAYER                         │
├────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │  MainPage    │  │ SettingsPage │  │   Components │         │
│  │  (Carousel)  │  │  (Config)    │  │  (FAB, Modal)│         │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘         │
│         │                 │                 │                  │
├─────────┴─────────────────┴─────────────────┴──────────────────┤
│                      STATE MANAGEMENT                           │
├────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────┐       │
│  │       React Context / Custom Hooks                   │       │
│  │  - Gallery State (images, metadata)                  │       │
│  │  - Settings State (speed, transition effects)        │       │
│  │  - Carousel State (current slide, autoplay status)   │       │
│  └─────────────────────────────────────────────────────┘       │
├────────────────────────────────────────────────────────────────┤
│                      SERVICE LAYER                              │
├────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Image      │  │   Settings   │  │   Storage    │         │
│  │   Service    │  │   Service    │  │   Service    │         │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘         │
│         │                 │                 │                  │
├─────────┴─────────────────┴─────────────────┴──────────────────┤
│                    CAPACITOR PLUGINS                            │
├────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐                     │
│  │   Filesystem    │  │   Preferences   │                     │
│  └─────────────────┘  └─────────────────┘                     │
└────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| **MainPage** | Full-screen carousel display, settings navigation | IonPage with Swiper component, FAB for settings |
| **SettingsPage** | Configuration UI, image management | IonPage with IonList, IonModal for image editing |
| **CarouselComponent** | Swiper integration, gesture handling, auto-advance | Swiper React with Autoplay, EffectFade modules |
| **ImageService** | CRUD operations for images, metadata management | Service class using Filesystem + Preferences APIs |
| **SettingsService** | Load/save app configuration | Service class using Preferences API |
| **StorageService** | Abstraction layer over Capacitor storage | Wrapper around Preferences for type safety |

## Recommended Project Structure

```
src/
├── pages/                 # Page components (routed views)
│   ├── MainPage.tsx       # Full-screen carousel view
│   └── SettingsPage.tsx   # Settings and image management
├── components/            # Reusable UI components
│   ├── Carousel.tsx       # Swiper wrapper with auto-advance
│   ├── ImageUploader.tsx  # File picker integration
│   ├── ImageList.tsx      # Reorderable image list
│   └── ImageEditor.tsx    # Metadata editor (name, price, sold)
├── services/              # Business logic & Capacitor integration
│   ├── ImageService.ts    # Image CRUD, file management
│   ├── SettingsService.ts # App configuration persistence
│   └── StorageService.ts  # Storage abstraction
├── contexts/              # React Context providers
│   ├── GalleryContext.tsx # Gallery state (images array)
│   └── SettingsContext.tsx# Settings state (speed, effects)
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

### Structure Rationale

- **pages/:** Clean separation between routed views. Ionic React uses IonPage components that are directly mapped to routes.
- **services/:** Centralized Capacitor API calls. Services abstract native functionality from React components, making testing easier.
- **contexts/:** Global state without Redux overhead. For this app's scope, React Context + useReducer is sufficient.
- **hooks/:** Reusable stateful logic. Keeps components lean by extracting data operations.

## Architectural Patterns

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
// ImageService.ts
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Preferences } from '@capacitor/preferences';

export class ImageService {
  private static IMAGES_KEY = 'gallery_images';
  
  async saveImage(file: File, metadata: ImageMetadata): Promise<string> {
    // Save file to filesystem
    const fileName = `${Date.now()}_${file.name}`;
    const base64Data = await this.fileToBase64(file);
    
    await Filesystem.writeFile({
      path: `images/${fileName}`,
      data: base64Data,
      directory: Directory.Data
    });
    
    // Save metadata to Preferences
    const images = await this.getImageList();
    images.push({ ...metadata, fileName });
    await Preferences.set({
      key: this.IMAGES_KEY,
      value: JSON.stringify(images)
    });
    
    return fileName;
  }
}
```

### Pattern 2: Service Layer Abstraction

**What:** Services wrap Capacitor plugins to provide business-logic-focused APIs.
**When to use:** Hide platform-specific details from React components.
**Trade-offs:**
- ✅ Easier to test (mock services, not Capacitor)
- ✅ Single source of truth for data operations
- ✅ Can add caching/optimization in one place
- ⚠️ Extra abstraction layer

**Example:**
```typescript
// useGallery.ts (custom hook using service)
import { useContext, useCallback } from 'react';
import { GalleryContext } from '../contexts/GalleryContext';
import { ImageService } from '../services/ImageService';

export const useGallery = () => {
  const { images, setImages } = useContext(GalleryContext);
  const imageService = new ImageService();
  
  const addImage = useCallback(async (file: File, metadata: ImageMetadata) => {
    const fileName = await imageService.saveImage(file, metadata);
    setImages(prev => [...prev, { ...metadata, fileName }]);
  }, [imageService, setImages]);
  
  return { images, addImage };
};
```

### Pattern 3: IonRouterOutlet for Navigation Stack

**What:** Ionic's router outlet manages page transitions and navigation history.
**When to use:** All Ionic React apps with multi-page navigation.
**Trade-offs:**
- ✅ Native-feeling page transitions
- ✅ Automatic back button handling
- ✅ Page lifecycle hooks (ionViewWillEnter, etc.)
- ⚠️ Must wrap pages in IonPage component

**Example:**
```typescript
// App.tsx
import { IonApp, IonRouterOutlet } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Route, Redirect } from 'react-router-dom';

const App: React.FC = () => (
  <IonApp>
    <IonReactRouter>
      <IonRouterOutlet>
        <Route exact path="/main" component={MainPage} />
        <Route exact path="/settings" component={SettingsPage} />
        <Redirect exact from="/" to="/main" />
      </IonRouterOutlet>
    </IonReactRouter>
  </IonApp>
);
```

### Pattern 4: Swiper for Full-Screen Carousel

**What:** Swiper library provides gesture-based carousel with autoplay.
**When to use:** Full-screen image slideshows with swipe gestures.
**Trade-offs:**
- ✅ Battle-tested, mobile-optimized
- ✅ Rich feature set (effects, autoplay, gestures)
- ✅ Ionic-compatible
- ⚠️ 40KB+ bundle size

**Example:**
```typescript
// Carousel.tsx
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-fade';

export const Carousel: React.FC<CarouselProps> = ({ images, speed, effect }) => {
  const [swiperInstance, setSwiperInstance] = useState<any>(null);
  
  const handleSlideChange = () => {
    // Pause autoplay after manual swipe
    if (swiperInstance?.autoplay?.running) {
      swiperInstance.autoplay.stop();
      setTimeout(() => swiperInstance.autoplay.start(), 10000);
    }
  };
  
  return (
    <Swiper
      modules={[Autoplay, EffectFade]}
      effect={effect}
      autoplay={{ delay: speed, disableOnInteraction: false }}
      onSwiper={setSwiperInstance}
      onSlideChange={handleSlideChange}
    >
      {images.map(img => (
        <SwiperSlide key={img.id}>
          <img src={img.uri} alt={img.name} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
};
```

## Data Flow

### Primary Data Flow: Image Display

```
[App Launch]
    ↓
[ImageService.loadImages()] → [Preferences.get('gallery_images')]
    ↓
[GalleryContext.setImages()]
    ↓
[MainPage receives images via useGallery()]
    ↓
[Carousel component renders Swiper with images]
    ↓
[User swipes] → [Carousel.handleSlideChange()] → [Pause/Resume autoplay]
```

### Settings Update Flow

```
[User opens SettingsPage]
    ↓
[SettingsPage loads current settings from SettingsContext]
    ↓
[User modifies speed/effect/pause time]
    ↓
[onChange handler] → [useSettings().updateSettings()]
    ↓
[SettingsService.save()] → [Preferences.set('app_settings')]
    ↓
[SettingsContext updates] → [MainPage re-renders with new settings]
```

### Image Upload Flow

```
[User clicks "Upload" in SettingsPage]
    ↓
[File picker opens (via Capacitor or web input)]
    ↓
[User selects image(s)]
    ↓
[ImageUploader.handleFiles()]
    ↓
[For each file:]
    ├─→ [ImageService.saveImage()]
    │       ├─→ [Filesystem.writeFile() to /Data/images/]
    │       └─→ [Preferences.set() with updated metadata]
    └─→ [GalleryContext.addImage()]
    ↓
[ImageList updates to show new image]
```

### Key Data Flows

1. **Hydration on app start:** Load images + settings from storage → populate contexts → render UI
2. **Image CRUD:** UI interactions → service methods → Capacitor APIs → context updates → re-renders
3. **Settings persistence:** Settings form → debounced save → Preferences API → context broadcast

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 1-100 images | Current architecture sufficient. Single JSON array in Preferences. |
| 100-500 images | Consider pagination in ImageList. Use lazy loading for Swiper slides. Add indexing to metadata. |
| 500+ images | Switch to SQLite via capacitor-sqlite plugin. Implement virtual scrolling. Consider image thumbnails. |

### Scaling Priorities

1. **First bottleneck:** Large JSON serialization in Preferences (>500 images)
   - **Solution:** Migrate to SQLite plugin or split metadata into multiple keys
2. **Second bottleneck:** Memory usage with many high-res images
   - **Solution:** Generate/store thumbnails, implement virtual slides in Swiper

## Anti-Patterns

### Anti-Pattern 1: Storing Large Images in Preferences

**What people do:** Base64-encode images and store directly in Preferences API.
**Why it's wrong:** Preferences is key-value storage meant for small data (<10KB per value). Large images cause performance issues.
**Do this instead:** Use Filesystem API to store images, store only metadata (filenames, URIs) in Preferences.

### Anti-Pattern 2: Skipping IonPage Wrapper

**What people do:** Create page components without wrapping in `<IonPage>`.
**Why it's wrong:** Break Ionic's lifecycle methods (ionViewWillEnter, etc.) and page transitions. Layout issues with IonContent.
**Do this instead:** Always wrap routed page components in `<IonPage>`. Use Ionic lifecycle hooks for data loading.

```typescript
// ❌ Wrong
const MainPage = () => <div>Content</div>;

// ✅ Correct
const MainPage = () => (
  <IonPage>
    <IonContent>Content</IonContent>
  </IonPage>
);
```

### Anti-Pattern 3: Using React Router history.go() with Non-Linear Routing

**What people do:** Call `history.go(-1)` to navigate back when using tabs or nested outlets.
**Why it's wrong:** Ionic uses non-linear routing for tabs. `history.go()` breaks the navigation stack.
**Do this instead:** Use `useIonRouter().goBack()` which respects Ionic's stack management.

### Anti-Pattern 4: Not Handling Filesystem Permissions

**What people do:** Call Filesystem APIs without checking permissions on Android.
**Why it's wrong:** API calls silently fail or throw errors on Android 10+ without proper permissions.
**Do this instead:** Check and request permissions before filesystem operations.

```typescript
// ✅ Correct approach
const checkPermissions = async () => {
  const status = await Filesystem.checkPermissions();
  if (status.publicStorage !== 'granted') {
    await Filesystem.requestPermissions();
  }
};
```

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| **File Picker** | Web: `<input type="file">`, Native: Capacitor Filesystem + Camera plugin | For MVP, web input is sufficient. Add Camera plugin later for device photos. |
| **Image Display** | `<img>` with Filesystem URIs (via `Filesystem.getUri()`) | Capacitor provides proper URIs for native filesystems. |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| **Page ↔ Service** | Service methods return Promises, pages use async/await | Pages should not directly access Capacitor APIs. |
| **Component ↔ Context** | `useContext()` hook for reading, context-provided setters for updates | Avoid prop drilling. Contexts provide global state. |
| **Service ↔ Capacitor** | Direct API calls wrapped in try-catch | Services handle all Capacitor errors, return user-friendly messages. |
| **Carousel ↔ Parent** | Props for config, callback for events | Carousel is controlled component, parent manages pause/resume logic. |

## Build Order Recommendations

Based on dependency analysis and MVP priorities, recommend this implementation order:

### Phase 1: Foundation (Core Infrastructure)
1. **Type definitions** (Image, Settings interfaces) — Required by all other layers
2. **StorageService** — Wrapper around Preferences API
3. **ImageService skeleton** — Just structure, no Filesystem yet
4. **GalleryContext + SettingsContext** — State management foundation

**Why first:** Establishes data contracts and state management. Other components depend on these.

### Phase 2: Basic Display (MVP Carousel)
1. **MainPage with basic Carousel** — Swiper integration with hardcoded images
2. **SettingsPage shell** — Just navigation, empty page
3. **App.tsx routing** — IonReactRouter setup

**Why second:** Proves core value prop (display images). Can demo functionality early.

### Phase 3: Settings & Persistence
1. **SettingsService + SettingsPage UI** — Speed, transition effect controls
2. **Settings persistence** — Save/load from Preferences
3. **Carousel respects settings** — Wire settings to Swiper props

**Why third:** Adds configurability, still works with hardcoded images.

### Phase 4: Image Management
1. **ImageService Filesystem integration** — Save/load images from device
2. **ImageUploader component** — File picker integration
3. **ImageList component** — Display, delete, reorder
4. **ImageEditor component** — Metadata editing (name, price, sold)

**Why last:** Most complex feature. App is functional without it (can use placeholder images).

**Dependency rationale:** Services before UI → UI before persistence → Core display before management features.

## Sources

- [Ionic React Navigation Docs](https://ionicframework.com/docs/react/navigation) — HIGH confidence
- [Capacitor Filesystem API](https://capacitorjs.com/docs/apis/filesystem) — HIGH confidence
- [Capacitor Preferences API](https://capacitorjs.com/docs/guides/storage) — HIGH confidence
- [Ionic React Lifecycle](https://ionicframework.com/docs/react/lifecycle) — HIGH confidence
- [Swiper React Integration](https://swiperjs.com/react) — HIGH confidence

---
*Architecture research for: Ionic React + Capacitor Gallery/Slideshow App*
*Researched: February 9, 2026*
