# Codebase Concerns

**Analysis Date:** 2026-02-09

## Tech Debt

**None yet - greenfield project:**
- Issue: No implementation code exists yet
- Impact: No technical debt at this stage
- Note: Monitor for shortcuts during initial development phase

## Specification Gaps

**Image upload source ambiguity:**
- Issue: Spec mentions "goodle photos" (typo: Google Photos) and device file system, but integration requirements unclear
- Impact: Google Photos API integration significantly more complex than local file upload; requires OAuth, API keys, quota management
- Files: None yet - affects future Settings page implementation
- Recommendations: Clarify if Google Photos is MVP requirement or future enhancement; consider starting with device filesystem only

**Image metadata storage undefined:**
- Issue: Spec requires Display Name, Display Order, Price, Sold Checkbox but no storage mechanism defined
- Impact: Need to choose storage: IndexedDB, localStorage, or backend database; affects offline capability and data sync
- Recommendations: Define data persistence strategy early; recommend IndexedDB for offline-first mobile app with eventual sync capability

**Carousel pause behavior edge cases:**
- Issue: Spec states "pause automatic carousel for a configurable amount of time (default 10000ms)" after swipe, but unclear if additional swipes reset timer
- Impact: UX confusion if multiple rapid swipes don't reset pause timer
- Recommendations: Define pause timer reset behavior; recommend each swipe resets the 10-second countdown

**Settings persistence not specified:**
- Issue: No mention of how carousel speed and transition effect settings are persisted
- Impact: User frustration if settings reset on app restart
- Recommendations: Use Capacitor Preferences plugin for persistent key-value storage; document settings schema

**Image order management UI unclear:**
- Issue: Spec says "Change display order" but doesn't specify drag-and-drop vs. numeric input vs. up/down arrows
- Impact: Affects complexity estimate and UX consistency
- Recommendations: Clarify preferred pattern; recommend drag-and-drop with react-beautiful-dnd or similar for mobile-friendly reordering

## Known Technology Stack Issues

**Ionic React + Capacitor on Android:**
- Risk: Known issues with gesture conflicts between Ionic's gesture system and custom swipe handlers
- Current mitigation: None - not implemented yet
- Files: Will affect Main page carousel implementation
- Recommendations: Use Ionic's `<IonGesture>` component instead of custom touch handlers; test swipe sensitivity early on physical Android devices

**Ionic icon library limitations:**
- Risk: Spec requires specific icons (cog, back arrow) - Ionicons may not have exact matches or icons may not meet brand expectations
- Current mitigation: None
- Recommendations: Verify required icons exist in Ionicons before implementation; have fallback to custom SVG icons if needed

**Image loading performance on Android:**
- Risk: Large images (photos from device) can cause memory issues and crashes on mid/low-end Android devices
- Current mitigation: None
- Files: Will affect carousel image rendering
- Recommendations: Implement image compression/resizing on upload; use Capacitor Filesystem to cache optimized versions; lazy load images; progressive loading with blur-up technique

**Capacitor Filesystem API quota limits:**
- Risk: No quota management specified; users could fill device storage with high-res images
- Current mitigation: None
- Recommendations: Implement storage quota checking; warn users when approaching limits; provide storage management UI

## Security Considerations

**Image upload validation missing:**
- Risk: Spec has image upload but no mention of file type validation, size limits, or malicious file prevention
- Current mitigation: None - not implemented
- Files: Settings page image upload feature
- Recommendations: 
  - Validate file types (only image MIME types: image/jpeg, image/png, image/webp)
  - Implement max file size limit (recommend 10MB per image)
  - Scan file headers to prevent disguised executables
  - Use Capacitor Camera plugin with type restrictions where possible

**Price data handling:**
- Risk: Price field in metadata has no validation rules; could store invalid/malicious content
- Current mitigation: None
- Recommendations: Define price format validation (decimal, currency); sanitize input; consider encryption if storing actual sales data

**No authentication/authorization:**
- Risk: Spec describes single-user app with no login, but images and metadata could contain sensitive content
- Current mitigation: Relies on Android device security
- Recommendations: Document that security relies on device lock screen; consider optional PIN/biometric lock for app access as enhancement

