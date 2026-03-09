# Agent Instructions

These rules **must be followed every time** an agent implements a change, regardless of scope.

---

## Skills — Domain Knowledge

Before implementing, read the relevant skill file for deep-dive reference:

| Domain | When to use | File |
|--------|-------------|------|
| Gallery data model | Touching images, settings, stores, or filtering | `.github/skills/gallery-data/SKILL.md` |
| Android build | Building APK, syncing Capacitor, deploying to emulator | `.github/skills/android-build/SKILL.md` |

Scoped coding conventions are in `.github/instructions/` and apply automatically to files in `src/` and `cypress/`.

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

## Post-Write Hook — Lint

**After writing or editing any file under `src/` or `cypress/`**, immediately run:

```bash
npm run lint
```

Fix all errors before proceeding. Warnings may be left if they are pre-existing and unrelated to the current change.

---

## Order of Operations (per task)

1. Implement the change
2. **Run lint** (`npm run lint`) — fix any errors introduced
3. Update `gallery-spec.md`
4. Update tests → run → confirm all pass
5. Build → sync → assemble → install → launch on simulator
