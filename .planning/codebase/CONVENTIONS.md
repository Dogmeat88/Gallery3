# Coding Conventions

**Analysis Date:** 2026-02-09

## Naming Patterns

**Files:**
- PascalCase for React components (MainPage.tsx, SettingsPage.tsx, CarouselViewer.tsx)
- kebab-case for utilities and services (image-storage.ts, carousel-config.ts)
- *.test.tsx for component tests, *.test.ts for service/utility tests
- index.ts for barrel exports in directories

**Components:**
- PascalCase for all React components
- Include descriptive qualifiers (ImageCarousel, SettingsButton, BackButton)
- Pages suffixed with Page (MainPage, SettingsPage)

**Functions:**
- camelCase for all functions and methods
- Use descriptive action verbs (uploadImage, deleteImage, updateCarouselSpeed)
- Event handlers prefixed with handle (handleSwipe, handleSettingsClick, handleImageUpload)
- Boolean getters prefixed with is/has (isCarouselPaused, hasImages)
- Async functions: no special prefix

**Variables:**
- camelCase for all variables
- UPPER_SNAKE_CASE for constants (DEFAULT_CAROUSEL_SPEED, MAX_IMAGE_SIZE, MIN_PAUSE_DURATION)
- Boolean variables prefixed with is/has (isLoading, hasSaved)
- Array variables pluralized (images, uploadedFiles, transitions)

**Types:**
- PascalCase for interfaces (no I prefix: ImageMetadata, CarouselConfig, SettingsState)
- PascalCase for type aliases (TransitionEffect, CarouselSpeed, ImageOrder)
- PascalCase for enums, UPPER_CASE for enum values (TransitionType.FADE, TransitionType.SLIDE_LEFT)
- Suffix Props for component props (MainPageProps, CarouselViewerProps)
- Suffix State for state interfaces (SettingsState, CarouselState)

## Code Style

**Formatting:**
- Prettier with default Ionic React configuration
- 2-space indentation
- 100 character line length
- Single quotes for strings (except JSX attributes use double quotes)
- Semicolons required
- Trailing commas in multiline arrays/objects
- Arrow functions preferred for callbacks

**Linting:**
- ESLint with @ionic/eslint-config
- Extends @typescript-eslint/recommended
- React hooks rules enforced (exhaustive-deps)
- No unused variables or imports
- Prefer const over let, never var
- Run: npm run lint

**TypeScript:**
- Strict mode enabled (strict: true)
- No implicit any (noImplicitAny: true)
- Prefer interface over type for object shapes
- Use type for unions, intersections, and primitives
- Explicit return types for public functions
- Import types: import type { Type } from '...'

## Import Organization

