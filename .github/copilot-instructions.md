# Agent Instructions

These rules **must be followed every time** an agent implements a change, regardless of scope.

---

## 1 — Update the Spec

After every change, update `gallery-spec.md` to reflect the new or modified behaviour.

- Add new features under the relevant page/section.
- Update or remove any spec entries that no longer apply.
- Keep language concise and implementation-neutral (describe behaviour, not code).

---

## 2 — Update & Run Tests

After every change, update `cypress/e2e/test.cy.ts` (and any other relevant test files) to cover the new or changed behaviour.

- Add new `it()` blocks for new features.
- Update existing tests if behaviour has changed.
- Remove tests that no longer apply.
- Run the test suite and confirm all tests pass before proceeding:

```bash
npx cypress run --headless
```

All tests **must pass**. Fix any failures before moving on.

---

## 3 — Build & Run on Simulator

After every change (including after tests pass), build the app and deploy it to the Android emulator:

```bash
# 1. Build web assets
npm run build

# 2. Sync to Android
npx cap sync android

# 3. Assemble debug APK
cd android && ./gradlew assembleDebug && cd ..

# 4. Install & launch (emulator must be running)
$ANDROID_HOME/platform-tools/adb install -r android/app/build/outputs/apk/debug/app-debug.apk
$ANDROID_HOME/platform-tools/adb shell am start -n nz.net.pseudonet.gallerygsd/.MainActivity
```

If the emulator is not running, start it first:

```bash
$ANDROID_HOME/emulator/emulator -avd Pixel_6a -no-snapshot-load &
# Wait for full boot before installing
$ANDROID_HOME/platform-tools/adb wait-for-device
sleep 20
```

The app must launch successfully before the task is considered complete.

---

## Order of Operations (per task)

1. Implement the change
2. Update `gallery-spec.md`
3. Update tests → run → confirm all pass
4. Build → sync → assemble → install → launch on simulator
