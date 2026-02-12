Name: Gallery
Path: ~/repos/
Copyright: Kenneth Dixon 2026
License: Apache 2.0
Primary Target: Android

Technologies:
- Ionic React
- Capacitor

Description: 
This app defaults to showing the main page with an automatic image carousel displaying uploaded images in the defined order. The main page includes a settings button with a cog icon to open the settings page. The settings page includes carousel transition options for customization. All buttons are labeled appropriately with a close button (back arrow icon) to return to the main page. Styling is consistent throughout the app, including all buttons.

Pages:
  - Main Page
    - Automatic full screen image carousel with configurable speed and transition effects 
    - Swipe left or right control
      - Just swipe control, no prevouse or next buttons
      - After manual swipe, pause automatic carousel for a configurable amount of time (default 10000ms) 
    - Settings button with a cog icon
    
  - Settings Page
    - General
      - Carousel speed (milliseconds) - Default 5000ms
      - Carousel transition effect options (fade, slide(left/right), etc.)
    - Images
      - Upload images from goodle photos or devices file system
      - Manage uploaded images:
        - Delete images
        - Change display order
        - Edit image metadata:
          - Display Name
          - Display Order
          - Price
          - Sold Checkbox
      - Close button with a back arrow icon to return to main page

UI/UX Requirements:
- All buttons must be clearly labeled
- Consistent button styling throughout the application
- Proper accessibility with tooltips and feedback
- Ensure button icons are as specified, double check this

Misc Acceptance Critera
- Ensure all lint rules are adhered to