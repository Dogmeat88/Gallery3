# Roadmap: Gallery

**Created:** 2026-02-09  
**Goal:** Deliver portrait-mode Android slideshow app for artists displaying artwork with pricing at galleries

## Phases

### Phase 1: Foundation & Basic Display

**Goal:** Get a working full-screen carousel displaying images with overlays

**Requirements:**
- TECH-01: Built with Ionic React 8.x framework
- TECH-02: Uses Capacitor 8.x for native Android integration
- TECH-03: Uses Swiper 12.x for carousel implementation
- TECH-04: Uses Zustand 5.x for state management
- TECH-05: Uses Vite 7.x for build tooling
- TECH-06: Image files stored via Capacitor Filesystem API (Directory.Data)
- TECH-07: Settings and metadata stored via Capacitor Preferences API
- TECH-08: App operates fully offline with local storage
- TECH-09: Smooth carousel transitions without flicker on mid-range tablets
- CRSL-01: App displays full-screen automatic image carousel in portrait orientation
- CRSL-02: Carousel advances automatically at configurable speed (default 5000ms)
- CRSL-03: User can swipe left/right to manually navigate between images
- CRSL-06: Each image displays artwork name overlay
- CRSL-07: Each image displays price overlay
- CRSL-09: Screen locked to portrait orientation throughout app
- CRSL-10: Status bar hidden for full-screen immersive display
- CRSL-11: Screen timeout prevented during active slideshow

**Success Criteria:**
1. User launches app and immediately sees full-screen portrait carousel
2. Carousel automatically advances through images every 5 seconds
3. User can swipe left/right to manually navigate images
4. Each image displays artwork name and price as overlays
5. Screen stays awake and portrait-locked during slideshow

**Coverage:** 17 requirements

---

### Phase 2: Content Management

**Goal:** Enable artists to build and manage their gallery content

**Requirements:**
- IMG-01: Artist can upload images from device file system
- IMG-02: Artist can upload images from Google Photos (content:// URI support)
- IMG-03: Uploaded images automatically resized to max 2048px for memory optimization
- IMG-04: Artist can delete images from gallery
- IMG-05: Artist can reorder images via drag-and-drop to control display sequence
- IMG-06: Artist can preview images in management interface
- IMG-07: Gallery handles 5-20 high-resolution images without performance degradation
- META-01: Each image has editable Display Name field
- META-02: Each image has editable Display Order field for sequencing
- META-03: Each image has editable Price field
- META-04: Each image has Sold checkbox to mark availability status
- META-05: Metadata editing accessible from settings page
- META-06: Metadata changes persist to local storage
- META-07: Metadata loads on app startup from persistent storage
- CRSL-08: Sold items display with clear SOLD badge/overlay on carousel

**Success Criteria:**
1. User can upload images from device storage and Google Photos
2. User can edit name, price, and display order for any image
3. User can delete images from their gallery
4. User can drag-and-drop to reorder image sequence
5. When user marks item as sold, SOLD badge appears on carousel

**Coverage:** 15 requirements

---

### Phase 3: Configuration & Protection

**Goal:** Add carousel configuration and protect settings from gallery visitors

**Requirements:**
- SET-01: Settings accessed via long-press gesture on screen corner (2-3 second duration)
- SET-02: Long-press gesture hidden from UI (no visible settings button on main display)
- SET-03: Settings page displays back arrow icon to return to main display
- SET-04: Hidden access prevents accidental tampering by gallery visitors
- CFG-01: Artist can adjust carousel speed in milliseconds from settings
- CFG-02: Artist can select transition effect (fade, slide left, slide right) from settings
- CFG-03: Artist can adjust pause duration after manual swipe from settings
- CFG-04: Settings changes apply immediately to active carousel
- CFG-05: Configuration persists to local storage
- CFG-06: Configuration loads on app startup
- CRSL-04: After manual swipe, carousel pauses for configurable duration (default 10000ms)
- CRSL-05: Carousel supports configurable transition effects (fade, slide left, slide right)

**Success Criteria:**
1. User long-presses screen corner to access hidden settings
2. User adjusts carousel speed and sees immediate effect on display
3. User selects different transition effects (fade/slide)
4. User configures pause duration after manual swipe
5. Gallery visitors cannot accidentally access settings (no visible button)

**Coverage:** 12 requirements

---

## Summary

**Total v1 Requirements:** 44  
**Phase 1:** 17 requirements (Foundation & Basic Display)  
**Phase 2:** 15 requirements (Content Management)  
**Phase 3:** 12 requirements (Configuration & Protection)  
**Coverage:** 44/44 (100%)

**Delivery Sequence:**
1. Foundation & Basic Display → Working slideshow with hardcoded images
2. Content Management → Artist can populate their own gallery
3. Configuration & Protection → Production-ready for public gallery display

---
*Roadmap created: 2026-02-09*
