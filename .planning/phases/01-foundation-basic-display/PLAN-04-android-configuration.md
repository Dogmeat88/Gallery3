---
wave: 4
depends_on: [PLAN-01, PLAN-03]
files_modified:
  - android/app/src/main/AndroidManifest.xml
  - android/app/src/main/res/values/styles.xml
  - src/pages/MainPage.tsx
autonomous: auto
---

# PLAN-04: Android Display Configuration

**Objective:** Configure Android platform for portrait-only orientation, hide status bar for immersive full-screen display, and prevent screen timeout during slideshow.

**Why:** Android-specific display requirements (CRSL-09, CRSL-10, CRSL-11). Must configure natively in AndroidManifest.xml—CSS/JavaScript approaches unreliable per research. Critical for gallery kiosk display.

**Context:**
- @.planning/phases/01-foundation-basic-display/01-RESEARCH.md (lines 400-550: Android Configuration patterns, AndroidManifest examples, Pitfall 4)
- @.planning/REQUIREMENTS.md (CRSL-09, CRSL-10, CRSL-11)

---

## Tasks

<task id="01-configure-portrait-lock" type="auto">
<files>
- android/app/src/main/AndroidManifest.xml (modified)
</files>

<action>
Configure portrait orientation lock in AndroidManifest.xml:

1. Open android/app/src/main/AndroidManifest.xml

2. Find the <activity> tag for MainActivity and add/update these attributes:
   ```xml
   <activity
       android:name=".MainActivity"
       android:screenOrientation="portrait"
       android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode"
       android:exported="true"
       android:label="@string/app_name"
       android:theme="@style/AppTheme.NoActionBarLaunch">
   ```

   Key changes:
   - `android:screenOrientation="portrait"` → Locks app to portrait mode only
   - `android:configChanges` updated to include orientation → Prevents activity restart on rotation attempts

3. Verify complete <activity> section looks like:
   ```xml
   <activity
       android:name=".MainActivity"
       android:screenOrientation="portrait"
       android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode"
       android:exported="true"
       android:label="@string/app_name"
       android:theme="@style/AppTheme.NoActionBarLaunch"
       android:launchMode="singleTask">
       
       <intent-filter>
           <action android:name="android.intent.action.MAIN" />
           <category android:name="android.intent.category.LAUNCHER" />
       </intent-filter>
   </activity>
   ```

RATIONALE per research Pitfall 4:
- android:screenOrientation="portrait" is ONLY reliable way to lock orientation on Android
- CSS transform: rotate() or JavaScript ScreenOrientation API are fallbacks, not primary solution
- configChanges list prevents activity restart if user tries to rotate device
- Must be set at activity level, not via code at runtime

AVOID:
- Relying solely on Capacitor ScreenOrientation plugin (use as supplement, not replacement)
- Using CSS-only orientation lock (causes layout bugs)
- Missing orientation from configChanges list (causes flicker on rotation attempt)
</action>

<verify>
- AndroidManifest.xml has android:screenOrientation="portrait" on MainActivity
- Run `npx cap sync android`
- Build to Android device/emulator: `npx cap open android` → Build → Run
- Test: Enable auto-rotate on device, physically rotate → app stays portrait
</verify>

<done>
Portrait orientation locked at Android manifest level. App remains portrait regardless of device rotation.
</done>
</task>

<task id="02-hide-status-bar-immersive" type="auto">
<files>
- android/app/src/main/res/values/styles.xml (modified)
- src/pages/MainPage.tsx (modified - add StatusBar API calls)
</files>

<action>
Configure immersive full-screen display with status bar hidden:

