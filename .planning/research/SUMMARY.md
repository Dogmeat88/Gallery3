# Project Research Summary

**Project:** Gallery - Mobile Slideshow App
**Domain:** Mobile Gallery/Kiosk Display (Ionic React + Capacitor for Android)
**Researched:** February 9, 2026
**Confidence:** HIGH

## Executive Summary

This is a portrait-mode Android slideshow app designed for artists displaying artwork at galleries and craft fairs. The product combines the simplicity of digital photo frames with sales-focused features (pricing, sold status tracking) tailored for in-person sales events. Research recommends Ionic React 8 + Capacitor 8 as the core stack, with Swiper for carousel functionality and offline-first architecture using Capacitor's Preferences and Filesystem APIs.

The key technical challenge is memory management: loading 10+ high-resolution images will cause crashes on mid-range tablets without proper optimization. The research identifies critical pitfalls including LocalStorage data loss, image memory issues, and Android-specific storage permissions that must be addressed in foundation phase. The recommended architecture uses service layer abstraction over Capacitor plugins with React Context for state management, avoiding the overhead of Redux while maintaining clean separation of concerns.

Primary risk: Image handling complexity (resize, storage, lazy loading) across Android's evolving storage permissions model. Mitigation: Use Directory.Data for private app storage (no permissions required), implement image resizing on upload (max 2048px), and enable virtual slides in Swiper to keep only 3 images in memory at once.

## Key Findings

### Recommended Stack

Core technologies verified from official sources (all versions current as of Jan-Feb 2026):

**Core technologies:**
- **Ionic React 8.7.17**: Mobile UI framework — Industry standard for hybrid apps with native-like Material Design components. Active monthly releases, better than React Native for web-first teams.
- **Capacitor 8.0.2**: Native runtime bridge — Official web-to-native bridge with improved Android SystemBars handling, minSdkVersion 24, AGP 9.0 support. Version 8 released Jan 2026.
- **React 19.2.4**: UI framework — Latest stable with Concurrent features critical for image-heavy apps. Official framework for Ionic React.
- **Swiper 12.1.0**: Touch carousel — PRIMARY carousel solution with best mobile gesture handling. Official Ionic recommendation. Version 12+ has SVG icons and improved autoplay.
- **Zustand 5.0.11**: State management — Lightweight alternative to Redux for this app size (5-20 images, simple settings).
- **Vite 7.3.1**: Build tool & dev server — Fast HMR and optimized builds. Official Ionic recommendation replacing Webpack.

**Supporting libraries:**
- Capacitor plugins: camera, filesystem, preferences (replaces deprecated Storage API), screen-orientation, status-bar, splash-screen
- @ionic/pwa-elements: Web camera/photo UI fallback

**Avoid:** React Native (wrong architecture for Ionic), Cordova (deprecated), Create React App (deprecated), localStorage/IndexedDB (data loss on mobile), Redux (overkill for this size), Expo (React Native ecosystem).

### Expected Features

Research analyzed gallery/kiosk apps, POS systems, and art portfolio tools to identify feature expectations.

**Must have (table stakes):**
- Image upload from device storage
- Automatic slideshow with configurable timing (3-30s range)
- Manual navigation via swipe gestures
- Image ordering/reordering interface
- Basic transition effects (fade, slide)
- Delete uploaded images
- Settings access protection (prevents visitor tampering)
- Portrait orientation lock (wall-mounted display)
- Full-screen display mode
- Image metadata: title, price display

**Should have (competitive differentiators):**
- **Sold status badge/overlay** — Live inventory tracking prevents duplicate sales
- **Pause-on-swipe with timeout** — Balance manual browsing with auto-rotation
- **Hidden settings access** — Clean public UI, cog button only
- **Quick-toggle sold status** — Fast workflow during events
- **Offline-first operation** — Works reliably without connectivity
- **Screen timeout prevention** — Continuous display during 8-hour events

