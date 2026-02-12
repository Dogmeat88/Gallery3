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
    cy.get('input[type="range"]').should('exist')
    // Try changing the value
    cy.get('input[type="range"]').invoke('val', 5).trigger('input')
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

  it('Carousel automatically advances slides', () => {
    cy.visit('/')
    // Get the first slide's image src
    cy.get('.swiper-slide-active img', { timeout: 10000 })
      .should('exist')
      .invoke('attr', 'src')
      .then((firstSrc) => {
        // Wait for slide to change (based on carousel speed, default is likely 3-5 seconds)
        cy.wait(6000)
        // Check that the active slide has changed
        cy.get('.swiper-slide-active img')
          .invoke('attr', 'src')
          .should('not.equal', firstSrc)
      })
  })
})