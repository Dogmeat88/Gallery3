---
wave: 3
depends_on: [PLAN-02]
files_modified:
  - src/pages/MainPage.tsx
  - src/components/Carousel.tsx
  - src/App.tsx
  - src/global.css
autonomous: auto
---

# PLAN-03: Full-Screen Carousel with Overlays

**Objective:** Create MainPage with full-screen Swiper carousel, implement auto-advance with hardcoded 5-second speed, add manual swipe navigation, and display image name/price overlays.

**Why:** Core feature delivery for Phase 1. Implements 5 carousel requirements (CRSL-01, 02, 03, 06, 07). Must handle gesture conflicts, memory optimization (virtual slides), and smooth transitions per research.

**Context:**
- @.planning/phases/01-foundation-basic-display/01-RESEARCH.md (lines 200-400: Swiper patterns, carousel examples, virtual slides)
- @.planning/REQUIREMENTS.md (CRSL-01, CRSL-02, CRSL-03, CRSL-06, CRSL-07)

---

## Tasks

<task id="01-create-mainpage-swiper" type="auto">
<files>
- src/pages/MainPage.tsx (created)
- src/App.tsx (modified - add routing)
- src/global.css (modified - add full-screen styles)
</files>

<action>
Create MainPage with full-screen Swiper carousel:

1. Create src/pages/MainPage.tsx:
   ```typescript
   import React from 'react';
   import { IonPage, IonContent } from '@ionic/react';
   import Carousel from '../components/Carousel';
   import { useImageStore } from '../stores/useImageStore';
   import './MainPage.css';
   
   const MainPage: React.FC = () => {
     const images = useImageStore((state) => state.images);
     const setCurrentIndex = useImageStore((state) => state.setCurrentIndex);
     
     return (
       <IonPage>
         <IonContent fullscreen className="main-page-content">
           {images.length > 0 ? (
             <Carousel 
               images={images}
               onSlideChange={setCurrentIndex}
             />
           ) : (
             <div className="empty-gallery">
               <p>No images in gallery</p>
             </div>
           )}
         </IonContent>
       </IonPage>
     );
   };
   
   export default MainPage;
   ```

2. Create src/pages/MainPage.css:
   ```css
   .main-page-content {
     --background: #000;
   }
   
   .empty-gallery {
     display: flex;
     align-items: center;
     justify-content: center;
     height: 100%;
     color: #fff;
     font-size: 18px;
   }
   ```

3. Update src/App.tsx to add routing:
   ```typescript
   import { Redirect, Route } from 'react-router-dom';
   import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
   import { IonReactRouter } from '@ionic/react-router';
   import MainPage from './pages/MainPage';
   
   /* Core CSS required for Ionic components */
   import '@ionic/react/css/core.css';
   /* Basic CSS for apps built with Ionic */
   import '@ionic/react/css/normalize.css';
   import '@ionic/react/css/structure.css';
   import '@ionic/react/css/typography.css';
   /* Theme variables */
   import './theme/variables.css';
   
   setupIonicReact();
   
   const App: React.FC = () => (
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
   
   export default App;
   ```

