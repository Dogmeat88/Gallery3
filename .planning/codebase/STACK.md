# Technology Stack

**Analysis Date:** 2026-02-09

## Languages

**Primary:**
- TypeScript - Application code (Ionic React standard)
- JavaScript - Configuration and build scripts

**Secondary:**
- HTML/CSS - Templates and styling via Ionic components

## Runtime

**Environment:**
- Node.js 18.x or later - Development build tooling
- Capacitor Runtime - Native mobile execution (Android)

**Package Manager:**
- npm - Package management
- Lockfile: Not yet created (project not scaffolded)

## Frameworks

**Core:**
- Ionic Framework 7.x - Cross-platform UI components and theming
- React 18.x - Component framework and UI rendering
- Capacitor 5.x - Native mobile wrapper and device API access

**Testing:**
- Not yet configured - TBD during project setup

**Build/Dev:**
- Vite or Webpack - Bundler (typically Vite for new Ionic projects)
- TypeScript Compiler - Type checking and transpilation
- Ionic CLI - Project scaffolding and development server

## Key Dependencies

**Critical:**
- @ionic/react - Ionic UI components for React
- @capacitor/core - Capacitor core APIs
- @capacitor/android - Android platform support
- react & react-dom - React framework
- react-router-dom - Navigation and routing

**Infrastructure:**
- @capacitor/filesystem - Device file system access for image uploads
- @capacitor/preferences - Local storage for app settings
- @capacitor/splash-screen - Native splash screen
- @capacitor/status-bar - Status bar styling

**Features:**
- Swiper or similar - Carousel/slider implementation with touch gestures
- Image optimization library - TBD for handling uploaded images

## Configuration

**Environment:**
- No external environment variables required
- Settings stored locally via Capacitor Preferences API
- Configuration via capacitor.config.ts

**Build:**
- capacitor.config.ts - Capacitor platform configuration
- tsconfig.json - TypeScript compiler options
- ionic.config.json - Ionic project configuration
- vite.config.ts or webpack.config.js - Build configuration

## Platform Requirements

**Development:**
- Node.js 18.x or later
- npm 9.x or later
- Android Studio - For Android development and SDK
- Java JDK 11 or later - Required by Android build tools

**Production:**
- Android 7.0+ (API level 24+) - Target deployment platform
- Distributed as APK or Android App Bundle
- No backend server required (standalone mobile app)

## Notes

- Project is currently in specification phase (not yet scaffolded)
- No dependencies installed yet
- Standard Ionic React with Capacitor stack for Android mobile app
- Primarily client-side app with local storage
- Image management and carousel are core features

---

*Stack analysis: 2026-02-09*
*Update after project scaffolding and dependency installation*
