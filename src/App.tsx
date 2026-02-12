import { useEffect } from 'react';
import { Redirect, Route } from 'react-router-dom';
import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Capacitor } from '@capacitor/core';
import MainPage from './pages/MainPage';
import SettingsPage from './pages/SettingsPage';
import { StorageService } from './services/storageService';
import { useImageStore } from './stores/useImageStore';
import { useSettingsStore } from './stores/useSettingsStore';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Theme variables */
import './theme/variables.css';

setupIonicReact();

const App: React.FC = () => {
  const setImages = useImageStore((state) => state.setImages);
  const setLoading = useImageStore((state) => state.setLoading);
  const setSettings = useSettingsStore((state) => state.setSettings);
  
  useEffect(() => {
    // Load persisted state on app startup
    const initializeApp = async () => {
      try {
        setLoading(true);
        
        // Load images from storage
        let savedImages = await StorageService.getImageMetadata();
        
        // Convert file:// URIs to WebView-accessible URLs for uploaded images
        savedImages = savedImages.map(img => ({
          ...img,
          uri: img.uri.startsWith('file://') ? Capacitor.convertFileSrc(img.uri) : img.uri
        }));
        
        // Populate with sample data if empty (first run)
        if (savedImages.length === 0) {
          const { SAMPLE_IMAGES } = await import('./utils/sampleData');
          savedImages = SAMPLE_IMAGES;
          await StorageService.saveImageMetadata(SAMPLE_IMAGES);
        }
        
        setImages(savedImages);
        
        // Load settings from storage
        const savedSettings = await StorageService.getSettings();
        setSettings(savedSettings);
      } catch (error) {
        console.error('Failed to initialize app:', error);
      } finally {
        setLoading(false);
      }
    };
    
    initializeApp();
  }, [setImages, setSettings, setLoading]);
  
  return (
    <IonApp>
      <IonReactRouter>
        <IonRouterOutlet>
          <Route exact path="/home">
            <MainPage />
          </Route>
          <Route exact path="/settings">
            <SettingsPage />
          </Route>
          <Route exact path="/">
            <Redirect to="/home" />
          </Route>
        </IonRouterOutlet>
      </IonReactRouter>
    </IonApp>
  );
};

export default App;