4. Add full-screen styles to src/global.css (or create if doesn't exist):
   ```css
   /* Full-screen immersive display */
   body {
     margin: 0;
     padding: 0;
     overflow: hidden;
   }
   
   ion-content {
     --padding-start: 0;
     --padding-end: 0;
     --padding-top: 0;
     --padding-bottom: 0;
   }
   ```

RATIONALE:
- IonPage + IonContent provide full-screen layout (CRSL-01 requirement)
- fullscreen attribute on IonContent removes padding for immersive display
- Routing setup enables future SettingsPage navigation (Phase 3)
- Empty state handles initial app launch before images loaded

AVOID:
- Using div instead of IonPage (breaks Ionic navigation stack)
- Inline styles (hard to maintain, prefer CSS classes)
</action>

<verify>
- src/pages/MainPage.tsx created with IonPage wrapper
- src/App.tsx imports MainPage and sets up routing to /home
- `npm run dev` shows MainPage component (currently empty gallery state)
- TypeScript compilation succeeds
</verify>

<done>
MainPage created with full-screen IonContent, routing configured, empty gallery state displays.
</done>
</task>

<task id="02-implement-carousel-autoplay" type="auto">
<files>
- src/components/Carousel.tsx (created)
- src/components/Carousel.css (created)
- package.json (modified - add swiper CSS imports if needed)
</files>

<action>
Create Carousel component with Swiper, auto-advance, and manual swipe:

1. Create src/components/Carousel.tsx:
   ```typescript
   import React, { useRef } from 'react';
   import { Swiper, SwiperSlide } from 'swiper/react';
   import { Autoplay } from 'swiper/modules';
   import type { Swiper as SwiperType } from 'swiper';
   import { ImageMetadata } from '../types/Image';
   import 'swiper/css';
   import './Carousel.css';
   
   interface CarouselProps {
     images: ImageMetadata[];
     onSlideChange?: (index: number) => void;
   }
   
   const Carousel: React.FC<CarouselProps> = ({ images, onSlideChange }) => {
     const swiperRef = useRef<SwiperType | null>(null);
     
     const handleSlideChange = (swiper: SwiperType) => {
       onSlideChange?.(swiper.activeIndex);
     };
     
     return (
       <Swiper
         modules={[Autoplay]}
         autoplay={{
           delay: 5000,  // 5 seconds per CRSL-02 (Phase 3 will add configuration)
           disableOnInteraction: false
         }}
         loop={images.length > 1}
         virtual={true}  // CRITICAL: Prevent loading all images (memory optimization per research)
         speed={600}  // Transition duration
         onSwiper={(swiper) => { swiperRef.current = swiper; }}
         onSlideChange={handleSlideChange}
         className="full-screen-swiper"
       >
         {images.map((image, index) => (
           <SwiperSlide key={image.id} virtualIndex={index}>
             {/* Image content added in next task */}
             <div className="slide-placeholder">Slide {index + 1}</div>
           </SwiperSlide>
         ))}
       </Swiper>
     );
   };
   
   export default Carousel;
   ```

2. Create src/components/Carousel.css:
   ```css
   .full-screen-swiper {
     width: 100%;
     height: 100%;
   }
   
   .slide-placeholder {
     display: flex;
     align-items: center;
     justify-content: center;
     height: 100%;
     background: #222;
     color: #fff;
     font-size: 24px;
   }
   ```

RATIONALE per research Pattern 2 (Swiper for Carousel):
- virtual={true} prevents loading all images at once (Pitfall 6 - memory optimization)
- disableOnInteraction: false keeps autoplay running after manual swipe
- Hardcoded 5000ms delay per CRSL-02 (Phase 3 will add configuration UI)
- loop={images.length > 1} handles edge case of single image

AVOID per research:
- NOT enabling virtual slides (causes memory issues with >5 images)
- Using disableOnInteraction: true (would stop autoplay after swipe)
- Loading all images upfront (defeats virtual slides)
</action>

<verify>
- src/components/Carousel.tsx created with Swiper integration
- Component accepts images prop and displays slide placeholders
- Autoplay advances slides every 5 seconds
- Manual swipe works (autoplay continues)
- TypeScript compilation succeeds
</verify>

<done>
Carousel component created with Swiper, auto-advance (5s hardcoded), manual swipe enabled, virtual slides enabled.
</done>
</task>

<task id="03-add-image-overlays" type="auto">
<files>
- src/components/Carousel.tsx (modified - add image rendering and overlays)
- src/components/Carousel.css (modified - add overlay styles)
</files>

<action>
Add image rendering with name and price overlays:

1. Update src/components/Carousel.tsx SwiperSlide content:
   ```typescript
   {images.map((image, index) => (
     <SwiperSlide key={image.id} virtualIndex={index}>
       <div className="carousel-slide">
         <img 
           src={image.uri} 
           alt={image.name}
           className="carousel-image"
           loading="lazy"
         />
         <div className="image-overlay">
           <div className="overlay-content">
             <h2 className="artwork-name">{image.name}</h2>
             <p className="artwork-price">{image.price}</p>
           </div>
         </div>
       </div>
     </SwiperSlide>
   ))}
   ```

2. Update src/components/Carousel.css with overlay styles:
   ```css
   .carousel-slide {
     position: relative;
     width: 100%;
     height: 100%;
     background: #000;
   }
   
   .carousel-image {
     width: 100%;
     height: 100%;
     object-fit: contain;  /* Preserve aspect ratio, no cropping */
   }
   
   .image-overlay {
     position: absolute;
     bottom: 0;
     left: 0;
     right: 0;
     background: linear-gradient(
       to top,
       rgba(0, 0, 0, 0.9) 0%,
       rgba(0, 0, 0, 0.6) 50%,
       transparent 100%
     );
     padding: 40px 30px 30px;
     pointer-events: none;  /* Allow swipe gestures through overlay */
   }
   
   .overlay-content {
     color: #fff;
     text-align: left;
   }
   
   .artwork-name {
     margin: 0 0 8px 0;
     font-size: 28px;
     font-weight: 600;
     text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
   }
   
   .artwork-price {
     margin: 0;
     font-size: 22px;
     font-weight: 400;
     opacity: 0.9;
     text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
   }
   
   /* Remove placeholder styles */
   .slide-placeholder {
     display: none;
   }
   ```

RATIONALE:
- object-fit: contain preserves artwork aspect ratio without cropping (critical for art display)
- Gradient overlay ensures text readable over any background
- pointer-events: none allows swipe gestures through overlay
- Text shadows improve readability over light images
- Portrait orientation optimized (overlay at bottom, tall aspect ratio supported)

STYLING CHOICES:
- Bottom overlay (standard gallery practice, non-intrusive)
- Large readable text (28px name, 22px price) for gallery viewing distance

AVOID:
- object-fit: cover (crops artwork, unacceptable for art display)
- Fixed overlay position (can obscure artwork)
- Small text (< 18px unreadable from gallery viewing distance)
</action>

<verify>
- Images render with proper aspect ratio (no cropping)
- Name overlay displays at bottom of each image
- Price overlay displays below name
- Overlays don't block swipe gestures
- Text readable over both light and dark images
</verify>

<done>
Carousel displays images with name/price overlays. Images render full-screen with proper aspect ratio.
</done>
</task>

---

## Success Criteria

1. ✅ MainPage displays full-screen Swiper carousel with IonContent fullscreen
2. ✅ Carousel auto-advances every 5 seconds (hardcoded)
3. ✅ Manual left/right swipe works (autoplay continues)
4. ✅ Each image displays name overlay at bottom
5. ✅ Each image displays price overlay below name
6. ✅ Virtual slides enabled for memory optimization (only loads current + adjacent)
7. ✅ Images preserve aspect ratio (object-fit: contain, no cropping)

**Measurable:** Open MainPage with sample images, observe 5-second auto-advance, swipe manually and verify autoplay continues, confirm overlays visible.

---

## Must-Haves (Goal-Backward)

Phase 1 goal: Working full-screen carousel displaying images with overlays.

To achieve this, we **must have:**
- ✅ Full-screen IonPage/IonContent (immersive display)
- ✅ Swiper with Autoplay module (auto-advance)
- ✅ Manual swipe navigation (CRSL-03)
- ✅ Name and price overlays (CRSL-06, CRSL-07)
- ✅ Virtual slides (memory optimization)
- ✅ Hardcoded 5-second speed (Phase 3 adds configuration)

This plan delivers the **core carousel functionality** that defines Phase 1 success.

---

**Coverage:**
- CRSL-01: Full-screen carousel in portrait ✓
- CRSL-02: Auto-advance at 5s (hardcoded) ✓
- CRSL-03: Manual swipe navigation ✓
- CRSL-06: Name overlay ✓
- CRSL-07: Price overlay ✓
- TECH-03: Swiper 12.x implementation ✓
- TECH-09: Smooth transitions (virtual slides) ✓

**Next:** PLAN-04 (Android Display Configuration)