## Performance Bottlenecks

**Full-screen image carousel on low-end devices:**
- Problem: Rendering multiple full-screen images with transitions can be choppy on older Android devices
- Measurement: Target 60fps transitions; expect issues on devices with <2GB RAM
- Cause: High memory usage for multiple full-resolution images in memory
- Improvement path: 
  - Implement image size optimization (max 1920×1080 for display)
  - Preload only adjacent images (current -1, current, current +1)
  - Use CSS transforms over position changes for better GPU acceleration
  - Profile on target devices (minimum Android 8.0 per Ionic requirements)

**Settings page image list rendering:**
- Problem: Rendering 100+ images with thumbnails and metadata could cause scroll lag
- Measurement: TBD during implementation
- Cause: No virtualization mentioned in spec
- Improvement path: Use react-window or react-virtualized for efficient list rendering; lazy load thumbnails

**Browser-based rendering vs. native:**
- Problem: Ionic runs in WebView (Chromium on Android), not fully native rendering
- Measurement: 16-30ms frame times compared to <8ms for native
- Cause: WebView overhead, JavaScript bridge to native APIs
- Improvement path: Accept tradeoff for Ionic's cross-platform benefits; optimize critical render paths; use native plugins for heavy operations

## Fragile Areas

**Swipe gesture handling:**
- Why fragile: Touch event handling on mobile is complex; conflicts with browser default behaviors (scroll, zoom)
- Common failures: Swipe not detected, conflict with vertical scroll, accidental swipes during zoom
- Safe modification: Use Ionic's gesture system; implement swipe threshold (minimum distance/velocity); add visual feedback
- Test coverage: Must test on physical devices with various screen sizes and touch sensitivities

**Carousel timing coordination:**
- Why fragile: Multiple timers (auto-advance, pause after swipe) can conflict
- Common failures: Timer not resetting properly, carousel advances during manual navigation, memory leaks from uncleared timers
- Safe modification: Single source of truth for carousel state; cleanup timers in useEffect returns; test rapid user interactions
- Test coverage: Unit test timer logic; integration test user interaction sequences

**Image load error handling:**
- Why fragile: Filesystem API can fail; images can be deleted outside app; corrupt files
- Common failures: White screen, broken image icons, app crash on missing file
- Safe modification: Implement error boundaries; fallback placeholder images; graceful degradation
- Test coverage: Test missing files, corrupt files, permission errors

## Scaling Limits

**Local device storage:**
- Current capacity: Varies by device (typical 64-256GB), but users don't dedicate all to one app
- Limit: ~500-1000 high-res images at 5-10MB each = 5-10GB
- Symptoms at limit: Storage quota exceeded errors, device storage warnings, app performance degradation
- Scaling path: Implement cloud backup/sync (future enhancement); warn users at 80% of reasonable quota; provide storage management tools

**Image metadata database:**
- Current capacity: IndexedDB typical limits ~50-100MB before performance degradation
- Limit: ~10,000 image metadata records with current schema
- Symptoms at limit: Slow queries, UI lag when loading image list
- Scaling path: Implement pagination/virtualization; add indexing on frequently queried fields (Display Order); archive old/sold items

**Carousel rendering memory:**
- Current capacity: Typical mid-range Android device: 2-4GB RAM, ~500MB available per app
- Limit: ~10-15 full-resolution images in memory before OOM crashes
- Symptoms at limit: App crashes, system kills app, sluggish performance
- Scaling path: Already planned lazy loading; monitor memory usage; add memory pressure handling

## Dependencies at Risk

**Ionic Framework:**
- Risk: Ionic 7.x (current) has breaking changes from v6; v8 expected 2026
- Impact: Future upgrade path uncertain; potential breaking changes to gestures, routing
- Files: Will affect all UI components
- Migration plan: Pin to specific Ionic 7.x minor version; monitor Ionic changelog; budget time for major version upgrades

**Capacitor:**
- Risk: Rapid evolution; plugins can break between minor versions; Google Play requirements change
- Impact: Filesystem, Camera, Preferences plugins critical to app
- Migration plan: Pin Capacitor version; test new releases in staging before upgrade; maintain compatibility matrix

