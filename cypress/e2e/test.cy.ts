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

  it('Settings page has slideshow and images tabs', () => {
    cy.visit('/settings')
    cy.contains('Gallery Settings').should('be.visible')
    cy.contains('Slideshow').should('be.visible')
    cy.contains('Images').should('be.visible')
  })

  it('Can adjust slideshow speed', () => {
    cy.visit('/settings')
    // Verify speed slider exists on the Slideshow tab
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

  it('Slideshow settings has a default description textarea', () => {
    cy.visit('/settings')
    cy.get('#default-description').should('exist')
  })

  it('Slideshow settings has a filters section', () => {
    cy.visit('/settings')
    cy.get('#filterable-keys-section').should('exist')
  })

  it('Filter FAB is hidden when no filterable keys have image values', () => {
    cy.visit('/')
    cy.get('.fab-filter').should('not.exist')
  })
})