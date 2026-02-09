# Gallery

## What This Is

A portrait-mode Android slideshow app for artists to display their artwork with pricing at galleries and shows. Features automatic carousel with manual swipe control, sold item badges, and hidden settings for managing artwork collections of 5-20 pieces.

## Core Value

Artists can professionally present their artwork inventory with live pricing and availability status on a public display without risk of accidental interference from gallery visitors.

## Requirements

### Validated

(None yet — ship to validate)

### Active

**Display Experience:**
- [ ] App displays full-screen automatic image carousel in portrait orientation
- [ ] Carousel advances automatically at configurable speed (default 5000ms)
- [ ] User can swipe left/right to manually navigate between images
- [ ] After manual swipe, carousel pauses for configurable duration (default 10000ms) before resuming auto-advance
- [ ] Carousel supports configurable transition effects (fade, slide left/right)
- [ ] Each image displays with artwork name and price
- [ ] Sold items remain visible in carousel with clear "SOLD" badge/overlay

**Settings Access:**
- [ ] Settings accessed via long-press gesture on screen corner (not visible button)
- [ ] Settings page displays back arrow icon to return to main display
- [ ] Hidden access prevents accidental tampering by gallery visitors

**Carousel Configuration:**
- [ ] Artist can adjust carousel speed in milliseconds from settings
- [ ] Artist can select transition effect from available options
- [ ] Artist can adjust pause duration after manual swipe
- [ ] Settings changes apply immediately to active carousel

**Image Management:**
- [ ] Artist can upload images from Google Photos
- [ ] Artist can upload images from device file system
- [ ] Artist can delete images from gallery
- [ ] Artist can reorder images to control display sequence
- [ ] Upload and management only available via settings page

**Image Metadata:**
- [ ] Each image has editable Display Name field
- [ ] Each image has editable Display Order field for sequencing
- [ ] Each image has editable Price field
- [ ] Each image has Sold checkbox to mark as sold
- [ ] Metadata editable from settings page image management section

**Technical Foundation:**
- [ ] Built with Ionic React framework
- [ ] Uses Capacitor for native Android integration
- [ ] Supports offline operation with local storage
- [ ] Handles 5-20 high-resolution artwork images without performance issues
- [ ] Enforces portrait orientation lock

### Out of Scope

- **In-app payment processing** — Artist handles sales offline; app is display-only
- **Multi-user/multi-artist features** — Single artist per installation, no accounts or authentication
- **Cloud sync or backup** — All data stored locally on device
- **Analytics or visitor tracking** — Pure display tool without metrics collection
- **Landscape orientation** — Portrait-only for wall-mounted display use case
- **Remote management** — All configuration done hands-on via device
- **QR codes or contact info display** — Simple info display only; buyer contacts seller directly
- **Inventory management or sales history** — Only tracks sold/available status
- **Image editing or filters** — Artist prepares images externally
- **Multiple galleries or collections** — Single active collection per device

## Context

**Use Case:**
Single artist displaying 5-20 artworks in public gallery, craft fair, or studio setting on wall-mounted or stand-mounted Android tablet. Primary goal is professional presentation with live pricing and availability status while preventing visitor interference.

**User Flow:**
Visitors view automatic slideshow → see piece they like → note name/price → ask artist/staff to purchase. Artist updates sold status from hidden settings between sales. Collection updated between shows via image upload/removal.

**Display Environment:**
Public-facing in gallery or event space. Device may be unattended for periods. Portrait orientation on mounted tablet provides optimal viewing for vertical artwork common in paintings and photography.

**Technical Foundation:**
Starting from greenfield. Ionic React chosen for cross-platform capability and rich UI components. Capacitor provides native Android features (file system, storage) while maintaining web development workflow. Target Android as primary platform per artist's device preference.

## Constraints

- **Platform**: Android primary target — Artist's existing device and primary deployment environment
- **Orientation**: Portrait mode only — Wall-mounted display optimized for vertical artwork
- **Scale**: 5-20 images maximum — Small focused exhibition scope, not large archive management
- **Connectivity**: Offline-first required — Gallery/event spaces may have unreliable internet
- **User Model**: Single artist per device — No authentication, accounts, or multi-user complexity
- **Image Quality**: Must handle high-resolution photos — Professional artwork photography at full quality
- **Performance**: Smooth transitions on mid-range tablets — Cannot assume latest flagship devices

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Hidden settings via long-press corner | Prevents accidental access by gallery visitors while keeping artist access simple | — Pending |
| Sold items remain visible with badge | Shows full body of work and creates social proof versus removing from display | — Pending |
| Portrait orientation lock | Optimized for vertical artwork display on wall-mounted tablets | — Pending |
| No authentication | Single artist use case doesn't justify login complexity | — Pending |
| Local storage only | Offline requirement + no multi-device sync need = simpler architecture | — Pending |
| Upload from Google Photos + file system | Covers artist's existing photo workflow without requiring new tools | — Pending |

---
*Last updated: 2026-02-09 after initialization*