**React:**
- Risk: React 19 introduces breaking changes to concurrent rendering, new hooks
- Impact: May affect Ionic React compatibility, carousel rendering logic
- Migration plan: Start with React 18.x; monitor Ionic React compatibility before upgrading to React 19

## Missing Critical Features

**No image backup/recovery:**
- Problem: If user deletes app or changes device, all images and metadata lost
- Current workaround: None - users lose data
- Blocks: User confidence in app, can't migrate to new device
- Implementation complexity: Medium (cloud storage integration + sync logic)

**No undo for destructive actions:**
- Problem: Deleting images is permanent; no confirm dialog mentioned in spec
- Current workaround: Users must be careful
- Blocks: User trust, accessibility compliance (error prevention/recovery)
- Implementation complexity: Low (add confirmation dialogs, local trash/recycle bin)

**No image search/filtering:**
- Problem: Finding specific images in large collection difficult; only manual order browsing
- Current workaround: Users scroll through entire Settings page list
- Blocks: Usability at scale (>50 images)
- Implementation complexity: Low-Medium (search by name, filter by sold status, sort options)

**No accessibility features specified:**
- Problem: Spec mentions "proper accessibility" but no specific requirements (screen reader, dynamic text sizing, high contrast)
- Current workaround: None
- Blocks: App Store accessibility requirements, inclusive design compliance
- Implementation complexity: Medium (add ARIA labels, test with TalkBack, support system font sizes)

**No offline-first strategy:**
- Problem: Unclear if app works offline; what happens if Google Photos sync fails
- Current workaround: Undefined
- Blocks: Core mobile app expectation (work without internet)
- Implementation complexity: Low if local-first, High if cloud-dependent

**No error reporting/logging:**
- Problem: No way to diagnose production issues, no crash reporting mentioned
- Current workaround: Users report bugs manually
- Blocks: Production support, quality improvement
- Implementation complexity: Low (integrate Sentry or similar for React/Capacitor)

## Test Coverage Gaps (Pre-Implementation)

**Gesture testing on physical devices:**
- What's not tested: Swipe detection across different Android devices, screen sizes, touch sensitivities
- Risk: Gestures work in simulator but fail on real devices (common Ionic issue)
- Priority: Critical - core feature
- Difficulty to test: Requires physical device lab or cloud device testing service (AWS Device Farm, BrowserStack)

**Image format compatibility:**
- What's not tested: HEIC (iPhone photos), WEBP, various JPEG quality levels, corrupt files
- Risk: App crashes or fails to load certain image types
- Priority: High
- Difficulty to test: Need diverse image sample library

**Performance at scale:**
- What's not tested: App behavior with 500+ images, large file sizes (50MB+ panoramas)
- Risk: Performance degradation not discovered until production
- Priority: High
- Difficulty to test: Need to generate large test datasets; manual testing time-consuming

**Android OS version compatibility:**
- What's not tested: Android 8-14 behavior differences, OEM customizations (Samsung, Xiaomi)
- Risk: Features work on test device but fail on user devices
- Priority: Critical
- Difficulty to test: Requires device matrix testing

**Memory leak detection:**
- What's not tested: Long-running sessions, rapid navigation, carousel running for extended periods
- Risk: App becomes sluggish or crashes after extended use
- Priority: Medium
- Difficulty to test: Need profiling tools, automated long-running tests

## Linting and Code Quality

**Lint rules mentioned but not defined:**
- Issue: Spec says "Ensure all lint rules are adhered to" but no .eslintrc or rules specified
- Impact: Inconsistent code style, potential bugs not caught
- Recommendations: 
  - Define ESLint config early: extend @ionic/eslint-config, add React hooks rules
  - Include TypeScript strict mode
  - Add Prettier for formatting consistency
  - Configure pre-commit hooks with husky + lint-staged
  - Document exceptions and disable rules with comments

---

*Concerns audit: 2026-02-09*
*Update as implementation progresses and issues are discovered*
*Next review: After initial scaffolding (Phase 01 completion)*
