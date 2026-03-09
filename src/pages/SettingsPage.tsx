import React, { useState, useRef } from 'react';
import { IonPage, IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonSegment, IonSegmentButton, IonLabel } from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { useSettingsStore } from '../stores/useSettingsStore';
import { FONT_OPTIONS } from '../utils/constants';
import { useImageStore } from '../stores/useImageStore';
import { StorageService } from '../services/storageService';
import { ImageMetadata } from '../types/Image';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import './SettingsPage.css';

type SettingsTab = 'carousel' | 'images';

const SettingsPage: React.FC = () => {
  const history = useHistory();
  const [activeTab, setActiveTab] = useState<SettingsTab>('carousel');
  
  // Settings store
  const settings = useSettingsStore((state) => state.settings);
  const updateCarouselSpeed = useSettingsStore((state) => state.updateCarouselSpeed);
  const updateBackgroundColor = useSettingsStore((state) => state.updateBackgroundColor);
  const updateTextColor = useSettingsStore((state) => state.updateTextColor);
  const updateFontFamily = useSettingsStore((state) => state.updateFontFamily);
  const updateFontSize = useSettingsStore((state) => state.updateFontSize);
  const updateDefaultDescription = useSettingsStore((state) => state.updateDefaultDescription);
  const updateFilterableMetadataKeys = useSettingsStore((state) => state.updateFilterableMetadataKeys);
  const resetToDefaults = useSettingsStore((state) => state.resetToDefaults);
  
  // Image store
  const images = useImageStore((state) => state.images);
  const updateImage = useImageStore((state) => state.updateImage);
  const removeImage = useImageStore((state) => state.removeImage);
  const reorderImages = useImageStore((state) => state.reorderImages);
  
  // Local state for editing
  const [editingImageId, setEditingImageId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{ name: string; price: string; sold: boolean; description: string; metadata: Record<string, string> }>({ name: '', price: '', sold: false, description: '', metadata: {} });
  const editFormOriginal = useRef<{ name: string; price: string; sold: boolean; description: string; metadata: Record<string, string> } | null>(null);
  const [newMetaKey, setNewMetaKey] = useState('');
  const [newMetaValue, setNewMetaValue] = useState('');
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [touchCurrentIndex, setTouchCurrentIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  // Collect all unique metadata keys used across all images (for datalist suggestions)
  // Includes keys from the form being edited so the current image's own keys appear too
  const allMetaKeys = Array.from(
    new Set([
      ...images.flatMap(img => Object.keys(img.metadata ?? {})),
      ...Object.keys(editForm.metadata),
    ])
  ).sort();

  // Collect all unique values per key across all images (for value datalist suggestions)
  const allMetaValuesByKey = Array.from(
    new Set(allMetaKeys)
  ).reduce<Record<string, string[]>>((acc, key) => {
    acc[key] = Array.from(
      new Set(
        images.flatMap(img => {
          const v = img.metadata?.[key];
          return v !== undefined ? [v] : [];
        })
      )
    ).sort();
    return acc;
  }, {});
  
  const handleSpeedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSpeed = parseInt(e.target.value, 10);
    updateCarouselSpeed(newSpeed);
  };

  const handleBackgroundColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateBackgroundColor(e.target.value);
  };

  const handleTextColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateTextColor(e.target.value);
  };

  const handleFontFamilyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateFontFamily(e.target.value);
  };

  const handleFontSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateFontSize(parseInt(e.target.value, 10));
  };

  const handleDefaultDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    updateDefaultDescription(e.target.value);
  };
  
  const handleSaveSettings = async () => {
    try {
      await StorageService.saveSettings(settings);
      await StorageService.saveImageMetadata(images);
      history.goBack();
    } catch (error) {
      console.error('Failed to save:', error);
    }
  };
  
  const handleResetSettings = async () => {
    try {
      resetToDefaults();
      await StorageService.saveSettings(settings);
      history.goBack();
    } catch (error) {
      console.error('Failed to reset:', error);
    }
  };
  
  // Image editing
  const startEditingImage = (image: ImageMetadata) => {
    const initial = { name: image.name, price: image.price, sold: image.sold, description: image.description ?? '', metadata: { ...(image.metadata ?? {}) } };
    setEditingImageId(image.id);
    setEditForm(initial);
    editFormOriginal.current = initial;
    setNewMetaKey('');
    setNewMetaValue('');
  };
  
  const saveImageEdit = async (id: string) => {
    updateImage(id, editForm);
    setEditingImageId(null);
    await StorageService.saveImageMetadata(useImageStore.getState().images);
  };
  
  const cancelImageEdit = () => {
    setEditingImageId(null);
    setEditForm({ name: '', price: '', sold: false, description: '', metadata: {} });
    setNewMetaKey('');
    setNewMetaValue('');
  };

  // Metadata handlers
  const handleAddMetadata = () => {
    const trimmedKey = newMetaKey.trim();
    if (!trimmedKey) return;
    if (trimmedKey in editForm.metadata) return; // keys must be unique per image
    setEditForm(f => ({ ...f, metadata: { ...f.metadata, [trimmedKey]: newMetaValue } }));
    setNewMetaKey('');
    setNewMetaValue('');
  };

  const handleRemoveMetadata = (key: string) => {
    setEditForm(f => {
      const next = { ...f.metadata };
      delete next[key];
      return { ...f, metadata: next };
    });
  };

  const handleUpdateMetadataValue = (key: string, value: string) => {
    setEditForm(f => ({ ...f, metadata: { ...f.metadata, [key]: value } }));
  };
  
  const handleDeleteImage = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this image?')) {
      const imageToDelete = images.find(img => img.id === id);
      removeImage(id);
      if (imageToDelete) {
        try {
          await Filesystem.deleteFile({
            path: `gallery/${imageToDelete.fileName}`,
            directory: Directory.Data,
          });
        } catch (e) {
          console.warn('Could not delete image file:', e);
        }
      }
      await StorageService.saveImageMetadata(useImageStore.getState().images);
    }
  };
  
  // Drag and drop for reordering
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };
  
  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
  };
  
  const handleDrop = async (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null) return;
    
    reorderImages(draggedIndex, dropIndex);
    setDraggedIndex(null);
    await StorageService.saveImageMetadata(useImageStore.getState().images);
  };
  
  // Touch support for mobile drag-and-drop
  const handleTouchStart = (_e: React.TouchEvent, index: number) => {
    if (editingImageId) return; // Don't drag while editing
    setTouchCurrentIndex(index);
    setDraggedIndex(index);
  };
  
  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchCurrentIndex === null) return;
    
    const touch = e.touches[0];
    
    // Determine which item we're hovering over
    const items = document.querySelectorAll('.image-item');
    let newIndex = touchCurrentIndex;
    
    items.forEach((item, idx) => {
      const rect = item.getBoundingClientRect();
      if (touch.clientY >= rect.top && touch.clientY <= rect.bottom) {
        newIndex = idx;
      }
    });
    
    if (newIndex !== touchCurrentIndex && draggedIndex !== null) {
      reorderImages(draggedIndex, newIndex);
      setDraggedIndex(newIndex);
      setTouchCurrentIndex(newIndex);
    }
  };
  
  const handleTouchEnd = async () => {
    if (draggedIndex !== null) {
      await StorageService.saveImageMetadata(useImageStore.getState().images);
    }
    setTouchCurrentIndex(null);
    setDraggedIndex(null);
  };
  
  // Image upload
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    setUploading(true);
    try {
      // Ensure gallery directory exists
      try {
        await Filesystem.mkdir({
          path: 'gallery',
          directory: Directory.Data,
          recursive: true,
        });
      } catch {
        // Directory might already exist, that's ok
      }
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        await processImageUpload(file);
      }
      
      // Get updated images from store after all uploads
      const updatedImages = useImageStore.getState().images;
      await StorageService.saveImageMetadata(updatedImages);
    } catch (error) {
      console.error('Upload failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      alert(`Failed to upload image: ${errorMessage}`);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };
  
  const processImageUpload = async (file: File): Promise<void> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = async (event) => {
        try {
          const base64Data = event.target?.result as string;
          
          // Resize image if needed
          const resizedBase64 = await resizeImage(base64Data, 2048);
          
          // Strip data URL prefix to get just the base64 string
          const base64Only = resizedBase64.split(',')[1] || resizedBase64;
          
          // Generate unique filename
          const timestamp = Date.now() + Math.random(); // Add randomness for multiple files
          const fileName = `gallery-${timestamp}-${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;
          
          // Save to filesystem
          const result = await Filesystem.writeFile({
            path: `gallery/${fileName}`,
            data: base64Only,
            directory: Directory.Data,
          });
          
          // Convert native file URI to WebView-accessible URL
          const webviewUri = Capacitor.convertFileSrc(result.uri);
          
          // Get current image count for proper ordering
          const currentImages = useImageStore.getState().images;
          
          // Add to image store
          const newImage: ImageMetadata = {
            id: `img-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
            name: file.name.replace(/\.[^/.]+$/, ''), // Remove extension
            price: 'Price on request',
            sold: false,
            description: '',
            order: currentImages.length,
            fileName: fileName,
            uri: webviewUri,
            createdAt: Date.now(),
            metadata: {},
          };
          
          useImageStore.getState().addImage(newImage);
          resolve();
        } catch (error) {
          console.error('Image processing error:', error);
          reject(error);
        }
      };
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  };
  
  const resizeImage = (base64Str: string, maxSize: number): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        
        // Calculate new dimensions
        if (width > maxSize || height > maxSize) {
          if (width > height) {
            height = (height / width) * maxSize;
            width = maxSize;
          } else {
            width = (width / height) * maxSize;
            height = maxSize;
          }
        }
        
        // Create canvas and resize
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        
        // Convert to base64
        const resized = canvas.toDataURL('image/jpeg', 0.9);
        resolve(resized);
      };
      img.src = base64Str;
    });
  };
  
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" />
          </IonButtons>
          <IonTitle>Gallery Settings</IonTitle>
        </IonToolbar>
        <IonToolbar>
          <IonSegment value={activeTab} onIonChange={e => setActiveTab(e.detail.value as SettingsTab)}>
            <IonSegmentButton value="carousel">
              <IonLabel>General</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="images">
              <IonLabel>Images</IonLabel>
            </IonSegmentButton>
          </IonSegment>
        </IonToolbar>
      </IonHeader>
      
      <IonContent className="settings-content">
        <div className="settings-container">
          {/* Carousel Settings Tab */}
          {activeTab === 'carousel' && (
            <div className="settings-section">
              <h2>General Settings</h2>
              
              <div className="settings-item">
                <label htmlFor="speed-slider" className="settings-label">
                  Slideshow Speed
                </label>
                <p className="settings-description">
                  Time between slides (in seconds)
                </p>
                
                <div className="slider-container">
                  <input
                    id="speed-slider"
                    type="range"
                    min="1000"
                    max="10000"
                    step="500"
                    value={settings.carousel.speed}
                    onChange={handleSpeedChange}
                    className="speed-slider"
                  />
                  <div className="speed-display">
                    <span className="speed-value">{(settings.carousel.speed / 1000).toFixed(1)}s</span>
                  </div>
                </div>
                
                <div className="slider-labels">
                  <span className="label-min">1s</span>
                  <span className="label-max">10s</span>
                </div>
              </div>
              
              <div className="settings-item">
                <label htmlFor="bg-color-picker" className="settings-label">
                  Background Colour
                </label>
                <p className="settings-description">
                  Colour shown behind images
                </p>
                <div className="color-picker-container">
                  <input
                    id="bg-color-picker"
                    type="color"
                    value={settings.carousel.backgroundColor}
                    onChange={handleBackgroundColorChange}
                    className="color-picker"
                  />
                  <span className="color-value">{settings.carousel.backgroundColor}</span>
                </div>
              </div>

              <div className="settings-item">
                <label htmlFor="text-color-picker" className="settings-label">
                  Text Colour
                </label>
                <p className="settings-description">
                  Colour of artwork name and price text
                </p>
                <div className="color-picker-container">
                  <input
                    id="text-color-picker"
                    type="color"
                    value={settings.carousel.textColor}
                    onChange={handleTextColorChange}
                    className="color-picker"
                  />
                  <span className="color-value">{settings.carousel.textColor}</span>
                </div>
              </div>

              <div className="settings-item">
                <label htmlFor="font-size-slider" className="settings-label">
                  Text Size
                </label>
                <p className="settings-description">
                  Size of artwork name and price text
                </p>
                <div className="slider-container">
                  <input
                    id="font-size-slider"
                    type="range"
                    min="10"
                    max="60"
                    step="2"
                    value={settings.carousel.fontSize}
                    onChange={handleFontSizeChange}
                    className="speed-slider"
                  />
                  <div className="speed-display">
                    <span className="speed-value">{settings.carousel.fontSize}px</span>
                  </div>
                </div>
                <div className="slider-labels">
                  <span className="label-min">10px</span>
                  <span className="label-max">60px</span>
                </div>
              </div>

              <div className="settings-item">
                <label htmlFor="font-family-select" className="settings-label">
                  Text Font
                </label>
                <p className="settings-description">
                  Font used for artwork name and price text
                </p>
                <select
                  id="font-family-select"
                  value={settings.carousel.fontFamily}
                  onChange={handleFontFamilyChange}
                  className="font-select"
                  style={{ fontFamily: settings.carousel.fontFamily }}
                >
                  {FONT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value} style={{ fontFamily: opt.value }}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="settings-item">
                <label htmlFor="default-description" className="settings-label">
                  Default Description
                </label>
                <p className="settings-description">
                  Shown in the info popover when an image has no individual description
                </p>
                <textarea
                  id="default-description"
                  value={settings.carousel.defaultDescription}
                  onChange={handleDefaultDescriptionChange}
                  placeholder="Enter a default description…"
                  className="edit-input edit-textarea settings-textarea"
                  rows={4}
                />
              </div>

              <div className="settings-item" id="filterable-keys-section">
                <label className="settings-label">Filters</label>
                <p className="settings-description">
                  Select which metadata keys can be used to filter images
                </p>
                {allMetaKeys.length === 0 ? (
                  <p className="settings-description">No metadata keys defined yet. Add metadata to images first.</p>
                ) : (
                  <div className="filterable-keys-list">
                    {allMetaKeys.map(key => (
                      <label key={key} className="filterable-key-label">
                        <input
                          type="checkbox"
                          className="filterable-key-checkbox"
                          checked={settings.carousel.filterableMetadataKeys.includes(key)}
                          onChange={(e) => {
                            const current = settings.carousel.filterableMetadataKeys;
                            updateFilterableMetadataKeys(
                              e.target.checked
                                ? [...current, key]
                                : current.filter(k => k !== key)
                            );
                          }}
                        />
                        <span>{key}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="settings-actions">
                <button onClick={handleSaveSettings} className="btn btn-primary">
                  Save & Exit
                </button>
                <button onClick={handleResetSettings} className="btn btn-secondary">
                  Reset to Defaults
                </button>
              </div>
            </div>
          )}
          
          {/* Image Management Tab */}
          {activeTab === 'images' && (
            <div className="settings-section">
              <h2>Image Management</h2>
              <p className="settings-description">
                {images.length} image{images.length !== 1 ? 's' : ''} in gallery. Drag to reorder.
              </p>
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                style={{ display: 'none' }}
                onChange={handleFileSelect}
              />
              
              <button 
                onClick={handleUploadClick} 
                className="btn btn-upload"
                disabled={uploading}
              >
                {uploading ? 'Uploading...' : '+ Add New Images'}
              </button>
              
              <div className="image-list">
                {images.map((image, index) => (
                  <div
                    key={image.id}
                    className={`image-item ${draggedIndex === index ? 'dragging' : ''}`}
                    draggable={!editingImageId}
                    onDragStart={() => handleDragStart(index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDrop={(e) => handleDrop(e, index)}
                    onTouchStart={(e) => handleTouchStart(e, index)}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                  >
                    {!editingImageId && <div className="drag-handle">☰</div>}

                    {editingImageId === image.id ? (
                      <div className="image-item-edit">
                        <div className="image-item-preview image-item-preview--edit">
                          <img src={image.uri} alt={image.name} />
                          {image.sold && <div className="sold-mini-badge">SOLD</div>}
                        </div>
                        <label className="edit-field-label">
                          Name
                          <input
                            type="text"
                            value={editForm.name}
                            onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                            placeholder="Artwork Name"
                            className="edit-input"
                          />
                        </label>
                        <label className="edit-field-label">
                          Price
                          <input
                            type="text"
                            value={editForm.price}
                            onChange={(e) => setEditForm({...editForm, price: e.target.value})}
                            placeholder="Price"
                            className="edit-input"
                          />
                        </label>
                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            checked={editForm.sold}
                            onChange={(e) => setEditForm({...editForm, sold: e.target.checked})}
                          />
                          <span>Mark as Sold</span>
                        </label>
                        <label className="edit-field-label">
                          Description
                          <textarea
                            value={editForm.description}
                            onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                            placeholder="Optional description (shown in info popover)"
                            className="edit-input edit-textarea"
                            rows={4}
                          />
                        </label>
                        <div className="metadata-section">
                          <span className="metadata-section-label">Additional Metadata</span>
                          {Object.entries(editForm.metadata).map(([key, value]) => (
                            <div key={key} className="metadata-row">
                              <span className="metadata-key-label" title={key}>{key}</span>
                              <input
                                type="text"
                                list={`meta-val-${key}`}
                                value={value}
                                onChange={(e) => handleUpdateMetadataValue(key, e.target.value)}
                                className="edit-input metadata-value-input"
                                placeholder="Value"
                              />
                              <datalist id={`meta-val-${key}`}>
                                {(allMetaValuesByKey[key] ?? []).map(v => (
                                  <option key={v} value={v} />
                                ))}
                              </datalist>
                              <button
                                onClick={() => handleRemoveMetadata(key)}
                                className="btn-meta btn-meta-remove"
                                title="Remove metadata entry"
                              >
                                −
                              </button>
                            </div>
                          ))}
                          <div className="metadata-row metadata-add-row">
                            <input
                              type="text"
                              list="meta-keys-datalist"
                              value={newMetaKey}
                              onChange={(e) => setNewMetaKey(e.target.value)}
                              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddMetadata(); } }}
                              className={`edit-input metadata-key-input${newMetaKey.trim() && newMetaKey.trim() in editForm.metadata ? ' input-error' : ''}`}
                              placeholder="Key"
                            />
                            <datalist id="meta-keys-datalist">
                              {allMetaKeys.map(k => (
                                <option key={k} value={k} />
                              ))}
                            </datalist>
                            <input
                              type="text"
                              list="meta-val-new"
                              value={newMetaValue}
                              onChange={(e) => setNewMetaValue(e.target.value)}
                              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddMetadata(); } }}
                              className="edit-input metadata-value-input"
                              placeholder="Value"
                            />
                            <datalist id="meta-val-new">
                              {(allMetaValuesByKey[newMetaKey.trim()] ?? []).map(v => (
                                <option key={v} value={v} />
                              ))}
                            </datalist>
                            <button
                              onClick={handleAddMetadata}
                              className="btn-meta btn-meta-add"
                              title="Add metadata entry"
                              disabled={!newMetaKey.trim() || newMetaKey.trim() in editForm.metadata}
                            >
                              +
                            </button>
                            {(newMetaKey || newMetaValue) && (
                              <button
                                onClick={() => { setNewMetaKey(''); setNewMetaValue(''); }}
                                className="btn-meta btn-meta-cancel"
                                title="Clear new entry"
                              >
                                ×
                              </button>
                            )}
                          </div>
                          {newMetaKey.trim() && newMetaKey.trim() in editForm.metadata && (
                            <p className="metadata-key-error">Key &ldquo;{newMetaKey.trim()}&rdquo; already exists on this image.</p>
                          )}
                        </div>
                        <div className="edit-actions">
                          <button
                            onClick={() => saveImageEdit(image.id)}
                            className="btn-small btn-primary"
                            disabled={(() => {
                              const orig = editFormOriginal.current;
                              if (!orig) return true;
                              return orig.name === editForm.name &&
                                orig.price === editForm.price &&
                                orig.sold === editForm.sold &&
                                orig.description === editForm.description &&
                                JSON.stringify(orig.metadata) === JSON.stringify(editForm.metadata);
                            })()}
                          >
                            Save
                          </button>
                          <button onClick={cancelImageEdit} className="btn-small btn-secondary">
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="image-item-preview">
                          <img src={image.uri} alt={image.name} />
                          {image.sold && <div className="sold-mini-badge">SOLD</div>}
                        </div>
                        <div className="image-item-info">
                          <h3>{image.name}</h3>
                          <p className="image-price">{image.price}</p>
                          <div className="image-item-actions">
                            <button onClick={() => startEditingImage(image)} className="btn-small btn-edit">
                              Edit
                            </button>
                            <button onClick={() => handleDeleteImage(image.id)} className="btn-small btn-delete">
                              Delete
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default SettingsPage;
