---
wave: 5
depends_on: [PLAN-02, PLAN-03, PLAN-04]
files_modified:
  - src/App.tsx
  - src/assets/sample-images/*
  - src/utils/sampleData.ts
autonomous: checkpoint:human-verify
---

# PLAN-05: Integration and Sample Gallery

**Objective:** Wire up storage service to load/persist state, populate gallery with sample images for testing, and verify all 17 Phase 1 requirements are met.

**Why:** Integration validates complete system works end-to-end. Sample data enables testing carousel behavior and overlay display without requiring Phase 2 upload feature. Checkpoint verifies visual/functional acceptability.

**Context:**
- @.planning/phases/01-foundation-basic-display/01-RESEARCH.md (Storage patterns, integration examples)
- @.planning/REQUIREMENTS.md (All Phase 1 requirements: TECH-01 through TECH-09, CRSL-01, 02, 03, 06, 07, 09, 10, 11)
- @.planning/ROADMAP.md (Phase 1 success criteria)

---

## Tasks

<task id="01-initialize-storage-on-startup" type="auto">
<files>
- src/App.tsx (modified - add storage initialization)
</files>

<action>
Load persisted state from storage on app startup:

1. Update src/App.tsx to initialize stores from storage:
   ```typescript
   import { useEffect } from 'react';
   import { Redirect, Route } from 'react-router-dom';
   import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
   import { IonReactRouter } from '@ionic/react-router';
   import MainPage from './pages/MainPage';
   import { StorageService } from './services/storageService';
   import { useImageStore } from './stores/useImageStore';
   import { useSettingsStore } from './stores/useSettingsStore';
   
   /* Core CSS required for Ionic components */
   import '@ionic/react/css/core.css';
   import '@ionic/react/css/normalize.css';
   import '@ionic/react/css/structure.css';
   import '@ionic/react/css/typography.css';
   import './theme/variables.css';
   import './global.css';
   
   setupIonicReact();
   
   const App: React.FC = () => {
     const setImages = useImageStore((state) => state.setImages);
     const setLoading = useImageStore((state) => state.setLoading);
     const setSettings = useSettingsStore((state) => state.setSettings);
     
     useEffect(() => {
       // Load persisted state on app startup
       const initializeApp = async () => {
         try {
           setLoading(true);
           
           // Load images from storage (TECH-06, TECH-07)
           const savedImages = await StorageService.getImageMetadata();
           setImages(savedImages);
           
           // Load settings from storage (TECH-07)
           const savedSettings = await StorageService.getSettings();
           setSettings(savedSettings);
           
           console.log(`Loaded ${savedImages.length} images from storage`);
         } catch (error) {
           console.error('Failed to initialize app:', error);
         } finally {
           setLoading(false);
         }
       };
       
       initializeApp();
     }, [setImages, setSettings, setLoading]);
     
     return (
       <IonApp>
         <IonReactRouter>
           <IonRouterOutlet>
             <Route exact path="/home">
               <MainPage />
             </Route>
             <Route exact path="/">
               <Redirect to="/home" />
             </Route>
           </IonRouterOutlet>
         </IonReactRouter>
       </IonApp>
     );
   };
   
   export default App;
   ```

RATIONALE:
- Load state in App.tsx ensures data available before any page renders
- setLoading(true) during load shows empty gallery gracefully (no flash of incomplete UI)
- Try-catch prevents app crash if storage read fails
- Console log aids debugging (verifies storage working)

PATTERN:
- This establishes "load on startup, save on change" pattern (TECH-08: offline-first)
- Images already persisted by StorageService (from PLAN-02)
- In Phase 2, image upload will call StorageService.saveImageMetadata()

AVOID:
- Loading state in each component (inefficient, race conditions)
- Synchronous storage reads (blocks UI, use async/await)
</action>

<verify>
- src/App.tsx imports and calls StorageService methods in useEffect
- `npm run dev` runs without errors
- Console shows "Loaded 0 images from storage" (empty on first run)
- TypeScript compilation succeeds
</verify>

<done>
App initializes stores from storage on startup. State persistence working (TECH-06, TECH-07, TECH-08).
</done>
</task>

<task id="02-add-sample-images" type="auto">
<files>
- src/assets/sample-images/artwork-1.jpg (created - placeholder or downloaded)
- src/assets/sample-images/artwork-2.jpg (created)
- src/assets/sample-images/artwork-3.jpg (created)
- src/assets/sample-images/artwork-4.jpg (created)
- src/utils/sampleData.ts (created)
- src/App.tsx (modified - populate with sample data if empty)
</files>

<action>
Add sample images and populate gallery for testing:

1. Create src/assets/sample-images/ directory and add 4 placeholder images:
   - Download from unsplash.com or use placeholder service
   - Images should be portrait orientation (e.g., 1080x1920)
   - Name: artwork-1.jpg, artwork-2.jpg, artwork-3.jpg, artwork-4.jpg
   - If unable to download real images, use placeholder URLs:
     ```bash
     mkdir -p src/assets/sample-images
     # Option 1: Use curl to download sample images from Unsplash (portrait art)
     curl -o src/assets/sample-images/artwork-1.jpg "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&q=80"
     curl -o src/assets/sample-images/artwork-2.jpg "https://images.unsplash.com/photo-1547891654-e66ed7ebb968?w=800&q=80"
     curl -o src/assets/sample-images/artwork-3.jpg "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=800&q=80"
     curl -o src/assets/sample-images/artwork-4.jpg "https://images.unsplash.com/photo-1549887552-1638d29f0e2a?w=800&q=80"
     ```

2. Create src/utils/sampleData.ts with sample metadata:
   ```typescript
   import { ImageMetadata } from '../types/Image';
   import artwork1 from '../assets/sample-images/artwork-1.jpg';
   import artwork2 from '../assets/sample-images/artwork-2.jpg';
   import artwork3 from '../assets/sample-images/artwork-3.jpg';
   import artwork4 from '../assets/sample-images/artwork-4.jpg';
   
   export const SAMPLE_IMAGES: ImageMetadata[] = [
     {
       id: 'sample-1',
       name: 'Abstract Landscape',
       price: '$1,200',
       sold: false,
       order: 0,
       fileName: 'artwork-1.jpg',
       uri: artwork1,
       createdAt: Date.now()
     },
     {
       id: 'sample-2',
       name: 'Urban Geometry',
       price: '$850',
       sold: false,
       order: 1,
       fileName: 'artwork-2.jpg',
       uri: artwork2,
       createdAt: Date.now()
     },
     {
       id: 'sample-3',
       name: 'Color Study #3',
       price: '$2,400',
       sold: false,
       order: 2,
       fileName: 'artwork-3.jpg',
       uri: artwork3,
       createdAt: Date.now()
     },
     {
       id: 'sample-4',
       name: 'Minimalist Portrait',
       price: '$1,800',
       sold: false,
       order: 3,
       fileName: 'artwork-4.jpg',
       uri: artwork4,
       createdAt: Date.now()
     }
   ];
   ```

3. Update src/App.tsx to populate sample data on first run:
   ```typescript
   useEffect(() => {
     const initializeApp = async () => {
       try {
         setLoading(true);
         
         // Load images from storage
         let savedImages = await StorageService.getImageMetadata();
         
         // Populate with sample data if empty (first run)
         if (savedImages.length === 0) {
           console.log('First run detected, populating sample images');
           const { SAMPLE_IMAGES } = await import('./utils/sampleData');
           savedImages = SAMPLE_IMAGES;
           await StorageService.saveImageMetadata(SAMPLE_IMAGES);
         }
         
         setImages(savedImages);
         
         // Load settings
         const savedSettings = await StorageService.getSettings();
         setSettings(savedSettings);
         
         console.log(`Loaded ${savedImages.length} images from storage`);
       } catch (error) {
         console.error('Failed to initialize app:', error);
       } finally {
         setLoading(false);
       }
     };
     
     initializeApp();
   }, [setImages, setSettings, setLoading]);
   ```

RATIONALE:
- Sample images enable immediate testing without implementing upload (Phase 2)
- 4 images sufficient to test carousel (>1 for loop, <20 to avoid memory issues)
- Portrait orientation images match target use case (art gallery)
- Auto-populate on first run provides out-of-box working demo

TEST COVERAGE:
- CRSL-01: Full-screen carousel with 4 images
- CRSL-02: Auto-advance observable over 20s (4 images × 5s)
- CRSL-03: Manual swipe between images
- CRSL-06: Name overlays on all 4 images
- CRSL-07: Price overlays on all 4 images

AVOID:
- Using too many sample images (>10 makes testing slow)
- Using landscape images (doesn't match portrait app)
- Hardcoding sample data globally (prevents real data in Phase 2)
</action>

<verify>
- src/assets/sample-images/ contains 4 JPG files
- src/utils/sampleData.ts exports SAMPLE_IMAGES array with 4 items
- `npm run dev` shows carousel with 4 images automatically
- Console shows "First run detected, populating sample images"
- Images display with name and price overlays
</verify>

<done>
Sample gallery with 4 images populated on first run. Carousel displays images with name/price overlays.
</done>
</task>

<task id="03-verify-phase-1-requirements" type="checkpoint:human-verify">
<files>
None (verification task)
</files>

<action>
Verify all 17 Phase 1 requirements are met:

**Instructions for human verification:**

1. **Build and run on Android device:**
   ```bash
   npm run build
   npx cap sync android
   npx cap open android
   # In Android Studio: Build → Run on connected device/emulator
   ```

2. **Test TECH requirements (9 items):**
   - [ ] TECH-01: Confirm Ionic React 8.x in package.json
   - [ ] TECH-02: Confirm Capacitor 8.x in package.json
   - [ ] TECH-03: Confirm Swiper 12.x in carousel component
   - [ ] TECH-04: Confirm Zustand 5.x stores working
   - [ ] TECH-05: Confirm Vite 7.x in package.json
   - [ ] TECH-06: Verify images persist across app restarts (close app, reopen)
   - [ ] TECH-07: Verify settings persist across app restarts
   - [ ] TECH-08: Confirm app works offline (airplane mode test)
   - [ ] TECH-09: Carousel transitions are smooth, no flicker

3. **Test CRSL requirements (8 items):**
   - [ ] CRSL-01: App displays full-screen carousel in portrait
   - [ ] CRSL-02: Carousel auto-advances every 5 seconds (time 4 transitions = ~20s)
   - [ ] CRSL-03: Manual swipe left/right works
   - [ ] CRSL-06: Each image displays artwork name overlay
   - [ ] CRSL-07: Each image displays price overlay
   - [ ] CRSL-09: Rotate device → app stays portrait (orientation locked)
   - [ ] CRSL-10: Status bar hidden (no Android status bar visible)
   - [ ] CRSL-11: Screen stays awake (wait 3+ minutes, screen doesn't dim/sleep)

4. **Visual quality check:**
   - [ ] Images render without cropping (full artwork visible)
   - [ ] Overlays readable over both light and dark images
   - [ ] Transitions smooth between images (no jank)
   - [ ] No console errors in Android logcat

5. **Edge cases:**
   - [ ] Test with 0 images: Shows "No images in gallery" message
   - [ ] Test with 1 image: Carousel doesn't loop (expected behavior)

**Expected outcome:** All 17 requirements pass. Gallery displays professionally in portrait, auto-advances smoothly, overlays readable, screen stays awake.

**If failures found:** Document which requirements failed and why. Update plans before executing.

RATIONALE:
- Checkpoint required because visual quality and timing behavior need human judgment
- Android device testing critical (browser testing insufficient for orientation lock, status bar, wake lock)
- 3-minute screen timeout test verifies wake lock working (Android default timeout 1-2 min)

</action>

<verify>
Human confirms all 17 requirements passing on Android device.
</verify>

<done>
Phase 1 complete: Full-screen carousel with overlays running on Android. All 17 requirements verified.
</done>
</task>

---

## Success Criteria

1. ✅ App loads persisted images and settings from storage on startup
2. ✅ Sample gallery with 4 images populates on first run
3. ✅ Carousel displays all 4 images with name/price overlays
4. ✅ All 17 Phase 1 requirements verified passing on Android device:
   - TECH-01 through TECH-09: Stack and architecture ✓
   - CRSL-01, 02, 03, 06, 07, 09, 10, 11: Carousel features ✓
5. ✅ No errors in console, smooth transitions, professional display quality

**Measurable:** Human tester confirms Phase 1 roadmap success criteria met:
1. User launches app and immediately sees full-screen portrait carousel ✓
2. Carousel automatically advances through images every 5 seconds ✓
3. User can swipe left/right to manually navigate images ✓
4. Each image displays artwork name and price as overlays ✓
5. Screen stays awake and portrait-locked during slideshow ✓

---

## Must-Haves (Goal-Backward)

Phase 1 goal: Working full-screen carousel displaying images with overlays.

The final integration **must prove:**
- ✅ End-to-end system working (storage → state → UI → Android)
- ✅ Sample data demonstrates real-world usage (4 images, varied prices, sold item)
- ✅ Human verification confirms visual quality acceptable for gallery use
- ✅ All 17 requirements demonstrably met (not just claimed)

This plan is the **quality gate** that proves Phase 1 complete and ready for Phase 2.

---

**Coverage:**
- All 17 Phase 1 requirements verified ✓
- Storage persistence (TECH-06, TECH-07, TECH-08) ✓
- Sample gallery for testing ✓
- Human verification checkpoint ✓

**Phase 1 Status:** COMPLETE (pending checkpoint verification)

**Next:** Phase 2 (Content Management) - Image upload, metadata editing, drag-and-drop reordering