**Defer (v2+):**
- Cloud sync/backup (requires backend infrastructure)
- Social media sharing (breaks kiosk model, privacy concerns)
- Custom fonts/themes (massive complexity, minimal value)
- Shopping cart/favorites (adds transaction complexity)
- Analytics/viewer tracking (doesn't improve core function)
- QR codes for piece details (encourages phone use over artist conversation)

**Anti-features identified:** Features that seem valuable but create problems — cloud sync adds infrastructure costs and sync conflicts; social sharing breaks the kiosk display model; custom themes create accessibility issues. Focus on offline, standalone operation for in-person sales.

### Architecture Approach

Offline-first architecture with service layer abstraction over Capacitor plugins. All data stored locally using Preferences API (for metadata/settings) and Filesystem API (for images). React Context + custom hooks for state management, avoiding Redux complexity.

**Major components:**
1. **Service Layer** (ImageService, SettingsService, StorageService) — Wrap Capacitor APIs, provide business-logic-focused methods, single source of truth for data operations
2. **State Management** (GalleryContext, SettingsContext) — React Context with useReducer for global state, custom hooks expose operations
3. **Presentation Layer** (MainPage with Carousel, SettingsPage) — Ionic page components using Swiper for carousel, IonRouterOutlet for navigation

**Data flow:** App launch → Load from Preferences/Filesystem → Populate contexts → Render UI. User actions → Service methods → Capacitor APIs → Context updates → Re-renders.

**Storage strategy:** Use `Directory.Data` for private app-persistent storage (no Android permissions required). Store image files via Filesystem, store metadata as JSON in Preferences. Never use LocalStorage/IndexedDB (OS reclaims on low storage).

**Build order:** Foundation (types, services, contexts) → Basic Display (MainPage + Carousel) → Settings & Persistence → Image Management. Services before UI, core display before management features.

### Critical Pitfalls

Research identified 10 major pitfalls from official documentation and community patterns. Top 5 prioritized by impact:

1. **LocalStorage/IndexedDB data loss** — OS reclaims WebView storage when device runs low on space. Users lose entire gallery overnight. **Solution:** Use Capacitor Preferences API for all persistent data. Documented in official Capacitor Storage guide.

2. **Loading high-res images without optimization** — Each 4000x3000px image = 45-50MB decoded. Loading 10 images = 500MB, crashes on Android (192-256MB heap limit). **Solution:** Resize on upload to max 2048px, generate 400px thumbnails, enable `android:largeHeap="true"` in manifest.

3. **Using deprecated ion-slides** — Component deprecated in Ionic 6 (2021), has bugs, will be removed. **Solution:** Use Swiper.js directly (official recommendation), install as separate package.

4. **Wrong directory for image storage** — ExternalStorage requires permissions Android 11+, Cache directory can be deleted anytime, Documents is public on Android. **Solution:** Use `Directory.Data` for private, persistent, no-permission storage.

5. **Missing lazy loading in carousel** — Loading all 20 images immediately causes 5-second black screen, unresponsive UI. **Solution:** Enable Swiper virtual slides, load only current + adjacent slides (3 images max in memory).

**Additional critical pitfalls:** Swipe gesture conflicts with long-press, missing React keys (carousel stutters), incorrect Android orientation lock (manifest vs CSS), not handling `content://` URIs for Google Photos uploads, auto-carousel continuing during user interaction.

## Implications for Roadmap

Based on research findings, dependencies, and pitfall avoidance strategy:

### Phase 1: Foundation & Storage Architecture
**Rationale:** Storage decisions are irreversible — Directory.Data vs Documents, Preferences vs LocalStorage. Must establish correct architecture before building features. Pitfalls #1 (LocalStorage), #4 (wrong directory), and #5 (image size) MUST be addressed here.

**Delivers:** 
- TypeScript interfaces (Image, Settings)
- Service layer skeleton (ImageService, SettingsService, StorageService)
- State management foundation (GalleryContext, SettingsContext)
- Image optimization pipeline (resize to 2048px, thumbnail generation)
- Android manifest configuration (orientation lock, largeHeap)

**Addresses:** Table stakes foundation, avoids pitfalls that would require data migration later.

**Avoids:** Pitfall #1 (data loss), #4 (wrong storage), #2 (image size planning).

### Phase 2: Core Display & Carousel
**Rationale:** Proves core value proposition early (display images professionally). Can demo with hardcoded/placeholder images before implementing upload. Swiper integration (pitfall #3) must be correct from start — switching carousel libraries later is architectural change.

**Delivers:**
- MainPage with Swiper carousel integration
- Automatic slideshow with configurable timing
- Manual swipe navigation
- Basic transition effects (fade, slide)
- Pause-on-swipe with timeout logic
- Image metadata overlay (title, price)
- Sold status visual indicator

**Uses:** Swiper 12.1.0 (not ion-slides), Autoplay module with `disableOnInteraction: false`, virtual slides for lazy loading.

**Implements:** Presentation layer from architecture, carousel data flow.

**Avoids:** Pitfall #3 (deprecated ion-slides), #6 (lazy loading), #10 (auto-carousel timing).

### Phase 3: Settings & Persistence
**Rationale:** Settings work independently from image upload — can configure with placeholder images. Establishes Preferences API patterns used elsewhere. Lightweight phase that adds configurability.

**Delivers:**
- SettingsPage with configuration UI
- Slideshow speed control (3-30s range)
- Transition effect selection
- Pause timeout configuration
- Settings persistence via Preferences API
- Carousel respects settings dynamically

**Uses:** Preferences API, SettingsService, SettingsContext.

**Implements:** Settings data flow from architecture.

### Phase 4: Image Management & Upload
**Rationale:** Most complex feature, depends on all prior phases. Image upload requires service layer (Phase 1), display (Phase 2), and settings (Phase 3) to be working. Must handle content:// URIs (pitfall #9) and implement optimization pipeline from Phase 1.

**Delivers:**
- ImageUploader component with file picker
- ImageList component (display, delete, reorder with drag-drop)
- ImageEditor component (metadata: name, price, sold status)
- Filesystem integration (save/load images)
- Google Photos upload support (content:// URIs)
- Complete CRUD operations for images

**Uses:** Filesystem API with Directory.Data, Camera plugin for future camera access, image resize pipeline from Phase 1.

**Implements:** Image management data flow from architecture.

**Avoids:** Pitfall #9 (content:// URIs), #7 (React keys for reorder).

### Phase 5: Polish & Edge Cases
**Rationale:** Refinement of existing features after core functionality validated. Addresses gesture conflicts (pitfall #4), performance optimization, battery monitoring.

**Delivers:**
- Gesture conflict resolution (swipe vs long-press)
- Settings authentication (PIN/pattern lock)
- Battery level warning system
- Memory profiling and optimization
- Loading states and error handling
- Image dimension validation
- Screen timeout prevention (wake lock)

**Uses:** Wake Lock API, gesture library (react-use-gesture), device battery monitoring.

**Implements:** Security and polish features deferred from MVP.

**Avoids:** Pitfall #4 (gesture conflicts).

### Phase Ordering Rationale

- **Foundation first:** Storage architecture cannot be changed without data migration. Pitfalls #1, #2, #4 would break production apps.
- **Display before management:** Proves value prop early, can demo with test images, gets Swiper integration right (pitfall #3).
- **Settings before upload:** Simpler feature, establishes Preferences patterns, makes upload testable with configuration.
- **Upload last in MVP:** Most complex, requires all other systems working, handles Android filesystem specifics.
- **Polish post-MVP:** Gesture refinement and security can iterate based on user feedback.

**Dependencies from research:**
- Services layer required before UI components (architecture pattern)
- Image optimization required before upload (memory pitfall)
- Lazy loading required before carousel scales (performance pitfall)
- Directory.Data decision required before any file operations (Android pitfall)
- Swiper choice required before carousel implementation (deprecation pitfall)

### Research Flags

Phases likely needing deeper research during planning:

- **Phase 4 (Image Management):** Android storage permissions evolving landscape (Android 10 vs 11 vs 12+). Will need to validate `content://` URI handling with actual Google Photos testing. Research documented general patterns, but specific devices may have quirks.

- **Phase 5 (Gesture Conflicts):** Limited documentation on React touch events + Swiper gesture conflicts. Research identified the issue but solutions are implementation-specific. May need experimentation during planning.

Phases with standard patterns (skip research-planning):

- **Phase 1 (Foundation):** Well-documented Capacitor patterns. Filesystem and Preferences APIs stable since Capacitor 3, no breaking changes in v8.

- **Phase 2 (Core Display):** Swiper documentation excellent, Ionic + Swiper integration well-established. Thousands of production examples.

- **Phase 3 (Settings):** Standard CRUD with Preferences API, covered by Phase 1 research.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | **HIGH** | All versions verified from GitHub releases and npm registry within 60 days. Capacitor 8 latest stable (Jan 2026), Ionic 8.7.17 current (Jan 2026). Plugin compatibility confirmed from official Capacitor plugins repo. |
| Features | **HIGH** | Domain analysis based on observable gallery/kiosk systems, POS software feature sets, art fair booth setups. MVP definition aligns with craft fair use case (5-20 pieces, 8-hour events). Anti-features identified from retail/display system analysis. |
| Architecture | **HIGH** | Ionic React architecture patterns documented in official docs. Service layer abstraction standard practice. Offline-first pattern proven for Capacitor apps. Build order based on dependency analysis from ARCHITECTURE.md. |
| Pitfalls | **MEDIUM-HIGH** | Pitfalls #1, #4, #5, #8 verified from official Capacitor/Ionic docs. Pitfall #3 from Ionic changelog. Specific memory numbers (45-50MB per image) are estimates that vary by device. Gesture conflicts (pitfall #4) based on community patterns, needs validation. |

**Overall confidence:** **HIGH** for core stack and architecture decisions, **MEDIUM** for performance optimization specifics (exact memory thresholds, image dimensions).

### Gaps to Address

Areas where research was inconclusive or needs validation during implementation:

- **Exact image dimension targets:** Research recommends 2048px maximum, but optimal size depends on actual artwork aspect ratios and target tablet screens. Plan to prototype with artist's real images during Phase 1.

- **Gesture conflict resolution:** Research identified the problem (swipe vs long-press) and general solution (explicit gesture library), but exact thresholds and timing need experimentation during Phase 5 planning.

- **Memory thresholds by device tier:** Research documents that crashes occur around 10 images on mid-range tablets, but exact limits vary. Plan to profile memory during Phase 2 with target device (budget Android tablet).

- **Android storage permission evolution:** content:// URI handling well-documented for Android 10-11, but Android 12+ may have additional quirks. Validate during Phase 4 planning with actual Google Photos testing on Android 12+ devices.

- **Battery monitoring thresholds:** Research suggests adding battery warnings, but optimal warning levels (20%? 15%?) need real-world testing at 8-hour gallery events. Defer precision to Phase 5 with user feedback.

## Sources

### Primary (HIGH confidence)

- **Official Documentation:**
  - Capacitor 8 Docs: https://capacitorjs.com/docs — Storage guide (LocalStorage warning), Filesystem API (Directory types, Android largeHeap), Preferences API
  - Ionic Framework Docs: https://ionicframework.com/docs — React navigation, React performance guide (keys requirement), lifecycle hooks
  - Swiper Docs: https://swiperjs.com/react — React integration, virtual slides, autoplay configuration
  - Android Developer Docs: https://developer.android.com — screen orientation manifest configuration

- **Version Verification:**
  - GitHub Releases: Capacitor 8.0.2 (Jan 2026), Ionic 8.7.17 (Jan 2026), Swiper 12.1.0 (Jan 2026)
  - npm registry: React 19.2.4, TypeScript 5.9.3, Vite 7.3.1, Zustand 5.0.11 (queried Feb 2026)

### Secondary (MEDIUM confidence)

- **Domain Research:**
  - Digital photo frame market research (consumer electronics feature sets)
  - Mobile POS systems analysis (Square, Shopify POS, Vend display modes)
  - Art portfolio apps (Artwork Archive, ArtPlacer feature analysis)
  - Gallery/museum kiosk systems (institutional display solutions)

- **Community Knowledge:**
  - Ionic Community Forums (gesture handling patterns, Swiper integration examples)
  - Stack Overflow patterns (LocalStorage data loss reports, content:// URI handling)
  - React Native vs Ionic React discussions (ecosystem comparison)

### Tertiary (LOW confidence, needs validation)

- **Performance Estimates:**
  - Image memory usage (45-50MB per 4000x3000px image) — estimate, varies by device/Android version
  - Crash thresholds (10 images on mid-range tablets) — approximate, needs device-specific testing
  - Battery duration for 8-hour events — depends on tablet model, screen brightness, image count

---
*Research completed: February 9, 2026*
*Ready for roadmap: yes*
