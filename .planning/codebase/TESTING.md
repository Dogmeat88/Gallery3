# Testing Patterns

**Analysis Date:** 2026-02-09

## Test Framework

**Runner:**
- Vitest 2.x (faster alternative to Jest, compatible with Ionic React)
- Config: vitest.config.ts in project root
- Integrates with Vite build system

**Assertion Library:**
- Vitest built-in expect
- Matchers: toBe, toEqual, toThrow, toMatchObject, toHaveBeenCalled
- Custom matchers from @testing-library/jest-dom

**Run Commands:**
```bash
npm test                              # Run all tests
npm test -- --watch                   # Watch mode
npm test -- --ui                      # Vitest UI
npm test -- path/to/file.test.tsx    # Single file
npm run test:coverage                 # Coverage report
npm run test:e2e                      # E2E tests (when added)
```

## Test File Organization

**Location:**
- *.test.tsx for component tests (alongside component)
- *.test.ts for service/utility tests (alongside source)
- All tests colocated with source files

**Naming:**
- ComponentName.test.tsx for React components
- service-name.test.ts for services and utilities
- integration.test.ts for integration tests (if separate)

**Structure:**
```
src/
  components/
    ImageCarousel/
      ImageCarousel.tsx
      ImageCarousel.test.tsx
      ImageCarousel.css
  services/
    image-storage.ts
    image-storage.test.ts
  utils/
    image-utils.ts
    image-utils.test.ts
  pages/
    MainPage/
      MainPage.tsx
      MainPage.test.tsx
```

## Test Structure

**Suite Organization:**
```typescript
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ImageCarousel } from './ImageCarousel';

describe('ImageCarousel', () => {
  describe('rendering', () => {
    it('should display images in carousel', () => {
      // arrange
      const images = [createTestImage(), createTestImage()];

      // act
      render(<ImageCarousel images={images} />);

      // assert
      expect(screen.getAllByRole('img')).toHaveLength(2);
    });
  });

  describe('interactions', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.restoreAllMocks();
      vi.useRealTimers();
    });

    it('should advance automatically after delay', () => {
      // test code
    });
  });
});
```

**Patterns:**
- describe blocks for grouping related tests
- Nested describe for different aspects (rendering, interactions, lifecycle)
- beforeEach for per-test setup, avoid beforeAll
- afterEach to clean up (restore mocks, clear timers)
- Explicit arrange/act/assert structure
- One primary assertion per test (multiple expects OK for verification)

## React Component Testing

**Testing Library:**
- @testing-library/react for component testing
- @testing-library/user-event for user interactions
- Prefer queries: getByRole > getByLabelText > getByTestId

**Component Test Pattern:**
```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SettingsPage } from './SettingsPage';

describe('SettingsPage', () => {
  it('should update carousel speed', async () => {
    const user = userEvent.setup();
    const mockOnSave = vi.fn();

    render(<SettingsPage onSave={mockOnSave} />);

    const speedInput = screen.getByLabelText('Carousel speed (ms)');
    await user.clear(speedInput);
    await user.type(speedInput, '3000');

    const saveButton = screen.getByRole('button', { name: /save/i });
    await user.click(saveButton);

    expect(mockOnSave).toHaveBeenCalledWith({ speed: 3000 });
  });
});
```

**Ionic Component Testing:**
- Mock IonRouter for navigation tests
- Test Ionic lifecycle hooks separately
- Use data-testid for Ionic components without semantic roles

**Async Testing:**
```typescript
it('should load images on mount', async () => {
  render(<ImageGallery />);

  await waitFor(() => {
    expect(screen.getByText('Image 1')).toBeInTheDocument();
  });
});
```

## Mocking

**Framework:**
- Vitest built-in mocking (vi)
- Mock modules with vi.mock()
- Mock implementations with vi.fn()

