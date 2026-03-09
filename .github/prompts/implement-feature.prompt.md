---
agent: agent
description: Implement a new feature end-to-end following the GSD workflow
---

Implement the following feature in the Gallery app: ${input:Feature description}

Follow this exact sequence — do not skip any step:

## Step 1 — Read context
Before writing any code, read:
- `gallery-spec.md` to understand existing behaviour
- `.github/skills/gallery-data/SKILL.md` if the feature touches images, settings, or stores
- `.github/skills/android-build/SKILL.md` if the feature requires build changes
- The relevant existing source files in `src/`

## Step 2 — Implement
Write the minimal code required. Follow the conventions in `.github/instructions/source-code.instructions.md`.

## Step 3 — Update the spec
Update `gallery-spec.md` to describe the new behaviour. Be concise and implementation-neutral.

## Step 4 — Update tests
Add or update `cypress/e2e/test.cy.ts` following `.github/instructions/tests.instructions.md`. Every new feature needs at least one `it()` block.

Run the tests:
```bash
npx cypress run --headless
```

All tests must pass. Fix any failures before continuing.

## Step 5 — Build and deploy
```bash
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug && cd ..
$ANDROID_HOME/platform-tools/adb install -r android/app/build/outputs/apk/debug/app-debug.apk
$ANDROID_HOME/platform-tools/adb shell am start -n nz.net.pseudonet.gallerygsd/.MainActivity
```

If the emulator is not running, start it first (see `.github/skills/android-build/SKILL.md`).

Confirm the app launches successfully. The feature is only **done** when the app is live on the emulator.
