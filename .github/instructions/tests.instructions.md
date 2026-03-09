---
applyTo: "cypress/**"
---

# Cypress Test Conventions

## Setup
- Tests live in `cypress/e2e/test.cy.ts`
- The app runs at `http://localhost:5173` (Vite dev server) during tests
- The Cypress config is `cypress.config.ts`

## Selector Strategy
- Prefer `data-testid` attributes: `cy.get('[data-testid="..."]')`
- Fall back to Ionic shadow DOM piercing with `>>>` only when necessary
- Avoid CSS class selectors — they change when Ionic updates

## Test Structure
- Group related tests under `describe()` blocks matching page/feature names
- Each `it()` block tests exactly one observable behaviour
- Reset state before each test with `cy.clearLocalStorage()` where images or settings could bleed across tests

## Common Patterns
```ts
// Visit the app
cy.visit('/');

// Wait for Ionic hydration
cy.get('ion-app').should('exist');

// Interact with Ionic popover
cy.get('[data-testid="filter-fab"]').click();
cy.get('ion-popover').should('be.visible');

// Long-press gesture (1 second)
cy.get('ion-content').trigger('pointerdown');
cy.wait(1100);
cy.get('ion-content').trigger('pointerup');
```

## Coverage Requirements
- Every new feature must have at least one `it()` block
- Test the happy path; add edge cases for anything the spec calls out explicitly
- Empty-state rendering, filter behaviour, popover open/close, settings persistence
