# Pitfalls Research

**Domain:** Ionic React + Capacitor Gallery/Slideshow App
**Researched:** February 9, 2026
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Using LocalStorage/IndexedDB for Image Metadata

**What goes wrong:**
App loses all user data (image order, pricing, metadata) after weeks/months of use. Users report their entire gallery configuration disappeared overnight, requiring complete re-upload and re-configuration.

**Why it happens:**
Developers assume LocalStorage and IndexedDB are persistent storage. However, on both iOS and Android, the OS **will reclaim WebView storage** when the device runs low on space. This is documented in Capacitor's official guide: "Local Storage can be used for small amounts of temporary data, such as a user id, but must be considered transient, meaning your app needs to expect that the data will be lost eventually."

**How to avoid:**
- Use Capacitor Preferences API for small key/value data (image metadata, settings)
- For structured data (list of images with metadata), serialize to JSON and store via Preferences API
- Never rely on LocalStorage or IndexedDB for critical user data in Capacitor apps
- If using IndexedDB on Android, implement the persisted storage API

**Warning signs:**
- Data loss reports from users with older devices or low storage
- QA testing doesn't catch it because test devices have plenty of free space
- Works fine in browser but fails on device after prolonged use

**Phase to address:**
Phase 1 (Foundation) - Storage architecture must be correct from day one. Migrating later is extremely painful.

---

### Pitfall 2: Loading High-Resolution Images Without Optimization

**What goes wrong:**
App crashes with "Out of Memory" errors when loading 10+ high-resolution images. On mid-range tablets, crashes occur at 5-7 images. Users can't showcase their full gallery.

**Why it happens:**
Each high-res image (e.g., 4000x3000px) consumes 45-50MB of memory when decoded. Loading 10 images = 500MB, exceeding the default heap limit on Android (typically 192-256MB). Developers don't realize that image file size (2MB JPG) ≠ memory size when rendered (50MB decoded bitmap).

**How to avoid:**
- Implement image resizing BEFORE storing images locally
- Target max dimension: 2048px for display quality on tablets
- Use Capacitor Filesystem with base64 encoding for storage
- Generate thumbnail versions (400px) for list/grid views
- Enable `android:largeHeap="true"` in AndroidManifest.xml as safety net
- Implement proper cleanup: unload images not currently visible

**Warning signs:**
- App works fine with 3-4 images but crashes at 8-10 images
- Performance degrades noticeably when swiping through images
- Memory usage grows continuously and never drops
- Testing only done with small/compressed test images

**Phase to address:**
Phase 2 (Core Features) - Must be implemented alongside file upload. Cannot be added later without breaking existing user data.

---

### Pitfall 3: Using Deprecated ion-slides Component

**What goes wrong:**
Developers implement carousel using `ion-slides`, which was deprecated in Ionic 6 (2021). Component has known bugs, no touch gesture improvements, and will be removed in future versions.

**Why it happens:**
Old tutorials and Stack Overflow answers still reference `ion-slides`. Many Ionic 5 projects get upgraded to Ionic 8 but never migrate the carousel. Developers searching "ionic carousel" find outdated examples.

**How to avoid:**
- Use Swiper.js directly (official recommendation since Ionic 6)
- Install: `npm install swiper`
- Swiper provides better gesture handling, virtual slides, and active maintenance
- Follow Ionic's React + Swiper integration guide
- Swiper solves touch gesture conflicts that plague ion-slides

**Warning signs:**
- Import statements show `import { IonSlides } from '@ionic/react'`
- Console warnings about deprecated components during build
- Gesture detection feels janky or conflicts with other touch events
- Carousel performance issues on Android that "just work" in examples online

**Phase to address:**
Phase 2 (Core Features) - Choose correct carousel library from the start. Swapping later requires rewriting gesture handling and transition logic.

---

### Pitfall 4: Swipe Gesture Conflicts with Long-Press Detection

**What goes wrong:**
User tries to long-press settings button but accidentally triggers carousel swipe. Or user tries to swipe carousel but accidentally long-presses and opens unwanted menu. Gesture detection becomes unpredictable and frustrating.

**Why it happens:**
React's touch event system and Swiper's touch handling can conflict. Both try to preventDefault() on the same touch event. Default touchStart threshold (several pixels) makes it hard to distinguish intentional swipe vs accidental movement during long-press.

