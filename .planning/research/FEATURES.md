# Feature Research

**Domain:** Gallery/Slideshow Apps for Art Sales Display  
**Researched:** February 9, 2026  
**Confidence:** HIGH (Based on domain knowledge of gallery apps, kiosk software, and POS systems)

## Context

This research analyzes features for a portrait-mode Android slideshow app designed for artists displaying artwork at galleries/craft fairs. Key differentiator: Wall-mounted tablet display with live pricing and sold status tracking, designed to prevent visitor interference while maintaining professional presentation.

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete or broken.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Image upload from device | Standard for any gallery app | LOW | File picker integration with Android |
| Manual slideshow navigation (swipe) | Users expect to browse at their pace | LOW | Gesture detection already in spec |
| Automatic slideshow with timing control | Core gallery functionality | LOW | Timer-based state transitions |
| Image ordering/reordering | Users need control over presentation flow | MEDIUM | Drag-and-drop interface in settings |
| Basic transition effects (fade, slide) | Visual polish expected in modern apps | LOW | CSS/animation libraries provide this |
| Delete uploaded images | Users need to manage their content | LOW | Standard CRUD operation |
| Settings access behind authentication | Prevents visitors from changing display | MEDIUM | PIN/pattern lock for settings button |
| Portrait orientation lock | Tablet will be wall-mounted vertically | LOW | Manifest declaration |
| Full-screen display mode | Maximize artwork visibility | LOW | Hide system UI when not in settings |
| Image metadata (title, price) | Essential for sales context | LOW | Simple text fields per image |

### Differentiators (Competitive Advantage)

Features that set the product apart. These align with the core value proposition.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Sold status badge/overlay | Live inventory tracking at point of sale | MEDIUM | Visual indicator overlaid on sold items, prevents duplicate sales |
| Pause-on-swipe with configurable timeout | Balance manual browsing with automatic rotation | MEDIUM | Prevents slideshow from advancing while customer views specific piece |
| Hidden settings access (cog button only) | Clean public-facing UI prevents tampering | LOW | No visible settings affordance on main display |
| Price display prominently on each slide | Transparency builds trust and drives sales | LOW | Consistent overlay position across all images |
| Quick-toggle sold status from settings | Artist can mark items sold without disrupting display | MEDIUM | Fast workflow for during-event updates |
| Offline-first operation | Works reliably at venues with poor connectivity | HIGH | Local storage, no cloud dependency |
| Screen timeout prevention | Display runs continuously during event | LOW | Wake lock API |
| Battery/power monitoring alerts | Warns before display fails mid-event | MEDIUM | System battery level monitoring |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems or scope creep.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Cloud sync/backup | "I want my images everywhere" | Requires backend infrastructure, auth system, sync conflicts, ongoing costs | USB/local backup export feature if needed later |
| Social media sharing | "Visitors can share work they like" | Visitor interaction breaks kiosk model, requires permissions management, privacy concerns | Artist can share portfolio separately; display focuses on in-person sales |
| Custom fonts/themes | "I want my brand style" | Massive complexity for minimal value, testing burden, accessibility issues | Provide 2-3 professional presets only |
| Animation/video support | "My art includes motion" | File size issues, performance concerns, battery drain, scope expansion | Focus on static images; video is different product |
| Multi-device sync | "Run display on multiple tablets" | State synchronization complexity, conflict resolution, rare use case | Artist can set up multiple tablets independently |
| Analytics/viewer tracking | "How long do people view each piece?" | Privacy concerns, doesn't improve core function, creepy factor | Focus on sold status tracking which directly impacts sales |
| QR codes for piece details | "Visitors can learn more" | Encourages phone use over conversation, requires content management | Artist is present to discuss work; personal interaction is superior |
| Shopping cart/favorites | "Let visitors mark interest" | Adds transaction complexity, not needed for direct sales model | Artist uses sold status; interested buyers talk to artist directly |

## Feature Dependencies

