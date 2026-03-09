---
applyTo: "src/**"
---

# Source Code Conventions

## Stack
- **Ionic React** for UI components (`@ionic/react`)
- **Capacitor** for native Android bridges
- **Zustand** for global state (no Redux, no Context API for state)
- **Vite** as the build tool

## State Management
- Image state lives in `useImageStore` (`src/stores/useImageStore.ts`)
- Settings state lives in `useSettingsStore` (`src/stores/useSettingsStore.ts`)
- Never duplicate state — read directly from the relevant store
- Persist changes through `storageService` (`src/services/storageService.ts`), not by writing to the store alone

## Component Rules
- Pages live in `src/pages/`, reusable components in `src/components/`
- Each page/component has a paired `.css` file for styles
- Use `IonPage` + `IonContent` as the root structure for page components
- Prefer Ionic components (`IonButton`, `IonFab`, `IonPopover`, etc.) over raw HTML equivalents
- Images must never be overlapped by text — maintain a minimum 5% border on all sides and 10% bottom padding

## Capacitor / Native
- Use `Capacitor.isNativePlatform()` to guard any native-only API calls
- Status bar: hidden on MainPage, restored on all other pages
- Keep-awake: active while carousel is running
- File storage: use `storageService` which wraps `@capacitor/filesystem` + `@capacitor/preferences`

## Types
- `ImageMetadata` — canonical image record (id, name, price, sold, order, fileName, uri, createdAt, metadata)
- `ImageFormData` — mutable subset used in forms (name, price, sold, description, order, metadata)
- `CarouselSettings` / `AppSettings` — all settings fields

## Style
- Theme variables: `src/theme/variables.css`
- Global styles: `src/global.css`
- Do not use inline styles for anything themeable — use CSS variables or class names
