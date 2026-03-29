Name: Gallery
Path: ~/repos/
Copyright: Kenneth Dixon 2026
License: Apache 2.0
Primary Target: Android

Technologies:
- Ionic React
- Capacitor

Description:
This app defaults to showing the main page with a full-screen automatic image carousel displaying uploaded images in the defined order. Settings are accessed via a hidden long-press gesture on the main page. The settings page provides slideshow and image management options. Styling is consistent throughout the app.

Pages:
  - Main Page
    - Automatic full-screen image carousel with configurable speed
    - Images are displayed with a minimum 5% border/padding on all sides; bottom padding is 10% to give breathing room above the artwork name/price text
    - The info FAB is positioned at a fixed 28px from the bottom-right corner
    - Slide background colour is configurable (defaults to white)
    - Each slide displays the artwork name and price as a text block below the image (never overlapping it)
      - Text colour is configurable (defaults to white, see Slideshow Tab settings)
    - Sold images display a prominent "SOLD" badge overlay
    - Swipe left or right to manually advance slides
      - Swipe only, no previous/next buttons
    - Status bar is hidden while on the main page for a fully immersive display
      - Status bar is restored when navigating away from the main page
    - Screen is kept awake (no sleep/timeout) while the carousel is active
    - Hidden long-press gesture (1 second) anywhere on screen to navigate to Settings
      - An animated circular progress ring with a gear icon is shown during the long press
      - Releasing before 1 second cancels the navigation
    - Empty state message shown when no images have been uploaded
    - Filter FAB displayed in the top-left corner when images are present and at least one filterable metadata key has values
      - Shows a funnel icon; turns purple with a red badge when a filter is active
      - Tapping opens a filter popover anchored to the top-right
      - Popover lists "All images" and, for each filterable key, all unique values found across the images
      - Selecting a value filters the slideshow to images where that key matches that value
      - Only one filter active at a time; selecting a new value replaces the current one
      - Selecting "All images" clears the filter and resets the carousel
      - When a filter is active and no images match, shows "No images match the current filter"
      - The slideshow pauses while the filter popover is open
    - Floating action button (FAB) displayed in the bottom-right corner when images are present
      - Tapping the FAB opens a read-only info popover for the currently displayed slide
      - The slideshow pauses on the current image while the popover is open
      - The popover is full-screen with a 5% margin on all sides and a slightly transparent white background
      - The popover shows: artwork name (with inline "SOLD" badge if sold), price, description (image-specific if set, otherwise the slideshow default description if set), and any additional metadata key-value pairs
      - A circular FAB close button (×) at the top-right corner of the popover dismisses it and resumes the slideshow
      - Tapping outside the popover also dismisses it

  - Settings Page
    - Back arrow button (top-left) to return to the main page
    - Two tabs: "Slideshow" and "Images"

    - General Tab
      - Slideshow speed slider: controls auto-advance delay from 1s to 10s (default 5s / 5000ms)
        - Displays current value in seconds (e.g. "5.0s")
        - Slider step size: 500ms
      - Resume After Interaction selector: how long to wait before auto-advance resumes after a manual swipe (default: Immediately)
        - Options: Immediately (0), 30 seconds, 1 minute, 5 minutes
        - When set to Immediately, auto-advance is never paused by user interaction
        - When set to any other value, auto-advance pauses on swipe and resumes after the chosen delay
      - Screen Rotation toggle: controls whether the screen auto-rotates with the phone (default: enabled)
        - When enabled: screen follows the physical device orientation
        - When disabled: screen is locked to portrait regardless of phone rotation
        - Lock is applied on the main (carousel) page only; unlocked when navigating away
      - Background colour picker: sets the background colour shown behind images (default #ffffff)
        - Displays the selected hex value alongside the colour swatch
      - Text colour picker: sets the colour of artwork name and price overlay text (default #ffffff)
        - Displays the selected hex value alongside the colour swatch
      - Font selector: sets the font used for artwork name and price overlay text (default: Sans-serif)
        - Options: Sans-serif, Serif, Monospace, Arial, Georgia, Courier New, Trebuchet MS, Palatino
      - Text size slider: controls the font size of the overlay text from 10px to 60px (default 20px)
        - Slider step size: 2px
        - Price text is displayed at 80% of the name text size
      - Default Description: multiline text field used as a fallback description in the info popover
        - Shown in the popover when the current image has no individual description set
        - Defaults to empty string
      - Editable Description toggle: controls whether the description in the info panel is editable (default: disabled)
        - When enabled: the info popover shows a textarea pre-filled with the image's own description (empty if none)
        - A "Save" button appears when the textarea content differs from the saved description; tapping it persists the change
        - When disabled: the description is read-only text (existing behaviour)
      - Filters section (id="filterable-keys-section"):
        - Lists all unique metadata keys found across all images
        - Each key has a checkbox; when checked the key's values are available as filters
        - Checked keys are stored in settings.carousel.filterableMetadataKeys (string[])
        - When no metadata keys exist across any image, displays a placeholder message
      - "Save & Exit" button: persists settings and returns to main page
      - "Reset to Defaults" button: resets settings and returns to main page

    - Images Tab
      - Displays count of images currently in the gallery
      - "Add New Images" button: opens device file picker (accepts JPEG, PNG, WebP)
        - Multiple images can be selected and uploaded at once
        - Images are automatically resized to a maximum dimension of 2048px (JPEG quality 0.9)
        - New images are appended to the end of the display order
        - Default price for new images: "Price on request"
      - Image list with drag-and-drop reordering (mouse and touch/mobile supported)
        - Drag handle (☰) on each image row
      - Per-image actions:
        - Thumbnail preview (with mini "SOLD" badge if sold)
        - Edit button: inline editing of:
          - Display Name
          - Price (free-form string, e.g. "$1,200")
          - Sold checkbox (marks item as sold)
          - Description: multiline text field below the sold checkbox
            - Not displayed in the carousel/gallery
            - Displayed in the info popover, below the price
          - Additional Metadata: dynamic key-value pairs
            - Existing pairs shown as: [key label] [value input] [− remove button]
            - Keys are read-only labels once set; remove and re-add to change a key
            - Value inputs are free text and offer a dropdown of all unique values used
              for the same key across all images (via HTML datalist)
            - Keys must be unique per image
            - Add new pair row: [key input] [value input] [+ add button]
              - Key input is free text and offers a dropdown of all key names
                used across other images (via HTML datalist)
              - Value input is free text and offers a dropdown of all unique values
                used for the same key across all images (via HTML datalist)
              - Add triggered by clicking + or pressing Enter in either new-pair field
              - + button is disabled when key field is empty or key already exists on the image
          - Save / Cancel buttons; Save persists changes immediately without navigating away
        - Delete button: removes image with a confirmation dialog
      - Image order changes (drag-and-drop) are saved automatically

Image Metadata Fields:
  - id: unique identifier (timestamp + random number)
  - name: display name for the artwork
  - price: display price string (e.g. "$1,200" or "Price on request")
  - sold: boolean availability status
  - order: display sequence index (0-based)
  - fileName: filename on device filesystem
  - uri: WebView-accessible file URI
  - createdAt: timestamp when image was added
  - description: optional multiline text description (shown in the info popover only, not in the carousel)
  - metadata: dynamic key-value pairs (Record<string, string>); keys unique per image; defaults to {}

ZIP Import / Export (Images tab):
  - Export ZIP button: packages all gallery images and a metadata.csv into a downloadable .zip
    - CSV columns: fileName, name, price, sold, description, then one column per metadata key (sorted)
    - Image files are included in the ZIP root, named by their internal fileName
    - Compression: DEFLATE
    - Export filename: gallery-export-YYYY-MM-DD.zip
    - Button is disabled when the gallery is empty or export is in progress
    - If any image file cannot be read, a warning is shown and those images are omitted from the ZIP
    - On native (Android): ZIP is written to cache then the native share sheet is opened so the user can choose where to save it (Files, Drive, etc.)
    - On web: shows a File System Access API save-file picker if available; falls back to anchor download
    - If the user cancels the save picker, export is silently aborted (no error shown)
  - Import ZIP button: accepts a .zip file and adds images to the gallery
    - ZIP must contain a metadata.csv at the root; otherwise an error is shown
    - CSV reserved columns (case-insensitive): fileName, name, price, sold, description
    - Any additional columns are imported as image metadata key-value pairs
    - sold column accepts: true/false, yes/no, 1/0
    - Each row's fileName must match an image file in the ZIP root; missing files produce per-row errors
    - Valid rows are processed and added to the gallery even if some rows have errors
    - All imported images are resized to max 2048px (JPEG) before storage
    - A result message is shown after import: number imported, number skipped, per-row error list
    - Validation errors shown inline below the buttons (not as alerts)

Data Persistence:
  - Settings and image metadata are saved to device storage via Capacitor Preferences
  - Image files are saved to the app's data directory under a "gallery/" folder
  - Storage keys: "gallery_images", "gallery_settings"

UI/UX Requirements:
- Default body text colour is black (#000000)
- Default body background colour is white (#ffffff)
- All buttons must be clearly labeled
- Consistent button styling throughout the application
- Proper accessibility with tooltips and feedback
- Ensure button icons are as specified, double check this

Misc Acceptance Criteria:
- Ensure all lint rules are adhered to
- No visible settings button on the main page — access is intentionally hidden via long-press
- Transition effect selector is not currently implemented (speed only)