1. Update android/app/src/main/res/values/styles.xml:
   ```xml
   <resources>
       <!-- Base application theme -->
       <style name="AppTheme" parent="Theme.AppCompat.Light.DarkActionBar">
           <item name="colorPrimary">@color/colorPrimary</item>
           <item name="colorPrimaryDark">@color/colorPrimaryDark</item>
           <item name="colorAccent">@color/colorAccent</item>
       </style>
   
       <!-- Splash screen theme -->
       <style name="AppTheme.NoActionBarLaunch" parent="AppTheme">
           <item name="android:windowFullscreen">true</item>
           <item name="android:windowLayoutInDisplayCutoutMode">shortEdges</item>
           <item name="android:windowDrawsSystemBarBackgrounds">true</item>
       </style>
   </resources>
   ```

   Key additions:
   - `android:windowFullscreen` → Hides status bar from launch
   - `android:windowLayoutInDisplayCutoutMode="shortEdges"` → Uses full screen on notched devices
   - `android:windowDrawsSystemBarBackgrounds` → Allows status bar customization

2. Update src/pages/MainPage.tsx to control status bar at runtime:
   ```typescript
   import React, { useEffect } from 'react';
   import { IonPage, IonContent } from '@ionic/react';
   import { StatusBar, Style } from '@capacitor/status-bar';
   import { Capacitor } from '@capacitor/core';
   import Carousel from '../components/Carousel';
   import { useImageStore } from '../stores/useImageStore';
   import './MainPage.css';
   
   const MainPage: React.FC = () => {
     const images = useImageStore((state) => state.images);
     const setCurrentIndex = useImageStore((state) => state.setCurrentIndex);
     
     useEffect(() => {
       // Hide status bar for immersive full-screen display (CRSL-10)
       if (Capacitor.isNativePlatform()) {
         StatusBar.hide().catch(err => {
           console.warn('StatusBar hide failed:', err);
         });
       }
       
       // Cleanup: Show status bar when leaving MainPage
       return () => {
         if (Capacitor.isNativePlatform()) {
           StatusBar.show().catch(err => {
             console.warn('StatusBar show failed:', err);
           });
         }
       };
     }, []);
     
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

RATIONALE per research Pattern 3 (Android Platform Configuration):
- styles.xml sets initial state (status bar hidden from splash screen)
- StatusBar.hide() call ensures status bar hidden on MainPage mount
- Capacitor.isNativePlatform() check prevents errors in browser testing
- Cleanup function in useEffect shows status bar when navigating away (important for SettingsPage in Phase 3)

AVOID:
- CSS-only status bar hiding (doesn't work on Android)
- Calling StatusBar.hide() without platform check (throws error in browser)
- Forgetting cleanup (status bar stays hidden even after navigating to settings)
</action>

<verify>
- styles.xml has android:windowFullscreen="true" in AppTheme.NoActionBarLaunch
- src/pages/MainPage.tsx imports and calls StatusBar.hide() in useEffect
- Run `npx cap sync android`
- Build and test on Android device: Status bar hidden throughout app
- No warning logs in Chrome DevTools during browser testing
</verify>

<done>
Status bar hidden for immersive full-screen display. Configured natively in styles.xml + runtime control via StatusBar API.
</done>
</task>

<task id="03-prevent-screen-timeout" type="auto">
<files>
- src/pages/MainPage.tsx (modified - add KeepAwake calls)
- android/app/src/main/AndroidManifest.xml (modified - add FLAG_KEEP_SCREEN_ON permission)
</files>

<action>
Implement screen timeout prevention during active slideshow:

1. Update android/app/src/main/AndroidManifest.xml to add wake lock permission:
   ```xml
   <manifest xmlns:android="http://schemas.android.com/apk/res/android">
       
       <!-- Add before <application> tag -->
       <uses-permission android:name="android.permission.WAKE_LOCK" />
       
       <application>
           <!-- existing configuration -->
       </application>
   </manifest>
   ```

2. Update src/pages/MainPage.tsx to use KeepAwake plugin:
   ```typescript
   import React, { useEffect } from 'react';
   import { IonPage, IonContent } from '@ionic/react';
   import { StatusBar } from '@capacitor/status-bar';
   import { KeepAwake } from '@capawesome/capacitor-keep-awake';
   import { Capacitor } from '@capacitor/core';
   import Carousel from '../components/Carousel';
   import { useImageStore } from '../stores/useImageStore';
   import './MainPage.css';
   
   const MainPage: React.FC = () => {
     const images = useImageStore((state) => state.images);
     const setCurrentIndex = useImageStore((state) => state.setCurrentIndex);
     
     useEffect(() => {
       // Configure immersive display on native platform
       if (Capacitor.isNativePlatform()) {
         // Hide status bar (CRSL-10)
         StatusBar.hide().catch(err => {
           console.warn('StatusBar hide failed:', err);
         });
         
         // Prevent screen timeout during slideshow (CRSL-11)
         KeepAwake.keepAwake().catch(err => {
           console.warn('KeepAwake failed:', err);
         });
       }
       
       // Cleanup: Restore normal behavior when leaving MainPage
       return () => {
         if (Capacitor.isNativePlatform()) {
           StatusBar.show().catch(err => {
             console.warn('StatusBar show failed:', err);
           });
           
           KeepAwake.allowSleep().catch(err => {
             console.warn('KeepAwake allowSleep failed:', err);
           });
         }
       };
     }, []);
     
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

RATIONALE per research:
- KeepAwake.keepAwake() acquires wake lock (prevents screen sleep)
- WAKE_LOCK permission required in AndroidManifest.xml (Android requirement)
- Cleanup with KeepAwake.allowSleep() releases wake lock (prevents battery drain when not in gallery)
- Scoped to MainPage only (Settings page in Phase 3 should allow screen timeout)

BATTERY IMPACT:
- Wake lock only active on MainPage (released when navigating away)
- Acceptable for kiosk/gallery display use case (device plugged in at events)
- User can force sleep via power button if needed

AVOID per research Open Question 1:
- Leaving wake lock active globally (drains battery, bad UX)
- Forgetting to call allowSleep() in cleanup (wake lock persists after app close)
- Using custom JavaScript timers to keep screen awake (unreliable, breaks on some devices)
</action>

<verify>
- android/app/src/main/AndroidManifest.xml has WAKE_LOCK permission
- src/pages/MainPage.tsx calls KeepAwake.keepAwake() in useEffect
- src/pages/MainPage.tsx calls KeepAwake.allowSleep() in cleanup
- Run `npx cap sync android`
- Build and test on Android device: Screen stays awake during slideshow (wait 2+ minutes)
- Navigate away from MainPage: Screen timeout resumes normal behavior
</verify>

<done>
Screen timeout prevented during active slideshow. Wake lock acquired on MainPage mount, released on unmount.
</done>
</task>

---

## Success Criteria

1. ✅ App locked to portrait orientation via AndroidManifest.xml (android:screenOrientation="portrait")
2. ✅ Status bar hidden on MainPage for immersive full-screen display
3. ✅ Status bar shown again when navigating away from MainPage (cleanup working)
4. ✅ Screen stays awake during slideshow (KeepAwake.keepAwake() active)
5. ✅ Screen timeout resumes when leaving MainPage (KeepAwake.allowSleep() in cleanup)
6. ✅ WAKE_LOCK permission added to AndroidManifest.xml
7. ✅ No errors in browser testing (Capacitor.isNativePlatform() checks working)

**Measurable:** Build to Android device, rotate device → stays portrait, status bar hidden, slideshow runs >5 minutes without screen sleep.

---

## Must-Haves (Goal-Backward)

Phase 1 goal: Working full-screen carousel displaying images with overlays.

For **professional gallery display**, we **must have:**
- ✅ Portrait orientation lock (artwork typically vertical)
- ✅ Status bar hidden (immersive viewing, no distractions)
- ✅ Screen stays awake (slideshow runs continuously at gallery events)

These are **non-negotiable for gallery kiosk use case**. Without them, app unusable in target environment.

---

**Coverage:**
- CRSL-09: Portrait orientation lock ✓
- CRSL-10: Status bar hidden ✓
- CRSL-11: Screen timeout prevented ✓
- TECH-02: Capacitor 8.x native Android integration ✓

**Next:** PLAN-05 (Integration and Sample Gallery)