**How to avoid:**
- Use Swiper's `touchStartPreventDefault: false` option
- Implement long-press with explicit gesture library (not custom code)
- Use `react-use-gesture` or similar for consistent gesture recognition
- Set different touch thresholds: long-press requires stillness, swipe requires movement
- Prevent swipe during long-press: disable Swiper when long-press detected
- Test extensively on Android tablets (more sensitive than iOS)

**Warning signs:**
- Users report "carousel moves when I don't want it to"
- Long-press only works if user holds completely still
- Gesture behavior differs between iOS and Android
- Testing only done on high-end devices with precise touch screens

**Phase to address:**
Phase 3 (Polish) - Can be basic in Phase 2 but needs refinement. Must test with actual gallery use cases (swiping while viewing art).

---

### Pitfall 5: Wrong Directory Choice for Image Storage

**What goes wrong:**
Images disappear after app update (used Cache directory). Images aren't accessible after reinstall (used Data directory). Images can't be backed up (used Library directory on iOS). Permission errors on Android 11+ (used ExternalStorage).

**Why it happens:**
Capacitor offers 8+ directory options with different persistence, backup, and permission behaviors. Developers pick Directory.Documents thinking "images are documents" without understanding platform differences:
- **Directory.Documents**: Public on Android (accessible by other apps), requires permissions Android 10-, limited to app-created files Android 11+
- **Directory.Cache**: Can be deleted by OS anytime
- **Directory.Data**: Private, deleted on uninstall (correct choice)

**How to avoid:**
- **Use Directory.Data** for this use case (private, persistent, no special permissions)
- On iOS: Uses app's Documents directory (correct)
- On Android: Uses app's private files directory (correct)
- Deleted on uninstall (acceptable for this use case - user-initiated)
- No permission requirements on any Android version

**Warning signs:**
- Permission errors on Android 11+ devices during testing
- Different behavior on iOS vs Android in file operations
- Files accessible from other apps (security concern)
- Images persist after uninstall (privacy concern)

**Phase to address:**
Phase 1 (Foundation) - Filesystem architecture decision. Changing directories later requires data migration.

---

### Pitfall 6: Not Implementing Image Lazy Loading in Carousel

**What goes wrong:**
All 20 images load into memory immediately when gallery opens, causing 5-second black screen on app launch, unresponsive UI, and potential crash. User sees blank screen and thinks app is broken.

**Why it happens:**
Developers pre-load all images into carousel like `images.map(img => <img src={img} />)`. React renders all images even if not visible. Swiper can handle virtual slides but requires specific configuration.

**How to avoid:**
- Enable Swiper virtual slides: `virtual={true}`
- Load only current slide + adjacent slides (3 images max in memory)
- Use `onSlideChange` to preload next image in background
- Display placeholder/skeleton while image loads
- Implement progressive JPEG loading for smooth experience
- Consider using `react-window` or virtualization for thumbnail grid

**Warning signs:**
- App freezes for 3-5 seconds on gallery open
- Memory usage spikes to 500MB+ immediately
- Smooth on dev machine but terrible on actual tablets
- No loading states - just blank screen then suddenly all images appear

**Phase to address:**
Phase 2 (Core Features) - Must be implemented with carousel. Adding later requires architectural changes to image loading logic.

---

### Pitfall 7: Missing React Keys in Image Lists

**What goes wrong:**
When user reorders images or deletes an image, the entire carousel re-renders from scratch. Current slide jumps to position 1. Price data displays on wrong images. Smooth transitions become janky stutters.

**Why it happens:**
Developers forget to add `key` prop to mapped carousel slides: `images.map(img => <SwiperSlide>)`. React can't track which slide is which, so it destroys and recreates all slides on any array change. This is documented in Ionic's React performance guide.

**How to avoid:**
- Always use stable, unique `key` prop: `images.map(img => <SwiperSlide key={img.id}>)`
- Never use array index as key (breaks on reorder/delete)
- Use UUID or timestamp-based ID for each image
- Verify keys don't change when image metadata updates

**Warning signs:**
- Carousel "flickers" when image metadata changes
- Deleting image causes carousel to reset to first slide
- Reordering images causes layout "jump"
- Swiper re-initializes unnecessarily

**Phase to address:**
Phase 2 (Core Features) - Simple fix but critical for UX. Should be caught in code review.

---

### Pitfall 8: Incorrect Android Orientation Lock Configuration

**What goes wrong:**
App allows landscape rotation despite portrait-only requirement. On tablets, gallery displays incorrectly in landscape mode. When tablet auto-rotates at gallery events, artwork displays sideways to viewers.