**Capacitor Plugins:**
```typescript
import { vi } from 'vitest';
import { Filesystem } from '@capacitor/filesystem';

vi.mock('@capacitor/filesystem', () => ({
  Filesystem: {
    readFile: vi.fn().mockResolvedValue({ data: 'mock-data' }),
    writeFile: vi.fn().mockResolvedValue({ uri: 'file://mock-uri' }),
    deleteFile: vi.fn().mockResolvedValue(undefined),
  },
}));

describe('ImageStorage', () => {
  it('should save image to filesystem', async () => {
    const mockWrite = vi.mocked(Filesystem.writeFile);

    await saveImage(mockFile);

    expect(mockWrite).toHaveBeenCalledWith(
      expect.objectContaining({
        path: expect.stringContaining('.jpg'),
        data: expect.any(String),
      })
    );
  });
});
```

**React Hooks:**
```typescript
import { vi } from 'vitest';
import { useIonRouter } from '@ionic/react';

vi.mock('@ionic/react', async () => {
  const actual = await vi.importActual('@ionic/react');
  return {
    ...actual,
    useIonRouter: vi.fn(),
  };
});

it('should navigate to settings', () => {
  const mockPush = vi.fn();
  vi.mocked(useIonRouter).mockReturnValue({ push: mockPush } as any);

  render(<MainPage />);
  fireEvent.click(screen.getByLabelText('Settings'));

  expect(mockPush).toHaveBeenCalledWith('/settings');
});
```

**What to Mock:**
- Capacitor plugins (Filesystem, Camera, etc.)
- External navigation (IonRouter)
- Timers for carousel auto-advance (vi.useFakeTimers())
- Local storage / preferences
- File pickers and system dialogs

**What NOT to Mock:**
- Pure utility functions
- React hooks (useState, useEffect) - test behavior, not implementation
- Simple components (test integration with real components)
- TypeScript types

## Fixtures and Factories

**Test Data:**
```typescript
// Factory functions for test data
function createTestImage(overrides?: Partial<ImageMetadata>): ImageMetadata {
  return {
    id: crypto.randomUUID(),
    uri: 'file://test-image.jpg',
    displayName: 'Test Image',
    order: 0,
    price: null,
    sold: false,
    uploadedAt: new Date().toISOString(),
    ...overrides,
  };
}

function createTestSettings(overrides?: Partial<CarouselSettings>): CarouselSettings {
  return {
    speed: 5000,
    transition: 'fade',
    pauseDuration: 10000,
    ...overrides,
  };
}
```

**Mock Files:**
```typescript
// Create mock File object for upload tests
function createMockFile(
  name = 'test.jpg',
  type = 'image/jpeg',
  size = 1024
): File {
  const blob = new Blob(['mock-image-data'], { type });
  return new File([blob], name, { type });
}
```

**Location:**
- Factory functions: in test file if used once, in test-utils.ts if shared
- Mock data: inline for simple cases, factories for complex objects
- Shared test utilities: src/test-utils/ directory

**Example test-utils.ts:**
```typescript
// src/test-utils/index.ts
export { createTestImage, createTestSettings };
export { mockFilesystem } from './mocks/filesystem';
export { renderWithRouter } from './render-helpers';
```

## Coverage

**Requirements:**
- Target: 80% line coverage for services and utilities
- Target: 70% for components (UI harder to test comprehensively)
- No enforcement in CI initially (track for awareness)
- Critical paths require 100% coverage (image upload, storage)

**Configuration:**
- Vitest coverage via c8 (built-in)
- Excludes: *.test.ts, *.test.tsx, test-utils/, *.config.ts
- Reports: HTML, JSON, LCOV

**View Coverage:**
```bash
npm run test:coverage
open coverage/index.html  # View HTML report
```

**Focus Areas (require high coverage):**
- Image storage service (CRUD operations)
- Carousel settings persistence
- Image metadata management
- Upload/delete operations

## Test Types