**Order:**
1. React and React-related (react, react-dom, react-router)
2. Ionic React components (@ionic/react)
3. Capacitor plugins (@capacitor/*)
4. External packages (other third-party)
5. Internal modules (absolute imports @/)
6. Relative imports (./components, ../utils)
7. Type-only imports (import type {})
8. Styles (./Component.css, ./Component.module.css)

**Grouping:**
- Blank line between each group
- Alphabetical order within each group
- Destructure multiple imports from same module

**Path Aliases:**
- @/ maps to src/ root
- @components/ maps to src/components/
- @pages/ maps to src/pages/
- @services/ maps to src/services/
- @utils/ maps to src/utils/
- @types/ maps to src/types/

**Example:**
```typescript
import { useState, useEffect } from 'react';
import { IonPage, IonButton, IonIcon } from '@ionic/react';
import { Filesystem } from '@capacitor/filesystem';

import { uploadImage } from '@services/image-storage';
import { CarouselConfig } from '@types/carousel';

import { ImageThumbnail } from './ImageThumbnail';
import type { ImageMetadata } from '../types';

import './SettingsPage.css';
```

## Error Handling

**Patterns:**
- Use try/catch for async operations and I/O
- Throw custom errors extending Error class
- Catch at component boundaries, display user-friendly messages
- Log errors before throwing or displaying to user
- Never silently catch errors (always log or handle)

**Error Types:**
- ValidationError for invalid user input
- StorageError for file system operations
- ConfigError for invalid configuration
- NetworkError for external API failures (if applicable)

**Async Error Handling:**
```typescript
try {
  await uploadImage(file);
  showSuccessToast('Image uploaded');
} catch (error) {
  console.error('Failed to upload image:', error);
  showErrorToast('Failed to upload image. Please try again.');
}
```

## Logging

**Framework:**
- console.log for development only
- Remove or gate behind __DEV__ for production
- Use structured logging for complex operations

**Patterns:**
- Log user actions for debugging (console.log('User swiped left'))
- Log errors with context (console.error('Upload failed:', { file, error }))
- Log state transitions in development
- No logging in production builds (except errors to monitoring service)

**Levels:**
- console.log() for general info (dev only)
- console.warn() for deprecation warnings
- console.error() for errors that need attention

## Comments

**When to Comment:**
- Explain why, not what
- Document business rules (// Pause for 10s after manual swipe per spec)
- Explain workarounds (// iOS requires explicit permission for file access)
- Document non-obvious Capacitor API usage
- Avoid obvious comments (// Set loading to true)

**JSDoc/TSDoc:**
- Required for public service functions
- Optional for React components (props should be self-documenting)
- Use @param, @returns, @throws for service functions

**Example:**
```typescript
/**
 * Upload image to device storage and update metadata
 * @param file - Image file from file picker
 * @param order - Display order for carousel
 * @returns Metadata for the uploaded image
 * @throws StorageError if file system operation fails
 */
async function uploadImage(file: File, order: number): Promise<ImageMetadata>
```

**TODO Comments:**
- Format: // TODO: description
- Link to issue if exists: // TODO: Add batch delete (issue #42)
- Place near affected code

## React Patterns

**Hooks:**
- Extract complex logic to custom hooks (useCarousel, useImageStorage)
- useState for simple local state
- useReducer for complex state with multiple actions
- useEffect cleanup functions required for subscriptions/timers
- Follow hooks rules (top level only, React functions only)

**Components:**
- Functional components only (no class components)
- Props destructured in parameter list
- Explicit return type for complex components
- Extract subcomponents for reusability
- Keep components under 200 lines (extract helpers)

**State Management:**
- Local state with useState for component-specific data
- Context for app-wide state (settings, image list)
- No Redux or external state library (keep it simple)
- Lift state up when needed by multiple components

**Props:**
- Define Props interface for each component
- Optional props with ? or default values
- Callback props prefixed with on (onSwipe, onSettingsClick)
- Destructure props immediately: function Component({ prop1, prop2 }: Props)

## Ionic Patterns

**Components:**
- Use Ionic components over HTML elements (IonButton vs button)
- Wrap page content in IonPage, IonHeader, IonContent
- Use IonIcon with Ionicons names (settings, arrowBack)
- Follow Ionic lifecycle (ionViewWillEnter, ionViewDidLeave)

**Styling:**
- CSS custom properties (variables) for theming
- Scoped styles with CSS modules or component-specific CSS files
- Follow Ionic color scheme (primary, secondary, success, warning, danger)
- Use Ionic CSS utilities (ion-padding, ion-margin)

**Navigation:**
- useIonRouter hook for programmatic navigation
- IonRouterOutlet for routing configuration
- IonBackButton for automatic back navigation
- Pass data via route params or state

## File Organization

**Component Files:**
```
src/components/
  ImageCarousel/
    ImageCarousel.tsx       # Component implementation
    ImageCarousel.test.tsx  # Tests
    ImageCarousel.css       # Styles
    index.ts                # Re-export
```

**Page Files:**
```
src/pages/
  MainPage/
    MainPage.tsx
    MainPage.test.tsx
    MainPage.css
    index.ts
```

**Services:**
```
src/services/
  image-storage.ts          # Image persistence
  image-storage.test.ts     # Service tests
  carousel-config.ts        # Settings persistence
```

## Function Design

**Size:**
- Keep under 50 lines
- Extract helpers for complex logic
- Pure functions preferred (no side effects)

**Parameters:**
- Max 3 parameters for regular functions
- Use options object for 4+ parameters
- Destructure object parameters
- Required params first, optional params last

**Return Values:**
- Explicit return types for public functions
- Return early for guard clauses
- Consistent return type (avoid undefined | T)

## Module Design

**Exports:**
- Named exports for services and utilities
- Default exports optional for React components (prefer named)
- Barrel exports (index.ts) for public API
- Keep internal helpers unexported

**Barrel Files:**
```typescript
// src/components/index.ts
export { ImageCarousel } from './ImageCarousel';
export { SettingsButton } from './SettingsButton';
export type { ImageCarouselProps } from './ImageCarousel';
```

---

*Convention analysis: 2026-02-09*
*Based on Ionic React + TypeScript best practices*
*Update when patterns emerge during development*
