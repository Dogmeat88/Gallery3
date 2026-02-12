# Stack Research

**Domain:** Mobile Gallery/Slideshow App (Ionic React + Capacitor for Android)
**Researched:** February 9, 2026
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Ionic React | 8.7.17 | Mobile UI framework | Industry standard for hybrid apps in 2026. Provides native-like Material Design components optimized for Android. Active development with monthly releases. Better than raw React Native for web-first teams. |
| Capacitor | 8.0.2 | Native runtime bridge | Official bridge between web and native. Version 8 (Dec 2025) brings improved SystemBars handling for Android, AGP 9.0 support, and minSdkVersion 24. Replaces Cordova ecosystem. |
| React | 19.2.4 | UI framework | Latest stable with Concurrent features and automatic batching. React 19 (2024+) brings performance improvements critical for image-heavy apps. Official framework for Ionic React. |
| TypeScript | 5.9.3 | Type system | Provides compile-time safety for Capacitor plugin APIs and complex state. Version 5.9+ has improved JSX handling and React 19 compatibility. |
| Vite | 7.3.1 | Build tool & dev server | Fast HMR and optimized builds. Official recommendation from Ionic team replacing Webpack. Version 7+ has native TypeScript support and better mobile optimization. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Swiper | 12.1.0 | Touch carousel/slider | PRIMARY carousel solution. Official Ionic recommendation. Use for main image gallery. Version 12+ has SVG icons, better autoplay, and improved mobile gestures. Includes swiper/react for React integration. |
| Zustand | 5.0.11 | State management | Lightweight state for image metadata, carousel settings, and UI state. Use instead of Redux or Context patterns for this app size. Version 5+ has middleware improvements and React 19 compatibility. |
| TanStack Query | 5.90.20 | Async state management | OPTIONAL - Use if adding future features like cloud sync or external APIs. Version 5.90+ has React 19 support and improved DevTools. Skip for offline-only MVP. |
| @capacitor/camera | 8.0.0 | Camera access | Access device camera for taking photos. Capacitor 8 compatible. |
| @capacitor/filesystem | 8.0.0 | File system access | Read/write images from device storage and Google Photos integration. |
| @capacitor/preferences | 8.0.0 | Local key-value storage | Store app settings (carousel speed, transition effects) and image metadata. Replaces deprecated Storage plugin. |
| @capacitor/screen-orientation | 8.0.0 | Orientation lock | Lock app to portrait mode as per spec. |
| @capacitor/status-bar | 8.0.0 | Status bar styling | Control Android status bar appearance for fullscreen experience. |
| @capacitor/splash-screen | 8.0.0 | Splash screen | Native splash screen during app launch. |
| @ionic/pwa-elements | Latest | Web camera/photo UI | Provides web-based camera interface when testing in browser. Required for Camera plugin web fallback. |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| @ionic/cli | Ionic project scaffolding and commands | Install globally: `npm install -g @ionic/cli` |
| @capacitor/cli | Capacitor commands and native builds | Included in project dependencies, adds `cap` command |
| Android Studio | Android development and emulation | Required for Android builds. Latest stable version (2026 editions support AGP 9.0) |
| Vitest | Unit and component testing | Version 4.0.18. Fast Vite-native test runner. Use with @testing-library/react for component tests |
| ESLint | Code linting | Use @ionic/eslint-config or @typescript-eslint presets |
| Prettier | Code formatting | Standard 2.x config with semi:false to match Ionic conventions |

## Installation