**Unit Tests:**
- Test single function or component in isolation
- Mock all external dependencies (Capacitor, file system)
- Fast: each test <100ms
- Examples: utility functions, pure components, service functions

**Integration Tests:**
- Test multiple components/services together
- Mock only external boundaries (Capacitor plugins, storage)
- Test component + service interactions
- Examples: ImageCarousel + image storage, Settings page + config service

**E2E Tests:**
- Future: use @ionic/e2e or Playwright for Android
- Test full user flows on real device/simulator
- Not implemented initially (manual testing during development)

## Common Patterns

**Async Component Tests:**
```typescript
it('should display uploaded images', async () => {
  vi.mocked(Filesystem.readdir).mockResolvedValue({
    files: [{ name: 'img1.jpg' }],
  });

  render(<ImageGallery />);

  await waitFor(() => {
    expect(screen.getByAltText('img1.jpg')).toBeInTheDocument();
  });
});
```

**Error Testing:**
```typescript
it('should display error on upload failure', async () => {
  vi.mocked(Filesystem.writeFile).mockRejectedValue(
    new Error('Insufficient storage')
  );

  render(<UploadButton />);

  await userEvent.click(screen.getByRole('button', { name: 'Upload' }));

  await waitFor(() => {
    expect(screen.getByText(/upload failed/i)).toBeInTheDocument();
  });
});
```

**Timer Testing (Carousel):**
```typescript
it('should auto-advance after configured delay', () => {
  vi.useFakeTimers();

  const { rerender } = render(<ImageCarousel images={images} speed={5000} />);

  expect(screen.getByAltText('Image 1')).toBeVisible();

  vi.advanceTimersByTime(5000);

  expect(screen.getByAltText('Image 2')).toBeVisible();

  vi.useRealTimers();
});
```

**User Interaction Testing:**
```typescript
it('should pause carousel on manual swipe', async () => {
  const user = userEvent.setup();
  vi.useFakeTimers();

  render(<ImageCarousel images={images} pauseDuration={10000} />);

  // Simulate swipe (touch or mouse drag)
  const carousel = screen.getByTestId('carousel-container');
  await user.pointer([
    { keys: '[TouchA>]', target: carousel, coords: { x: 200, y: 100 } },
    { coords: { x: 50, y: 100 } },
    { keys: '[/TouchA]' },
  ]);

  // Advance less than pause duration
  vi.advanceTimersByTime(5000);

  // Should still be on same image (paused)
  expect(screen.getByAltText('Image 1')).toBeVisible();

  vi.useRealTimers();
});
```

**Reorder Testing (Drag and Drop):**
```typescript
it('should reorder images via drag and drop', async () => {
  const user = userEvent.setup();
  const mockOnReorder = vi.fn();

  render(<ImageList images={images} onReorder={mockOnReorder} />);

  const firstImage = screen.getByTestId('image-0');
  const secondImage = screen.getByTestId('image-1');

  // Simulate drag and drop
  await user.pointer([
    { keys: '[MouseLeft>]', target: firstImage },
    { target: secondImage },
    { keys: '[/MouseLeft]' },
  ]);

  expect(mockOnReorder).toHaveBeenCalledWith([images[1], images[0]]);
});
```

**Navigation Testing:**
```typescript
it('should navigate to settings on button click', async () => {
  const mockPush = vi.fn();
  vi.mocked(useIonRouter).mockReturnValue({
    push: mockPush,
  } as any);

  render(<MainPage />);

  await userEvent.click(screen.getByLabelText('Settings'));

  expect(mockPush).toHaveBeenCalledWith('/settings');
});
```

**Snapshot Testing:**
- Avoid for Ionic components (too brittle with class names)
- Consider for static content or error messages only
- Not recommended as primary testing strategy

---

*Testing analysis: 2026-02-09*
*Based on Ionic React + Vitest + Testing Library best practices*
*Update when test patterns evolve during development*
