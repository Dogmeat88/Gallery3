# External Integrations

**Analysis Date:** 2026-02-09

## APIs & External Services

**Google Photos API:**
- Google Photos REST API - Image import from user's Google Photos library
  - Integration method: OAuth 2.0 + REST API via fetch/axios
  - Auth: OAuth 2.0 consent flow for photos.readonly scope
  - SDK/Client: @google-cloud/photos or direct REST API
  - Scopes needed: `https://www.googleapis.com/auth/photoslibrary.readonly`
  - Rate limits: Standard Google API quotas apply

**External APIs:**
- None additional currently planned

## Data Storage

**Databases:**
- None - No external database required
- All data stored locally on device

**File Storage:**
- Device Local Storage - Via Capacitor Filesystem API
  - Images stored in app's private directory
  - Metadata stored alongside images or in separate JSON files
  - Capacity: Limited by device available storage

**Caching:**
- Capacitor Preferences API - For app settings and configuration
  - Carousel speed setting (default: 5000ms)
  - Pause duration after manual swipe (default: 10000ms)
  - Transition effect selection (fade, slide, etc.)
  - Image metadata (display name, order, price, sold status)

## Authentication & Identity

**Auth Provider:**
- Google OAuth 2.0 - Only for Google Photos API access
  - Implementation: OAuth 2.0 consent flow via Capacitor Browser plugin
  - Token storage: Secure storage via Capacitor Preferences or SecureStorage plugin
  - Session management: Refresh tokens for maintaining Photos API access
  - Scope: Read-only access to user's Google Photos library

**OAuth Integrations:**
- Google OAuth - Photos library access only
  - Client ID: TBD (will be registered in Google Cloud Console)
  - Redirect URI: Custom app scheme for Capacitor (com.gallerygsd://oauth/callback)

## Monitoring & Observability

**Error Tracking:**
- None configured currently
- Consider: Sentry for production error tracking

**Analytics:**
- None configured currently
- Consider: Firebase Analytics or similar for usage metrics

**Logs:**
- Console logs only during development
- No external log aggregation

## CI/CD & Deployment

**Hosting:**
- N/A (Native mobile app, not web-hosted)
- Distribution via Android package (APK/AAB)

**CI Pipeline:**
- Not yet configured
- Consider: GitHub Actions for automated builds
- Android builds can use Fastlane or direct Gradle

**App Distribution:**
- Development: Direct APK installation
- Production options:
  - Google Play Store (primary distribution)
  - Direct APK download (alternative)

## Environment Configuration

**Development:**
- No required environment variables
- Google OAuth credentials configured in app code
- All settings managed within app UI

**Staging:**
- N/A for mobile app (no staging environment)
- Testing via development builds on physical devices/emulators

**Production:**
- Google OAuth production credentials
- Release signing keys for Android
- App follows Android security best practices

## Webhooks & Callbacks

**Incoming:**
- None - No server-side webhooks

**Outgoing:**
- None - No outbound webhooks
- OAuth callback: Custom URL scheme handled by Capacitor

## Device APIs & Permissions

**Capacitor Plugins:**
- Filesystem API - Read/write images to device storage
  - Permission: Storage access
- Camera (potential future) - Direct photo capture
  - Permission: Camera access
- Preferences API - Local key-value storage
  - Permission: None required
- Browser API - OAuth flow handling
  - Permission: None required
- Splash Screen - App launch experience
  - Permission: None required
- Status Bar - Native UI integration
  - Permission: None required

**Required Android Permissions:**
- READ_EXTERNAL_STORAGE - For accessing device photo library
- WRITE_EXTERNAL_STORAGE - For saving uploaded images
- INTERNET - For Google Photos API calls

## Integration Notes

- This is a primarily offline-first application
- Google Photos integration is optional (users can also upload from device filesystem)
- No user accounts or authentication for the app itself
- All data is local to the device, no cloud sync
- Google OAuth is solely for importing photos from Google Photos

---

*Integration audit: 2026-02-09*
*Update after implementing Google Photos integration and finalizing API choices*
