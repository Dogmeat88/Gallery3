# Android Build — Skill

**USE THIS SKILL** when: building the APK, syncing Capacitor, deploying to emulator, or diagnosing Android-specific issues.

---

## Prerequisites

| Tool | Variable / Path |
|------|----------------|
| Android SDK | `$ANDROID_HOME` |
| ADB | `$ANDROID_HOME/platform-tools/adb` |
| Emulator | `$ANDROID_HOME/emulator/emulator` |
| AVD name | `Pixel_6a` |

---

## Full Build & Deploy Sequence

```bash
# 1. Build web assets (Vite)
npm run build

# 2. Sync web assets + plugins to Android project
npx cap sync android

# 3. Assemble debug APK (runs from repo root)
cd android && ./gradlew assembleDebug && cd ..

# 4. Install on running emulator
$ANDROID_HOME/platform-tools/adb install -r android/app/build/outputs/apk/debug/app-debug.apk

# 5. Launch the app
$ANDROID_HOME/platform-tools/adb shell am start -n nz.net.pseudonet.gallerygsd/.MainActivity
```

---

## Starting the Emulator (if not running)

```bash
$ANDROID_HOME/emulator/emulator -avd Pixel_6a -no-snapshot-load &
$ANDROID_HOME/platform-tools/adb wait-for-device
sleep 20
```

Check if already running: `$ANDROID_HOME/platform-tools/adb devices`

---

## App Identifier
- **Package**: `nz.net.pseudonet.gallerygsd`
- **Main Activity**: `nz.net.pseudonet.gallerygsd/.MainActivity`
- **APK output**: `android/app/build/outputs/apk/debug/app-debug.apk`

---

## Common Issues

| Symptom | Fix |
|---------|-----|
| `INSTALL_FAILED_UPDATE_INCOMPATIBLE` | `adb uninstall nz.net.pseudonet.gallerygsd` then reinstall |
| Gradle fails with SDK version error | Check `android/variables.gradle` and `android/app/build.gradle` |
| White screen after launch | Check `npm run build` output; Vite errors prevent app from loading |
| Capacitor plugin not found | Run `npx cap sync android` after adding a new plugin |
| Emulator offline in `adb devices` | Kill and restart: `adb kill-server && adb start-server` |

---

## Capacitor Config (`capacitor.config.ts`)
- `appId`: `nz.net.pseudonet.gallerygsd`
- `appName`: `Gallery`
- `webDir`: `dist`
- Server URL overrides (if any) only apply during local development; remove before shipping
