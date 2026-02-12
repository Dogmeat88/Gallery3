---
wave: 1
depends_on: []
files_modified:
  - package.json
  - src/App.tsx
  - capacitor.config.ts
  - android/app/src/main/AndroidManifest.xml
autonomous: auto
---

# PLAN-01: Ionic Project Initialization

**Objective:** Create Ionic React project with Vite, install core dependencies (Capacitor, Swiper, Zustand), and add Android platform with basic configuration.

**Why:** Establishes technical foundation with correct stack (TECH-01 through TECH-05). Must get project structure right from start—retrofitting build tooling or changing frameworks mid-project is expensive.

**Context:**
- @.planning/phases/01-foundation-basic-display/01-RESEARCH.md (lines 1-300: Standard Stack, Project Structure)
- @.planning/REQUIREMENTS.md (TECH-01 through TECH-05)

---

## Tasks

<task id="01-create-ionic-project" type="auto">
<files>
- package.json (created)
- src/App.tsx (created)
- src/main.tsx (created)
- vite.config.ts (created)
- tsconfig.json (created)
- index.html (created)
</files>

<action>
Create Ionic React project using official CLI with Vite template:

1. Run: `ionic start gallery-gsd blank --type=react --capacitor`
   - Use "blank" template (minimal starting point)
   - Type: `react` (not Angular or Vue)
   - Include Capacitor integration flag

2. Verify created structure:
   - package.json includes: @ionic/react 8.x, react 19.x, vite 7.x
   - src/App.tsx exists with IonApp wrapper
   - vite.config.ts configured for Ionic React
   - capacitor.config.ts exists

3. If prompted for package manager, select npm

AVOID:
- Using Webpack template (Vite is faster, official recommendation per research)
- Using "tabs" or "sidemenu" templates (we need custom blank slate)
- Skipping Capacitor flag (we need native Android)
</action>

<verify>
- Run `npm run dev` successfully starts development server
- Browser shows blank Ionic app with ion-app wrapper
- package.json has @ionic/react ^8.7.0, react ^19.2.0, vite ^7.3.0
- capacitor.config.ts exists with appId configured
</verify>

<done>
Ionic React project created with Vite, runs on http://localhost:5173, blank canvas ready for development
</done>
</task>

<task id="02-install-dependencies" type="auto">
<files>
- package.json (modified - dependencies added)
- package-lock.json (modified)
</files>

<action>
Install all Phase 1 dependencies in correct versions per research:

1. Core Capacitor plugins (official):
   ```bash
   npm install @capacitor/filesystem@8.0.0 @capacitor/preferences@8.0.0 \
     @capacitor/screen-orientation@8.0.0 @capacitor/status-bar@8.0.0 \
     @capacitor/splash-screen@8.0.0
   ```

2. UI and state management:
   ```bash
   npm install swiper@12.1.0 zustand@5.0.11 @ionic/pwa-elements
   ```

3. Community plugin for keep-awake:
   ```bash
   npm install @capawesome/capacitor-keep-awake
   ```

4. Run `npm install` to ensure all peer dependencies resolved

RATIONALE per research:
- Capacitor 8.x plugins for Android compatibility (minSdkVersion 24)
- Swiper 12.x for carousel (ion-slides deprecated since Ionic 6)
- Zustand 5.x for lightweight state management (simpler than Redux for this app size)
- @ionic/pwa-elements for web camera fallback during browser testing

AVOID:
- Using @capacitor/storage (deprecated, renamed to preferences in v4)
- Installing older Swiper versions (< 12.0 lacks modern mobile gesture improvements)
- Cordova plugins (Cordova is deprecated ecosystem)
</action>

<verify>
- `npm list @capacitor/filesystem` shows 8.0.0
- `npm list swiper` shows 12.1.0
- `npm list zustand` shows 5.0.11
- `npm list @capawesome/capacitor-keep-awake` shows installed
- No peer dependency warnings in npm install output
</verify>