**Why it happens:**
Developers only set orientation in React component or CSS, thinking that's sufficient. Android orientation is controlled by `AndroidManifest.xml`, which requires explicit `android:screenOrientation="portrait"` attribute on the activity.

**How to avoid:**
- Set `android:screenOrientation="portrait"` in `AndroidManifest.xml`:
  ```xml
  <activity
    android:name="com.yourapp.MainActivity"
    android:screenOrientation="portrait"
    android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale">
  ```
- Add `@ionic/angular` Screen Orientation plugin for runtime control if needed
- Test on actual tablet with auto-rotate enabled
- Consider if locked portrait or portrait with manual rotation toggle

**Warning signs:**
- Orientation "lock" works on some devices but not others
- CSS-based orientation fixes that use transform: rotate()
- Testing only done on emulator with rotation disabled
- No testing at actual gallery event with tablet mounting scenarios

**Phase to address:**
Phase 1 (Foundation) - Platform configuration. Easy to fix early, annoying to discover late during gallery testing.

---

### Pitfall 9: Not Handling Android content:// URIs for Image Upload

**What goes wrong:**
Users can't upload images from Google Photos. File picker works but image never loads. Error: "File not found" or permission denied. Works fine for device camera photos but fails for cloud photos.

**Why it happens:**
Google Photos returns `content://` URIs, not `file://` paths. Capacitor Filesystem expects `file://` URIs or absolute paths. Developers test with Camera plugin (returns file:// paths) but don't test with photo picker (returns content:// URIs).

**How to avoid:**
- Use Capacitor's `Filesystem.readFile()` which handles both URI schemes
- Don't try to access `content://` URIs as file paths directly
- Convert content:// to base64, then write to app's Directory.Data
- Test specifically with Google Photos uploads, not just camera captures
- Handle permission requests for external content access Android 10+

**Warning signs:**
- Camera uploads work but Google Photos uploads fail
- Works on iOS but fails on Android
- Error messages about file access or URI schemes
- Only tested with emulator's file picker (which uses file:// URIs)

**Phase to address:**
Phase 2 (Core Features) - Must handle all image sources from launch. Critical for user workflow.

---

### Pitfall 10: Auto-Carousel Timing Not Accounting for Touch Events

**What goes wrong:**
User swipes to previous image to show artwork detail. 2 seconds later, auto-carousel advances, interrupting their viewing. User becomes frustrated as they fight the auto-advance. Defeats the purpose of manual swipe control.

**Why it happens:**
Developers implement auto-advance with `setInterval()` that runs continuously regardless of user interaction. Pause logic either doesn't exist or has edge cases (pause on touchStart but not on swipe completion).

**How to avoid:**
- Use Swiper's `autoplay` module with `disableOnInteraction: false`
- Set `pauseOnMouseEnter: true` for hover (desktop testing)
- Implement configurable pause duration after manual swipe (default 10000ms per spec)
- Reset auto-advance timer on ANY touch interaction, not just swipe completion
- Display subtle indicator when auto-advance is paused
- Test with realistic gallery viewing scenarios (examining artwork details)

**Warning signs:**
- Auto-advance continues during user interaction
- No visual feedback about pause state
- Timer logic implemented manually instead of using Swiper autoplay
- Pause duration is hard-coded, not configurable

**Phase to address:**
Phase 2 (Core Features) - Core carousel functionality. Poor implementation ruins UX.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Storing full-res images | No resize code needed | OOM crashes at scale | Never - will bite you by image 10 |
| Using LocalStorage | Simple API, less code | Data loss in production | Never for user data |
| Skipping image keys | Works for static lists | Breaks on reorder/delete | Never - 30 second fix |
| Testing only on emulator | Faster dev cycle | Gesture bugs, perf issues | Never for gesture-heavy apps |
| Using Directory.Documents | Seems more "official" | Permission hell on Android | Never - use Directory.Data |
| Manual gesture detection | "I can code this myself" | Conflicts, inconsistency | Never - use Swiper or gesture lib |
| Single image size | Simpler architecture | Poor performance | Only if max 5 images guaranteed |
| Hard-coded timing values | Quick to implement | No user flexibility | Only during prototype phase |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Google Photos | Assuming file:// paths | Handle content:// URIs via Filesystem.readFile() |
| Capacitor Filesystem | Using wrong Directory enum | Directory.Data for persistent app-private files |
| Swiper.js | Importing from '@ionic/react' | Install swiper package, use Swiper components directly |
| Image uploads | Trusting file paths from picker | Read to base64, write to known Directory.Data location |
| Preferences API | Storing large objects directly | Serialize to JSON, be mindful of size limits |
| Screen Orientation | Setting in React/CSS only | Configure android:screenOrientation in AndroidManifest.xml |
| Memory management | Assuming garbage collection handles it | Explicitly unload off-screen images |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Loading all images on mount | 5-10 second black screen on app open | Virtual slides, lazy loading | 8+ high-res images |
| Missing React keys | Carousel stutters on image delete/reorder | Use stable unique IDs as keys | Any dynamic image list |
| No image optimization | Slow loading, memory bloat | Resize on upload to 2048px max | Mid-range tablets |
| Synchronous file operations | UI freezes during image save | Use async Filesystem operations | Saving 5MB+ images |
| Keeping all images in state | Growing memory usage | Load images on-demand, unload off-screen | 15+ images in gallery |
| No loading indicators | Users think app crashed | Skeleton screens, progress indicators | First load of gallery |
| Large heap not enabled | Random crashes on Android | Add android:largeHeap="true" to manifest | 10+ images on budget devices |
| Content:// URI direct access | Google Photos uploads fail | Convert to base64 or file:// via Capacitor | Cloud storage photo selection |

## Phase-Specific Warnings

### Phase 1: Foundation
- **MUST GET RIGHT**: Storage directory choice (Directory.Data), no LocalStorage for user data
- **MUST DECIDE**: Image size strategy (resize on upload vs on display)
- **MUST CONFIGURE**: Android orientation lock, largeHeap manifest setting

### Phase 2: Core Features
- **MUST IMPLEMENT**: Image optimization/resizing during upload
- **MUST USE**: Swiper (not ion-slides), with proper virtual slides configuration
- **MUST HANDLE**: Both file:// and content:// URIs for image uploads
- **MUST TEST**: Memory usage with 20 high-res images

### Phase 3: Polish & Edge Cases
- **MUST REFINE**: Gesture conflict resolution (swipe vs long-press)
- **MUST TEST**: Auto-carousel pause behavior during user interaction
- **MUST VERIFY**: Performance on mid-range tablets (not just dev machine)
- **MUST VALIDATE**: Memory cleanup (images unload when off-screen)

## Research Confidence Notes

**HIGH confidence pitfalls** (verified from official docs):
- LocalStorage/IndexedDB data loss (Capacitor Storage guide)
- Directory.Data vs Documents behavior (Capacitor Filesystem API docs)
- ion-slides deprecation (Ionic changelog)
- React keys performance (Ionic React performance guide)
- Android largeHeap requirement (Android developer docs)

**MEDIUM confidence pitfalls** (common patterns in community):
- Specific memory numbers (45-50MB per image) - varies by device
- Gesture conflict resolution patterns - depends on implementation
- Exact timing for auto-carousel pause - UX preference

**Implementation-specific** (will vary by project):
- Exact image dimension targets (2048px) - adjust for your artwork needs
- Memory thresholds - test on your target devices
- Pause duration (10000ms default) - made configurable per spec

## Recommended Testing Protocol

To catch these pitfalls early:

1. **Test on actual mid-range Android tablet** (not just emulator or flagship devices)
2. **Test with 20 real high-res images** (4000x3000px, 8MB+ files, not compressed test images)
3. **Test Google Photos uploads** (not just camera captures)
4. **Test with device storage < 1GB free** (triggers OS storage reclamation)
5. **Test auto-carousel with manual interruption** (swipe while auto-playing)
6. **Test portrait lock with auto-rotate enabled** (actual device, not emulator)
7. **Profile memory usage** (Android Studio Memory Profiler, look for growth)
8. **Test gesture conflicts** (rapid swipes, long-press during swipe, simultaneous touches)

## External Resources

- [Capacitor Storage Guide](https://capacitorjs.com/docs/guides/storage) - Official warning about LocalStorage/IndexedDB
- [Capacitor Filesystem API](https://capacitorjs.com/docs/apis/filesystem) - Directory types and Android largeHeap
- [Ionic React Performance](https://ionicframework.com/docs/react/performance) - React keys requirement
- [Swiper React Documentation](https://swiperjs.com/react) - Virtual slides, autoplay configuration
- [Android Screen Orientation](https://developer.android.com/guide/topics/manifest/activity-element#screen) - Manifest configuration
