import React, { useEffect, useState, useRef } from 'react';
import { IonPage, IonContent, useIonViewDidEnter } from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { StatusBar } from '@capacitor/status-bar';
import { KeepAwake } from '@capacitor-community/keep-awake';
import { Capacitor } from '@capacitor/core';
import Carousel from '../components/Carousel';
import { useImageStore } from '../stores/useImageStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import './MainPage.css';

const MainPage: React.FC = () => {
  const history = useHistory();
  const images = useImageStore((state) => state.images);
  const isLoading = useImageStore((state) => state.isLoading);
  const currentIndex = useImageStore((state) => state.currentIndex);
  const setCurrentIndex = useImageStore((state) => state.setCurrentIndex);
  const defaultDescription = useSettingsStore((state) => state.settings.carousel.defaultDescription);

  const [popoverOpen, setPopoverOpen] = useState(false);
  const currentImage = images[currentIndex] ?? images[0] ?? null;

  // Remount carousel when returning to this page so autoplay restarts
  const [slideshowKey, setSlideshowKey] = useState(0);
  useIonViewDidEnter(() => {
    setSlideshowKey((k) => k + 1);
  });
  
  // Long-press gesture state (SET-01, SET-02)
  const [longPressProgress, setLongPressProgress] = useState(0);
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const longPressStartTimeRef = useRef<number>(0);
  const animationFrameRef = useRef<number>(0);
  
  const LONG_PRESS_DURATION = 1000; // 2 seconds per SET-01
  
  // Long-press handlers
  const handleLongPressStart = (e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    longPressStartTimeRef.current = Date.now();
    
    const updateProgress = () => {
      const elapsed = Date.now() - longPressStartTimeRef.current;
      const progress = Math.min((elapsed / LONG_PRESS_DURATION) * 100, 100);
      setLongPressProgress(progress);
      
      if (progress < 100 && longPressTimerRef.current !== null) {
        animationFrameRef.current = requestAnimationFrame(updateProgress);
      }
    };
    
    longPressTimerRef.current = setTimeout(() => {
      history.push('/settings');
      setLongPressProgress(0);
    }, LONG_PRESS_DURATION);
    
    animationFrameRef.current = requestAnimationFrame(updateProgress);
  };
  
  const handleLongPressEnd = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    setLongPressProgress(0);
  };
  
  useEffect(() => {
    return () => {
      if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);
  
  useEffect(() => {
    // Configure immersive display on native platform
    if (Capacitor.isNativePlatform()) {
      // Hide status bar (CRSL-10)
      StatusBar.hide().catch(err => {
        console.warn('StatusBar hide failed:', err);
      });
      
      // Prevent screen timeout during slideshow (CRSL-11)
      KeepAwake.keepAwake().catch(err => {
        console.warn('KeepAwake failed:', err);
      });
    }
    
    // Cleanup: Restore normal behavior when leaving MainPage
    return () => {
      if (Capacitor.isNativePlatform()) {
        StatusBar.show().catch(err => {
          console.warn('StatusBar show failed:', err);
        });
        
        KeepAwake.allowSleep().catch(err => {
          console.warn('KeepAwake allowSleep failed:', err);
        });
      }
    };
  }, []);
  
  return (
    <IonPage>
      {/* Hidden long-press zone for settings access (SET-01, SET-02) */}
      <div 
        className="long-press-zone"
        style={{ pointerEvents: popoverOpen ? 'none' : 'auto' }}
        onTouchStart={handleLongPressStart}
        onTouchEnd={handleLongPressEnd}
        onTouchCancel={handleLongPressEnd}
        onMouseDown={handleLongPressStart}
        onMouseUp={handleLongPressEnd}
        onMouseLeave={handleLongPressEnd}
      >
        {longPressProgress > 0 && (
          <div className="long-press-indicator">
            <svg className="progress-ring" width="60" height="60">
              <circle
                className="progress-ring-circle"
                stroke="rgba(102, 126, 234, 0.3)"
                strokeWidth="3"
                fill="transparent"
                r="26"
                cx="30"
                cy="30"
              />
              <circle
                className="progress-ring-circle-active"
                stroke="#667eea"
                strokeWidth="3"
                fill="transparent"
                r="26"
                cx="30"
                cy="30"
                style={{
                  strokeDasharray: `${2 * Math.PI * 26}`,
                  strokeDashoffset: `${2 * Math.PI * 26 * (1 - longPressProgress / 100)}`,
                }}
              />
            </svg>
            <svg className="gear-icon" viewBox="0 0 24 24" width="24" height="24">
              <path fill="currentColor" d="M12 1v6m0 6v6M4.22 4.22l4.24 4.24m3.08 3.08l4.24 4.24M1 12h6m6 0h6M4.22 19.78l4.24-4.24m3.08-3.08l4.24-4.24M19.78 19.78l-4.24-4.24m-3.08-3.08l-4.24-4.24"/>
            </svg>
          </div>
        )}
      </div>
      
      <IonContent fullscreen className="main-page-content">
        {images.length > 0 ? (
          <Carousel 
            key={slideshowKey}
            images={images}
            onSlideChange={setCurrentIndex}
            paused={popoverOpen}
          />
        ) : (
          <div className="empty-gallery">
            <p>No images in gallery</p>
            <p style={{fontSize: '12px', marginTop: '10px'}}>Loading: {isLoading ? 'Yes' : 'No'}</p>
          </div>
        )}

        {/* FAB – info button */}
        {images.length > 0 && (
          <button
            className="fab-info"
            onClick={() => setPopoverOpen(true)}
            aria-label="Show image info"
          >
            <span className="fab-info-icon">i</span>
          </button>
        )}

        {/* Info popover */}
        {popoverOpen && currentImage && (
          <div className="info-popover-backdrop" onClick={() => setPopoverOpen(false)}>
            <div className="info-popover" onClick={(e) => e.stopPropagation()}>
              <button
                className="info-popover-close"
                onClick={() => setPopoverOpen(false)}
                aria-label="Close"
              >
                &times;
              </button>
              <div className="info-popover-body">
                <div className="info-popover-name-row">
                  <h2 className="info-popover-name">{currentImage.name}</h2>
                  {currentImage.sold && <span className="info-popover-sold-badge">SOLD</span>}
                </div>
                <p className="info-popover-price">{currentImage.price}</p>
                {(currentImage.description || defaultDescription) && (
                  <p className="info-popover-description">{currentImage.description || defaultDescription}</p>
                )}
                {Object.keys(currentImage.metadata ?? {}).length > 0 && (
                  <div className="info-popover-meta">
                    {Object.entries(currentImage.metadata).map(([key, value]) => (
                      <div key={key} className="info-popover-meta-row">
                        <span className="info-popover-meta-key">{key}</span>
                        <span className="info-popover-meta-value">{value}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

export default MainPage;
