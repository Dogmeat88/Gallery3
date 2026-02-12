import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'nz.net.pseudonet.gallerygsd',
  appName: 'Gallery',
  webDir: 'dist',
  server: {
    androidScheme: 'https'  // CRITICAL: Use HTTPS scheme for Android content access
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: "#000000",
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#000000'
    }
  }
};

export default config;