```bash
# Create project with Ionic CLI
ionic start gallery-app blank --type=react --capacitor

# Core Capacitor plugins (official)
npm install @capacitor/camera @capacitor/filesystem @capacitor/preferences \
  @capacitor/screen-orientation @capacitor/status-bar @capacitor/splash-screen

# UI and state management
npm install swiper zustand
npm install @ionic/pwa-elements

# Dev dependencies
npm install -D vitest @testing-library/react @testing-library/user-event \
  @vitest/ui @types/node

# Optional: Add TanStack Query only if needed for future features
# npm install @tanstack/react-query
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Ionic React | React Native | Use React Native if you need deeper native integration, custom native modules, or native navigation patterns. Not recommended for this web-first team. |
| Capacitor | Cordova | Never use Cordova in 2026. Deprecated since Capacitor launched. Worse performance, abandoned plugins, no modern tooling. |
| Swiper 12 | React Slick / Embla Carousel | Use alternatives only if you need specific carousel behaviors Swiper doesn't support. Swiper is the standard for Ionic and has best mobile touch handling. |
| Zustand | Redux Toolkit | Use Redux only for very large apps >20 complex features. Overkill for this 5-screen app. |
| Zustand | Jotai | Use Jotai if you prefer atomic state or have complex derived state. Zustand is simpler for this use case. |
| Vite | Create React App | Never use CRA in 2026. Officially deprecated. Vite is 10-100x faster. |
| Preferences API | AsyncStorage / LocalStorage | Use Preferences (replaces old Storage API) for cross-platform key-value storage. LocalStorage breaks in native contexts. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| React Native | Wrong architecture for web-first teams. Different paradigms (no DOM, native components). Not compatible with Ionic components. | Ionic React + Capacitor |
| Cordova | Officially deprecated. No modern plugin ecosystem. Security issues. Poor performance vs Capacitor. | Capacitor 8 |
| Create React App | Deprecated by React team. Slow builds. Dead project. | Vite |
| localStorage | Doesn't work in native mobile contexts. Synchronous and blocks main thread. | @capacitor/preferences |
| Redux without Toolkit | Massive boilerplate for small apps. 2016-era patterns. | Zustand or Redux Toolkit |
| react-native-swiper | Wrong ecosystem (React Native-specific). | Swiper (web-based) |
| Expo | React Native ecosystem, not compatible with Ionic React. Different bridge mechanism. | Capacitor |
| @ionic/storage | Deprecated in favor of Preferences API. | @capacitor/preferences |
| @capacitor/storage | Renamed to Preferences in Capacitor 4+. | @capacitor/preferences |

## Stack Patterns by Variant

**If building for iOS later:**
- Install iOS platform: `npx cap add ios`
- Use same Capacitor plugins (cross-platform)
- Test orientation lock and status bar on iOS (different APIs)
- Adjust safe area insets for iOS notches

**If adding Google Photos integration:**
- Use @capacitor/filesystem `pickFiles()` with multiple:true
- Set `types: ['image/*']` filter
- Handle Android storage permissions with `checkPermissions()` and `requestPermissions()`
- Consider adding file picker plugin: `@capawesome/capacitor-file-picker` for advanced selection

**If adding cloud backup:**
- Add TanStack Query: `npm install @tanstack/react-query`
- Use for API calls and background sync
- Keep Zustand for UI state, Query for server state

**If optimizing image size/quality:**
- Use Capacitor Camera's `quality` option (0-100) at capture time
- For web uploads, use `browser-image-compression` library
- DO NOT use Sharp (Node.js-only, won't run on mobile)

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| Ionic React 8.x | Capacitor 8.x | Major versions must align. Ionic 8 requires Capacitor 8. |
| Capacitor 8.0.2 | Android minSdk 24+, AGP 9.0+ | Bumped minimum from SDK 22 in v7. |
| React 19.2.4 | All listed libraries | Ensure @types/react@19+ for TypeScript. |
| Swiper 12.x | React 18+, Ionic 8+ | Changed to SVG icons in v12. Removed SCSS/LESS support. |
| Vite 7.x | Node.js 18+ | Requires Node LTS (18 or 20). |
| Zustand 5.x | React 18+ | Version 5 has breaking changes from v4 (middleware signatures). |

## Architecture Patterns

### State Management Strategy

For this app size (5-20 images, simple settings):

```typescript
// Use Zustand for:
// - Image metadata array
// - Carousel settings (speed, transition)
// - UI state (settings visible, current image index)

// Preferences API for:
// - Persisted settings
// - Image metadata store (JSON serialized)

// Local state (useState) for:
// - Form inputs
// - Temporary UI states
```

### File Organization

```
src/
├── components/          # Reusable UI components
│   ├── ImageCarousel.tsx
│   └── SettingsForm.tsx
├── stores/              # Zustand stores
│   ├── useImageStore.ts
│   └── useSettingsStore.ts
├── hooks/               # Custom hooks
│   ├── useCapacitorCamera.ts
│   └── usePreferences.ts
├── pages/               # Route pages
│   ├── Gallery.tsx
│   └── Settings.tsx
├── types/               # TypeScript types
│   └── image.types.ts
└── utils/               # Helper functions
    └── imageStorage.ts
```

### Image Storage Pattern

```typescript
// Store metadata in Preferences as JSON
interface ImageMetadata {
  id: string;
  fileName: string;
  displayName: string;
  price?: number;
  sold: boolean;
  order: number;
}

// Store actual image files using Filesystem API
// Path: <APP_DATA_DIR>/images/<filename>
// Reference by filename in metadata
```

## Sources

**Version Information:**
- GitHub Releases (Capacitor): https://github.com/ionic-team/capacitor/releases (8.0.2 - Jan 2026)
- GitHub Releases (Ionic): https://github.com/ionic-team/ionic-framework/releases (8.7.17 - Jan 2026)
- GitHub Releases (Swiper): https://github.com/nolimits4web/swiper/releases (12.1.0 - Jan 2026)
- npm registry queries: React 19.2.4, TypeScript 5.9.3, Vite 7.3.1, Zustand 5.0.11
- Capacitor Docs: https://capacitorjs.com/docs (v8 version confirmation)

**Plugin Compatibility:**
- Capacitor Plugins Repo: https://github.com/ionic-team/capacitor-plugins (versions aligned to Capacitor 8)
- Capacitor API Docs: https://capacitorjs.com/docs/apis (official plugin versions)

**Best Practices:**
- Ionic React Tutorial: https://ionicframework.com/docs/react/your-first-app (PWA Elements, project structure)
- Swiper Official Docs: https://swiperjs.com/ (React integration patterns)

**Confidence Level:** HIGH - All versions verified from official sources (GitHub releases, npm registry) within last 60 days. Capacitor 8 is latest stable as of Jan 2026. Ionic React 8.7.17 is current as of Jan 2026.

---
*Stack research for: Gallery - Mobile Slideshow App (Android)*
*Researched: February 9, 2026*