```
Authentication System (PIN/Pattern)
    └──requires──> Settings Screen Access
                       └──requires──> Image Management
                                         └──requires──> Upload/Delete/Reorder
                                                           └──requires──> Image Metadata Edit

Slideshow Display
    ├──requires──> Image Collection (at least 1 image)
    ├──requires──> Timing Configuration (default values OK)
    └──requires──> Transition Effects (at least one)

Sold Status Feature
    ├──requires──> Image Metadata Model
    ├──enhances──> Slideshow Display (visual indicator)
    └──enhances──> Settings Management (quick toggle)

Pause-on-Swipe
    ├──requires──> Manual Navigation
    ├──requires──> Slideshow Timer
    └──conflicts──> Pure Manual Mode (no auto-advance)

Offline Operation
    └──requires──> Local Storage (SQLite/IndexedDB)
                      └──requires──> Data Model (images, metadata, settings)
```

### Dependency Notes

- **Authentication requires settings screen:** Can't protect settings without auth mechanism—but can defer auth to v1.1 if settings button is hard to find
- **Sold status enhances slideshow:** Works independently but integrates visually—can build core slideshow first
- **Pause-on-swipe conflicts with manual-only:** If slideshow is disabled, pause feature is meaningless—needs clear UX
- **Offline operation requires data model:** Must design storage layer first—fundamental architecture decision

## MVP Definition

### Launch With (v1.0)

Minimum viable product for artists to use at a weekend craft fair.

- [x] Upload 5-20 images from device storage
- [x] Display slideshow with automatic advancement (5s default)
- [x] Manual navigation via swipe with configurable pause
- [x] Add title and price to each image
- [x] Mark images as SOLD with visual indicator
- [x] Reorder image display sequence
- [x] Configure slideshow speed (3-30s range)
- [x] Basic transition effects (fade or slide)
- [x] Settings access via cog button (no auth yet)
- [x] Portrait orientation lock
- [x] Full-screen display mode
- [x] Delete uploaded images

**Justification:** Artist can display their work professionally with pricing, manage inventory in real-time, and run display reliably for 8-hour event day.

### Add After Validation (v1.1-1.5)

Features to add once core is working and artists have used v1.0.

- [ ] PIN/pattern lock for settings access — Add when artists report unauthorized changes (likely Week 2-3 of real usage)
- [ ] Image dimension validation and auto-resize — Add when artists upload problematic images
- [ ] Battery level warning system — Add based on device testing feedback
- [ ] Custom sold badge styles (2-3 options) — Add when artists request visual customization
- [ ] Transition effect variety (zoom, crossfade variants) — Low-priority polish
- [ ] Backup/restore to device storage — Add when artists request data safety

### Future Consideration (v2.0+)

Features to defer until product-market fit is established.

- [ ] Multiple display "sets" or galleries — If artists need different collections for different events
- [ ] Commission calculation (% of displayed prices) — If artists track payment to venue
- [ ] Image notes/artist statement per piece — If description text becomes important
- [ ] Time-based sold status (mark time of sale) — For sales velocity tracking
- [ ] Contact info overlay (artist name/social handle) — For visitor follow-up
- [ ] Dark mode / theme variants — Aesthetic preference, not critical

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Slideshow with auto-advance | HIGH | LOW | P0 (Blocker) |
| Image upload/management | HIGH | LOW | P0 (Blocker) |
| Sold status indicator | HIGH | MEDIUM | P0 (Core differentiator) |
| Price display | HIGH | LOW | P0 (Core differentiator) |
| Manual swipe navigation | HIGH | LOW | P0 (Table stakes) |
| Pause-on-swipe timeout | MEDIUM | MEDIUM | P1 (Differentiator) |
| Image reordering | MEDIUM | MEDIUM | P1 (Table stakes) |
| Configurable slideshow speed | MEDIUM | LOW | P1 (Table stakes) |
| Settings authentication | MEDIUM | MEDIUM | P2 (Can defer) |
| Transition effects | LOW | LOW | P1 (Polish) |
| Battery warnings | LOW | MEDIUM | P2 (Nice to have) |
| Multiple transition types | LOW | MEDIUM | P3 (Future) |
| Backup/restore | LOW | MEDIUM | P3 (Future) |

**Priority key:**
- P0: Must have for v1.0 launch (blocker)
- P1: Should have for v1.0 launch (important but can workaround)
- P2: Target for v1.1-1.5 (post-launch polish)
- P3: Future consideration (v2.0+)