<done>
All dependencies installed with correct versions, no peer dependency conflicts
</done>
</task>

<task id="03-add-android-platform" type="auto">
<files>
- android/app/src/main/AndroidManifest.xml (created)
- android/app/build.gradle (created)
- android/build.gradle (created)
- capacitor.config.ts (modified - Android configuration)
- src/main.tsx (modified - PWA elements registration)
</files>

<action>
Add Android platform and configure Capacitor for native Android integration:

1. Add Android platform:
   ```bash
   npx cap add android
   ```
   - Creates android/ directory with Gradle project
   - Generates AndroidManifest.xml and build configuration

2. Configure capacitor.config.ts for Android optimization:
   ```typescript
   import { CapacitorConfig } from '@capacitor/cli';

   const config: CapacitorConfig = {
     appId: 'com.gallerygsd.app',
     appName: 'Gallery',
     webDir: 'dist',
     server: {
       androidScheme: 'https'  // CRITICAL: Use HTTPS scheme for Android content access
     },
     plugins: {
       SplashScreen: {
         launchShowDuration: 2000,
         backgroundColor: "#000000",
         showSpinner: false,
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

3. Register PWA elements in src/main.tsx for web fallback:
   ```typescript
   import { defineCustomElements } from '@ionic/pwa-elements/loader';
   
   // Add after ReactDOM.render
   defineCustomElements(window);
   ```

4. Verify Android platform ready:
   ```bash
   npx cap sync android
   ```
   - Copies web assets to android/app/src/main/assets/public
   - Updates native project with Capacitor plugins

RATIONALE:
- androidScheme: 'https' required for content:// URI handling (Google Photos support in Phase 2)
- SplashScreen config ensures immersive full-screen from launch
- PWA elements provide web-based camera UI for browser testing (before building to Android)

AVOID:
- Using http scheme (causes content access issues on Android 11+)
- Skipping PWA elements registration (breaks camera testing in browser)
</action>

<verify>
- android/ directory exists with Gradle project structure
- `npx cap sync android` runs without errors
- capacitor.config.ts has appId: 'com.gallerygsd.app' and androidScheme: 'https'
- src/main.tsx imports and calls defineCustomElements
- Run `npx cap open android` successfully opens Android Studio
</verify>

<done>
Android platform added, Capacitor configured, ready to build native Android app
</done>
</task>

---

## Success Criteria

1. ✅ Ionic React 8.x project with Vite 7.x runs in development
2. ✅ All Capacitor 8.x plugins installed (filesystem, preferences, status-bar, screen-orientation, splash-screen)
3. ✅ Swiper 12.x and Zustand 5.x installed for carousel and state management
4. ✅ Android platform added with proper Capacitor configuration
5. ✅ `npx cap sync android` executes successfully, web assets copied to native project

**Measurable:** Commands `npm run dev`, `npx cap sync android`, and `npx cap open android` all execute without errors.

---

## Must-Haves (Goal-Backward)

Phase 1 goal: Working full-screen carousel displaying images with overlays.

To achieve this, we **must have:**
- ✅ Ionic React framework (provides IonPage, IonContent for full-screen layout)
- ✅ Vite build system (fast HMR for development iteration)
- ✅ Capacitor Android platform (enables native display features)
- ✅ Swiper library (carousel implementation)
- ✅ Zustand store (manage image list and carousel state)
- ✅ Filesystem + Preferences APIs (storage for images and metadata)
- ✅ StatusBar + KeepAwake plugins (immersive full-screen display)

All dependencies installed in this plan are **required** for subsequent plans.

---

**Coverage:**
- TECH-01: Ionic React 8.x ✓
- TECH-02: Capacitor 8.x ✓
- TECH-03: Swiper 12.x ✓
- TECH-04: Zustand 5.x ✓
- TECH-05: Vite 7.x ✓

**Next:** PLAN-02 (Type Definitions and State Management)
