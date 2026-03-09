# Gallery App Data Model — Skill

**USE THIS SKILL** when: implementing or modifying image management, settings persistence, carousel behaviour, filtering, or anything touching the stores/services/types.

---

## Core Types (`src/types/`)

### `ImageMetadata`
The canonical record for a single gallery image.

| Field | Type | Notes |
|-------|------|-------|
| `id` | `string` | Unique: `timestamp_random` |
| `name` | `string` | Display name shown on slide and in info popover |
| `price` | `string` | Formatted string e.g. `"$1,200"` |
| `sold` | `boolean` | Shows "SOLD" badge when `true` |
| `description` | `string?` | Per-image description shown in info popover; falls back to `CarouselSettings.defaultDescription` |
| `order` | `number` | 0-indexed display sequence; sorted ascending |
| `fileName` | `string` | Filename stored on Filesystem e.g. `"1234567890_abc123.jpg"` |
| `uri` | `string` | Capacitor `file://` or `capacitor://` URI |
| `createdAt` | `number` | Unix ms timestamp |
| `metadata` | `Record<string,string>` | Arbitrary key-value pairs; keys can be made filterable in settings |

### `ImageFormData`
Mutable subset used in add/edit forms.  Fields: `name`, `price`, `sold`, `description`, `order`, `metadata`.

### `CarouselSettings`
| Field | Type | Default |
|-------|------|---------|
| `speed` | `number` (ms) | `5000` |
| `backgroundColor` | `string` (hex) | `#ffffff` |
| `textColor` | `string` (hex) | `#ffffff` |
| `fontFamily` | `string` | `sans-serif` |
| `fontSize` | `number` (px) | `20` |
| `defaultDescription` | `string` | `""` |
| `filterableMetadataKeys` | `string[]` | `[]` |

`AppSettings.carousel` is the only nested key — no other top-level keys exist yet.

---

## Stores (`src/stores/`)

### `useImageStore`
```ts
images: ImageMetadata[]          // sorted by .order ascending
currentIndex: number
isLoading: boolean

setImages(images)
addImage(image)                  // inserts and re-sorts by order
updateImage(id, Partial<ImageMetadata>)
removeImage(id)
reorderImages(fromIndex, toIndex) // also updates .order fields
setCurrentIndex(index)
setLoading(loading)
```

### `useSettingsStore`
```ts
settings: AppSettings
loadSettings()                   // reads from storageService
saveSettings(settings)           // persists to storageService
resetSettings()                  // reverts to defaults + persists
```

---

## Storage Service (`src/services/storageService.ts`)
- Wraps `@capacitor/filesystem` (image files) and `@capacitor/preferences` (JSON settings + image metadata)
- **Always use this service** to read/write images and settings — do not call Capacitor APIs directly
- Key functions to check: `loadImages()`, `saveImage()`, `deleteImage()`, `loadSettings()`, `saveSettings()`

---

## Filtering Logic
- `filterableMetadataKeys` in settings controls which `metadata` keys appear as filter options
- Filter options are derived client-side from `images[].metadata[key]` grouped by value with counts
- Only one filter is active at a time: `{ key: string; value: string } | null`
- Applying a filter resets `currentIndex` to 0 and remounts the carousel (`slideshowKey` bump)

---

## Sample Data (`src/utils/sampleData.ts`)
Pre-populated images used in development/testing. Follow the same `ImageMetadata` shape.
