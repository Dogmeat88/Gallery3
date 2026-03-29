describe('Gallery App E2E Tests', () => {
  beforeEach(() => {
    cy.visit('/')
    // Clear stored data before each test
    cy.clearLocalStorage()
  })

  it('Loads the main page with carousel', () => {
    cy.visit('/')
    // Wait for app to load
    cy.get('.swiper-slide', { timeout: 10000 }).should('exist')
  })

  it('Can navigate to settings page', () => {
    // Navigate directly to settings
    cy.visit('/settings')
    cy.contains('Gallery Settings').should('be.visible')
  })

  it('Settings page has general and images tabs', () => {
    cy.visit('/settings')
    cy.contains('Gallery Settings').should('be.visible')
    cy.contains('General').should('be.visible')
    cy.contains('Images').should('be.visible')
  })

  it('Can adjust slideshow speed', () => {
    cy.visit('/settings')
    // Verify speed slider exists on the General tab
    cy.get('#speed-slider').should('exist')
    // Try changing the value
    cy.get('#speed-slider').invoke('val', 5000).trigger('input')
  })

  it('Can navigate back to main page from settings', () => {
    cy.visit('/settings')
    cy.get('ion-back-button').click()
    cy.url().should('not.include', '/settings')
  })

  it('Images tab shows upload button', () => {
    cy.visit('/settings')
    cy.get('ion-segment-button[value="images"]').click()
    cy.contains('Add New Images').should('be.visible')
  })

  it('Images tab shows Export ZIP and Import ZIP buttons', () => {
    cy.visit('/settings')
    cy.get('ion-segment-button[value="images"]').click()
    cy.get('[data-testid="export-zip-btn"]').should('exist')
    cy.get('[data-testid="import-zip-btn"]').should('exist')
  })

  it('Export ZIP button is enabled when gallery has images', () => {
    cy.visit('/settings')
    cy.get('ion-segment-button[value="images"]').click()
    // Sample data always loads images, so the export button should be enabled
    cy.get('[data-testid="export-zip-btn"]').should('not.be.disabled')
  })

  it('Import ZIP button is enabled', () => {
    cy.visit('/settings')
    cy.get('ion-segment-button[value="images"]').click()
    cy.get('[data-testid="import-zip-btn"]').should('not.be.disabled')
  })

  it('Main page has long press zone for navigation', () => {
    cy.visit('/')
    // Check that long press zone exists
    cy.get('.long-press-zone', { timeout: 10000 }).should('exist')
  })

  it('FAB info button is visible on main page when images are present', () => {
    cy.visit('/')
    cy.get('.fab-info', { timeout: 10000 }).should('exist')
  })

  it('FAB opens info popover', () => {
    cy.visit('/')
    cy.get('.fab-info', { timeout: 10000 }).click()
    cy.get('.info-popover').should('be.visible')
  })

  it('Info popover has close button', () => {
    cy.visit('/')
    cy.get('.fab-info', { timeout: 10000 }).click()
    cy.get('.info-popover-close').should('be.visible')
  })

  it('Info popover can be closed', () => {
    cy.visit('/')
    cy.get('.fab-info', { timeout: 10000 }).click()
    cy.get('.info-popover').should('be.visible')
    cy.get('.info-popover-close').click()
    cy.get('.info-popover').should('not.exist')
  })

  it('Body has default black text and white background', () => {
    cy.visit('/')
    cy.get('body').should('have.css', 'color', 'rgb(0, 0, 0)')
    cy.get('body').should('have.css', 'background-color', 'rgb(255, 255, 255)')
  })

  it('Image edit form has a description textarea', () => {
    cy.visit('/settings')
    cy.get('ion-segment-button[value="images"]').click()
    cy.get('.btn-small.btn-edit').first().click()
    cy.get('textarea.edit-textarea').should('exist')
  })

  it('General settings has a default description textarea', () => {
    cy.visit('/settings')
    cy.get('#default-description').should('exist')
  })

  it('General settings has a filters section', () => {
    cy.visit('/settings')
    cy.get('#filterable-keys-section').should('exist')
  })

  it('General settings has a screen rotation toggle defaulting to enabled', () => {
    cy.visit('/settings')
    cy.get('[data-testid="rotate-toggle"]').should('exist').and('be.checked')
  })

  it('Screen rotation toggle can be disabled and re-enabled', () => {
    cy.visit('/settings')
    cy.get('[data-testid="rotate-toggle"]').should('be.checked')
    cy.get('[data-testid="rotate-toggle"]').uncheck()
    cy.get('[data-testid="rotate-toggle"]').should('not.be.checked')
    cy.get('[data-testid="rotate-toggle"]').check()
    cy.get('[data-testid="rotate-toggle"]').should('be.checked')
  })

  it('General settings has a resume-after-interaction selector defaulting to Immediately', () => {
    cy.visit('/settings')
    cy.get('[data-testid="resume-delay-select"]').should('exist').and('have.value', '0')
  })

  it('Resume-after-interaction selector has all four options', () => {
    cy.visit('/settings')
    cy.get('[data-testid="resume-delay-select"] option').should('have.length', 4)
    cy.get('[data-testid="resume-delay-select"]').select('30000').should('have.value', '30000')
    cy.get('[data-testid="resume-delay-select"]').select('60000').should('have.value', '60000')
    cy.get('[data-testid="resume-delay-select"]').select('300000').should('have.value', '300000')
    cy.get('[data-testid="resume-delay-select"]').select('0').should('have.value', '0')
  })

  it('Filter FAB is hidden when no filterable keys have image values', () => {
    cy.visit('/')
    cy.get('.fab-filter').should('not.exist')
  })

  // --- Regression tests for HIGH bugs ---

  // Bug #3: Sold images must still show artwork name and price overlay
  it('Sold images show artwork name and price overlay', () => {
    cy.visit('/')
    // Sample data includes at least one sold image; verify overlay is rendered for sold slides
    cy.get('.swiper-slide', { timeout: 10000 }).each(($slide) => {
      // If this slide has a sold badge, it must also have the image-overlay with name/price
      if ($slide.find('.sold-badge-overlay').length > 0) {
        cy.wrap($slide).find('.image-overlay').should('exist')
        cy.wrap($slide).find('.artwork-name').should('exist')
        cy.wrap($slide).find('.artwork-price').should('exist')
      }
    })
  })

  // Bug #4: Empty gallery message must be visible (not white-on-white)
  it('Empty gallery message is visible against the background', () => {
    cy.visit('/')
    // The empty state only renders when there are no images; check the CSS colour is not white
    cy.document().then((doc) => {
      const el = doc.querySelector('.empty-gallery') as HTMLElement | null
      if (el) {
        const color = window.getComputedStyle(el).color
        // Must not be white (rgb(255, 255, 255))
        expect(color).not.to.equal('rgb(255, 255, 255)')
      }
    })
  })

  it('General settings has an editable description toggle defaulting to disabled', () => {
    cy.visit('/settings')
    cy.get('[data-testid="allow-description-edit-toggle"]').should('exist').and('not.be.checked')
  })

  it('Info popover shows read-only description when editable description is disabled', () => {
    cy.visit('/')
    cy.get('.fab-info', { timeout: 10000 }).click()
    cy.get('.info-popover').should('be.visible')
    cy.get('[data-testid="description-edit-textarea"]').should('not.exist')
  })

  it('Info popover shows editable textarea when editable description is enabled', () => {
    cy.visit('/settings')
    cy.get('[data-testid="allow-description-edit-toggle"]').check()
    cy.contains('Save & Exit').click()
    // App navigates back after save; wait for the info FAB on the main page
    cy.get('.fab-info', { timeout: 10000 }).click()
    cy.get('.info-popover').should('be.visible')
    cy.get('[data-testid="description-edit-textarea"]').should('exist')
  })
})