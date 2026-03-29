import React, { useEffect, useState, useRef, useMemo } from 'react';
import { IonPage, IonContent, useIonViewDidEnter } from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { StatusBar } from '@capacitor/status-bar';
import { KeepAwake } from '@capacitor-community/keep-awake';
import { ScreenOrientation } from '@capacitor/screen-orientation';
import { Capacitor } from '@capacitor/core';
import Carousel from '../components/Carousel';
import { useImageStore } from '../stores/useImageStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { StorageService } from '../services/storageService';
import './MainPage.css';

const MainPage: React.FC = () => {
  const history = useHistory();
  const images = useImageStore((state) => state.images);
  const isLoading = useImageStore((state) => state.isLoading);
  const currentIndex = useImageStore((state) => state.currentIndex);
  const setCurrentIndex = useImageStore((state) => state.setCurrentIndex);
  const updateImage = useImageStore((state) => state.updateImage);
  const defaultDescription = useSettingsStore((state) => state.settings.carousel.defaultDescription);
  const filterableMetadataKeys = useSettingsStore((state) => state.settings.carousel.filterableMetadataKeys);
  const rotate = useSettingsStore((state) => state.settings.carousel.rotate);
  const allowDescriptionEdit = useSettingsStore((state) => state.settings.carousel.allowDescriptionEdit);

  const [popoverOpen, setPopoverOpen] = useState(false);
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<{ key: string; value: string } | null>(null);
  const [descriptionEdit, setDescriptionEdit] = useState('');

  // Unique values with counts per filterable key
  const filterOptions = useMemo(() => {
    const opts: Record<string, { value: string; count: number }[]> = {};
    for (const key of (filterableMetadataKeys ?? [])) {
      const countMap = new Map<string, number>();
      for (const img of images) {
        const v = img.metadata?.[key];
        if (v) countMap.set(v, (countMap.get(v) ?? 0) + 1);
      }
      if (countMap.size > 0) {
        opts[key] = Array.from(countMap.entries())
          .map(([value, count]) => ({ value, count }))
          .sort((a, b) => a.value.localeCompare(b.value));
      }
    }
    return opts;
  }, [images, filterableMetadataKeys]);

  const hasFilterOptions = Object.keys(filterOptions).length > 0;

  const filteredImages = useMemo(() => {
    if (!activeFilter) return images;
    return images.filter(img => (img.metadata?.[activeFilter.key] ?? '') === activeFilter.value);
  }, [images, activeFilter]);

  const applyFilter = (filter: { key: string; value: string } | null) => {
    setActiveFilter(filter);
    setCurrentIndex(0);
    setSlideshowKey(k => k + 1);
    setFilterPopoverOpen(false);
  };

  const currentImage = filteredImages[currentIndex] ?? filteredImages[0] ?? null;

  // Sync description edit state when popover opens or the current image changes
  useEffect(() => {
    if (popoverOpen && currentImage) {
      setDescriptionEdit(currentImage.description ?? '');
    }
  }, [popoverOpen, currentImage]);

  const handleSaveDescription = async () => {
    if (!currentImage) return;
    updateImage(currentImage.id, { description: descriptionEdit });
    await StorageService.saveImageMetadata(useImageStore.getState().images);
  };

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

      // Lock orientation to portrait when rotate is disabled
      if (!rotate) {
        ScreenOrientation.lock({ orientation: 'portrait' }).catch(err => {
          console.warn('ScreenOrientation lock failed:', err);
        });
      } else {
        ScreenOrientation.unlock().catch(err => {
          console.warn('ScreenOrientation unlock failed:', err);
        });
      }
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

        // Always restore free rotation when leaving MainPage
        ScreenOrientation.unlock().catch(err => {
          console.warn('ScreenOrientation unlock failed:', err);
        });
      }
    };
  }, [rotate]);
  
  return (
    <IonPage>
      {/* Hidden long-press zone for settings access (SET-01, SET-02) */}
      <div 
        className="long-press-zone"
        style={{ pointerEvents: (popoverOpen || filterPopoverOpen) ? 'none' : 'auto' }}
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
        {images.length === 0 ? (
          <div className="empty-gallery">
            <p>No images in gallery</p>
            <p style={{fontSize: '12px', marginTop: '10px'}}>Loading: {isLoading ? 'Yes' : 'No'}</p>
          </div>
        ) : filteredImages.length === 0 ? (
          <div className="empty-gallery">
            <p>No images match the current filter</p>
          </div>
        ) : (
          <Carousel 
            key={slideshowKey}
            images={filteredImages}
            onSlideChange={setCurrentIndex}
            paused={popoverOpen || filterPopoverOpen}
          />
        )}

        {/* FAB – filter button */}
        {images.length > 0 && hasFilterOptions && (
          <button
            className={`fab-filter${activeFilter ? ' fab-filter-active' : ''}`}
            onClick={() => setFilterPopoverOpen(true)}
            aria-label="Filter images"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M4.25 5.61C6.27 8.2 10 13 10 13v6c0 .55.45 1 1 1h2c.55 0 1-.45 1-1v-6s3.72-4.8 5.74-7.39A.998.998 0 0 0 18.95 4H5.04a1 1 0 0 0-.79 1.61z"/>
            </svg>
            {activeFilter && <span className="fab-filter-badge">✓</span>}
          </button>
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
                {allowDescriptionEdit ? (
                  <div className="info-popover-description-edit">
                    <textarea
                      className="info-popover-description-textarea"
                      value={descriptionEdit}
                      onChange={(e) => setDescriptionEdit(e.target.value)}
                      placeholder={defaultDescription || 'Add a description…'}
                      rows={4}
                      data-testid="description-edit-textarea"
                    />
                    {descriptionEdit !== (currentImage.description ?? '') && (
                      <button
                        className="info-popover-save-btn"
                        onClick={handleSaveDescription}
                        data-testid="description-save-btn"
                      >
                        Save
                      </button>
                    )}
                  </div>
                ) : (
                  (currentImage.description || defaultDescription) && (
                    <p className="info-popover-description">{currentImage.description || defaultDescription}</p>
                  )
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
        {/* Filter popover */}
        {filterPopoverOpen && (
          <div className="filter-popover-backdrop" onClick={() => setFilterPopoverOpen(false)}>
            <div className="filter-popover" onClick={(e) => e.stopPropagation()}>
              <div className="filter-popover-header">
                <span className="filter-popover-title">Filter by</span>
                <button className="info-popover-close" onClick={() => setFilterPopoverOpen(false)}>&times;</button>
              </div>
              <div className="filter-popover-body">
                <button
                  className={`filter-option${activeFilter === null ? ' filter-option-active' : ''}`}
                  onClick={() => applyFilter(null)}
                >
                  <span>All images</span>
                  <span className="filter-option-count">{images.length}</span>
                </button>
                {Object.entries(filterOptions).map(([key, entries]) => (
                  <div key={key} className="filter-group">
                    <div className="filter-group-key">{key}</div>
                    {entries.map(({ value, count }) => (
                      <button
                        key={value}
                        className={`filter-option${activeFilter?.key === key && activeFilter?.value === value ? ' filter-option-active' : ''}`}
                        onClick={() => applyFilter({ key, value })}
                      >
                        <span>{value}</span>
                        <span className="filter-option-count">{count}</span>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

export default MainPage;
