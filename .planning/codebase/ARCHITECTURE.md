# Architecture

**Analysis Date:** 2026-02-09

## Pattern Overview

**Overall:** Hybrid Mobile Application (Ionic React + Capacitor)

**Key Characteristics:**
- Single Page Application (SPA) with React components
- Native mobile wrapper via Capacitor for platform APIs
- Client-side state management for carousel and settings
- Local storage for user preferences and image metadata
- File system access via Capacitor plugins for image management

## Layers

**Presentation Layer:**
- Purpose: User interface and interaction handling
- Contains: React components, pages, UI state management
- Location: `src/pages/`, `src/components/`
- Depends on: Service layer for business logic, Capacitor plugins for native features
- Used by: Ionic Router for navigation

**Service Layer:**
- Purpose: Business logic and data operations
- Contains: Image management service, carousel controller, settings service
- Location: `src/services/`
- Depends on: Capacitor plugins (Filesystem, Storage), utility functions
- Used by: React components and custom hooks

**Data Layer:**
- Purpose: Persistent storage and state management
- Contains: Local storage abstraction, image metadata persistence, settings storage
- Location: `src/services/storage/`, state management hooks
- Depends on: Capacitor Storage plugin, browser localStorage as fallback
- Used by: Service layer

**Native Bridge Layer:**
- Purpose: Interface between web code and native platform features
- Contains: Capacitor plugin integrations, native API wrappers
- Location: Capacitor configuration and plugin imports
- Depends on: Capacitor core, platform-specific plugins
- Used by: Service layer for file system, storage, and device features

## Data Flow

**Application Startup:**

1. App initializes via Ionic React bootstrapping
2. Capacitor initializes native platform bridge
3. Settings loaded from persistent storage (Capacitor Storage)
4. Image metadata loaded (display order, names, prices, sold status)
5. Main page renders with carousel component
6. Carousel initializes with configured speed and transition effect

**Image Carousel Cycle:**

1. Carousel component receives image list from image service
2. Automatic transition timer triggers based on configured speed (default 5000ms)
3. Transition effect applied (fade, slide) based on settings
4. Next image displayed in defined order
5. Cycle continues unless manual swipe detected

**Manual Swipe Interaction:**

1. User swipes left or right on carousel
2. Touch event captured by Ionic gesture system
3. Manual swipe detected, automatic timer paused
4. Image transitions immediately to next/previous
5. Pause timer starts (default 10000ms)
6. After pause, automatic carousel resumes

**Settings Management Flow:**

1. User clicks settings button (cog icon)
2. Router navigates to settings page
3. Settings page loads current values from storage
4. User modifies carousel speed, transition effect, or image metadata
5. Changes validated and saved to persistent storage
6. Settings applied immediately (reactive state update)
7. User clicks back arrow to return to main page
8. Carousel reflects updated settings

**Image Upload and Management:**

1. User navigates to Settings > Images
2. Selects "Upload" option
3. Capacitor Filesystem plugin opens native file picker (Google Photos or device storage)
4. Selected images copied to app's private storage
5. Image metadata created (display name, order, price, sold status)
6. Metadata persisted to local storage
7. Image list updated, carousel refreshes

**State Management:**
- React hooks (useState, useEffect, useContext) for local component state
- Custom hooks for shared state (carousel state, settings)
- Capacitor Storage for persistent data (settings, image metadata)
- In-memory state for carousel playback control

## Key Abstractions

**CarouselController:**
- Purpose: Manages carousel playback, transitions, and timing
- Examples: Auto-play logic, manual override detection, transition effects
- Pattern: Service singleton with observable state

**ImageService:**
- Purpose: Handles image loading, metadata management, and file operations
- Examples: Upload images, delete images, reorder images, update metadata
- Pattern: Service singleton with Capacitor Filesystem integration

**SettingsService:**
- Purpose: Manages application settings persistence and retrieval
- Examples: Get/set carousel speed, get/set transition effect
- Pattern: Service singleton with Capacitor Storage integration

**Page:**
- Purpose: Top-level view container representing a screen
- Examples: MainPage (carousel), SettingsPage
- Pattern: React functional component with Ionic page lifecycle

**Component:**
- Purpose: Reusable UI elements
- Examples: Carousel, ImageMetadataEditor, SettingsForm
- Pattern: React functional component with props and hooks

## Entry Points

**Application Entry:**
- Location: `src/main.tsx` (or `src/index.tsx`)
- Triggers: App launch from Android device
- Responsibilities: Initialize React, register Ionic components, mount root component, initialize Capacitor

**Page Routes:**
- Location: `src/App.tsx` with React Router (Ionic Router)
- Triggers: User navigation via buttons or programmatic routing
- Responsibilities: Route matching, page transitions, maintain navigation stack

**Main Page:**
- Location: `src/pages/MainPage.tsx`
- Triggers: Default route on app launch
- Responsibilities: Display carousel, handle swipe gestures, show settings button

**Settings Page:**
- Location: `src/pages/SettingsPage.tsx`
- Triggers: Settings button click on main page
- Responsibilities: Display and update settings, manage images, navigate back to main

## Error Handling

**Strategy:** Try-catch at service boundaries with user-friendly error messages

**Patterns:**
- Service methods throw descriptive errors for invalid operations
- Components catch errors and display toast notifications (Ionic Toast)
- File system errors handled gracefully with fallback messages
- Settings validation errors shown inline before save
- Network/storage failures logged and presented to user

## Cross-Cutting Concerns

**Logging:**
- Console logging in development mode
- Error tracking for production builds
- Capacitor plugin errors logged with context

**Validation:**
- Settings inputs validated before persistence (e.g., carousel speed > 0)
- Image metadata validated on edit (required fields, data types)
- File uploads validated for supported formats

**Storage:**
- Capacitor Storage API for key-value persistence
- File system access via Capacitor Filesystem plugin
- Fallback to localStorage if Capacitor Storage unavailable

**Accessibility:**
- ARIA labels on all interactive elements
- Semantic HTML for screen reader compatibility
- Touch target sizes meet platform guidelines (44x44px minimum)
- Icon buttons include accessible labels
- Keyboard navigation support where applicable

**Performance:**
- Image lazy loading for carousel
- Virtual scrolling for image management list
- Debounced settings updates
- Optimized re-renders with React.memo where appropriate

---

*Architecture analysis: 2026-02-09*
*Update when major patterns change*
