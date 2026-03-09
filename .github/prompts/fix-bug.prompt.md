---
agent: agent
description: Investigate and fix a bug using the scientific method
---

Investigate and fix the following bug: ${input:Bug description}

## Step 1 — Read context
Before changing anything, read:
- `gallery-spec.md` to understand the *intended* behaviour
- `.github/skills/gallery-data/SKILL.md` if the bug could involve images, settings, or stores
- The relevant source files implicated by the bug

## Step 2 — Reproduce
Identify the exact condition that triggers the bug. State:
- What the current behaviour is
- What the expected behaviour is (per spec)
- Which file/function is responsible

## Step 3 — Hypothesise and fix
Form a hypothesis about the root cause. Implement the minimal fix. Do not refactor unrelated code.

## Step 4 — Update tests
Add a regression test in `cypress/e2e/test.cy.ts` that would have caught this bug. Run:
```bash
npx cypress run --headless
```
All tests must pass.

## Step 5 — Update the spec (if needed)
If the bug revealed a missing or incorrect spec entry, update `gallery-spec.md`.

## Step 6 — Build and deploy
```bash
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug && cd ..
$ANDROID_HOME/platform-tools/adb install -r android/app/build/outputs/apk/debug/app-debug.apk
$ANDROID_HOME/platform-tools/adb shell am start -n nz.net.pseudonet.gallerygsd/.MainActivity
```

Confirm the fix is visible on the emulator.