## Competitor Feature Analysis

**Analysis Note:** This is a niche use case. Competitors fall into three categories:

### Digital Photo Frames / Gallery Apps
*Examples: Google Photos kiosk mode, Dayframe, PhotoSync*

| Feature | How They Do It | Our Approach |
|---------|----------------|--------------|
| Image display | Cloud-synced, automatic updates | Local-only, manual management (simpler, more reliable) |
| Slideshow timing | Fixed or limited options | Configurable 3-30s (artist control) |
| Image metadata | Photo EXIF only (date, location) | Sales-focused (title, price, sold status) |
| Navigation | Auto-only or remote control | Touch-enabled swipe with pause (visitor interaction) |
| Security | None (home use) | Settings protection (public display) |

### Retail/POS Display Systems  
*Examples: Vend Display Mode, Square Terminal, Shopify POS*

| Feature | How They Do It | Our Approach |
|---------|----------------|--------------|
| Inventory display | Product catalog with SKUs | Simple image gallery (artists don't have SKUs) |
| Price display | Integrated with payment processing | Display only (separate payment) |
| Sold tracking | Real-time inventory deduction | Manual toggle (artist marks sold) |
| Complexity | Full POS system with backend | Standalone app (no backend needed) |
| Cost | Monthly subscription + hardware | One-time purchase / free tier |

### Art Portfolio Apps
*Examples: Artwork Archive, ArtPlacer, Artsy*

| Feature | How They Do It | Our Approach |
|---------|----------------|--------------|
| Portfolio management | Cloud-based, cross-device | Local-only, single device (simpler) |
| Presentation mode | Desktop/web slideshow | Tablet-optimized, touch-enabled |
| Sales tracking | Full CRM with buyer contacts | Basic sold indicator (focused scope) |
| Target user | Professional artists with inventory | All artists, including hobbyists |
| Use case | Studio management + online sales | In-person event display only |

**Key Insight:** No existing solution combines simplicity of photo frames, sales focus of POS systems, and portability of portfolio apps. Our niche is "good enough" for weekend craft fairs without the complexity of professional systems.

## Implementation Complexity Assessment

### Low Complexity (< 1 day each)
- Image upload from device storage
- Display single image full-screen
- Manual slideshow navigation (swipe)
- Automatic timer-based advancement
- Basic transition effects (CSS/Ionic)
- Text overlay for price/title
- Portrait orientation lock
- Settings screen routing
- Delete images from collection

### Medium Complexity (1-3 days each)
- Image reordering with drag-and-drop
- Sold status toggle with visual indicator
- Pause-on-swipe with timeout logic
- Settings authentication (PIN/pattern)
- Local storage/data persistence (SQLite via Capacitor)
- Battery monitoring and warnings
- Image metadata management UI

### High Complexity (3-7 days each)
- Complete offline-first architecture
- Image optimization/resize pipeline
- Backup/restore functionality
- Multiple slideshow "sets"
- Robust error handling and edge cases

**Critical Path:** Image upload → Display → Slideshow timer → Metadata overlay → Sold status indicator = ~5-7 days core functionality

## Sources

### Domain Knowledge
- Digital photo frame features (consumer electronics market research)
- Gallery/museum kiosk systems (institutional display solutions)
- Art fair booth setups (observed at local craft markets)
- Mobile POS systems (Square, Shopify POS, Vend feature sets)
- Portfolio apps for artists (Artwork Archive, ArtPlacer)

### Technical References
- Ionic/Capacitor documentation for file picker, storage, screen control
- Android orientation and full-screen APIs
- Slideshow UI/UX patterns (Nielsen Norman Group)
- Touch gesture handling (mobile interaction design patterns)

### User Research Assumptions
- Artists display 5-20 pieces at weekend events (typical booth capacity)
- 8-hour event days require reliable battery/performance (standard craft fair)
- Price transparency builds trust (retail best practices)
- Manual sold tracking acceptable for 5-20 items (cognitive load manageable)
- Artists present at booth to answer questions (no need for detailed digital descriptions)

---
*Feature research for: Gallery slideshow app for art sales display*  
*Researched: February 9, 2026*
