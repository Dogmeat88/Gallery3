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
import { Share } from '@capacitor/share';
import JSZip from 'jszip';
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
  const updateRotate = useSettingsStore((state) => state.updateRotate);
  const updateResumeDelay = useSettingsStore((state) => state.updateResumeDelay);
  const updateAllowDescriptionEdit = useSettingsStore((state) => state.updateAllowDescriptionEdit);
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
  const zipImportRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ type: 'success' | 'error' | 'warning'; message: string; errors?: string[] } | null>(null);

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

  // === ZIP Import / Export helpers ===

  const escapeCsv = (val: string): string => {
    if (val.includes(',') || val.includes('"') || val.includes('\n') || val.includes('\r')) {
      return `"${val.replace(/"/g, '""')}"`;
    }
    return val;
  };

  const generateCsv = (imgs: ImageMetadata[]): string => {
    const metaKeys = Array.from(new Set(imgs.flatMap(img => Object.keys(img.metadata ?? {})))).sort();
    const headers = ['fileName', 'name', 'price', 'sold', 'description', ...metaKeys];
    const rows = imgs.map(img =>
      [img.fileName, img.name, img.price, img.sold ? 'true' : 'false', img.description ?? '', ...metaKeys.map(k => img.metadata?.[k] ?? '')]
        .map(escapeCsv).join(',')
    );
    return [headers.join(','), ...rows].join('\r\n');
  };

  const parseCsv = (text: string): Record<string, string>[] => {
    const tokens: string[][] = [];
    let current = '';
    let inQuotes = false;
    let currentRow: string[] = [];
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') { current += '"'; i++; }
        else if (ch === '"') { inQuotes = false; }
        else { current += ch; }
      } else {
        if (ch === '"') { inQuotes = true; }
        else if (ch === ',') { currentRow.push(current); current = ''; }
        else if (ch === '\r' && next === '\n') { currentRow.push(current); current = ''; tokens.push(currentRow); currentRow = []; i++; }
        else if (ch === '\n') { currentRow.push(current); current = ''; tokens.push(currentRow); currentRow = []; }
        else { current += ch; }
      }
    }
    if (current !== '' || currentRow.length > 0) { currentRow.push(current); tokens.push(currentRow); }
    if (tokens.length < 2) return [];
    const RESERVED_MAP: Record<string, string> = { filename: 'fileName', name: 'name', price: 'price', sold: 'sold', description: 'description' };
    const headers = tokens[0].map(h => { const lo = h.trim().toLowerCase(); return RESERVED_MAP[lo] ?? h.trim(); });
    return tokens.slice(1).filter(row => row.some(v => v.trim() !== '')).map(row => {
      const obj: Record<string, string> = {};
      headers.forEach((h, idx) => { obj[h] = (row[idx] ?? '').trim(); });
      return obj;
    });
  };

  const rowToMetadata = (row: Record<string, string>): Record<string, string> => {
    const reserved = new Set(['fileName', 'name', 'price', 'sold', 'description']);
    const result: Record<string, string> = {};
    for (const [key, value] of Object.entries(row)) {
      if (!reserved.has(key) && value !== '') result[key] = value;
    }
    return result;
  };

  const getMimeType = (fileName: string): string => {
    const ext = fileName.split('.').pop()?.toLowerCase() ?? '';
    const map: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp' };
    return map[ext] ?? 'image/jpeg';
  };

  const handleExportZip = async () => {
    setExporting(true);
    setImportResult(null);
    try {
      const zip = new JSZip();
      zip.file('metadata.csv', generateCsv(images));

      let missingFiles = 0;
      for (const image of images) {
        try {
          const { data } = await Filesystem.readFile({
            path: `gallery/${image.fileName}`,
            directory: Directory.Data,
          });
          zip.file(image.fileName, data as string, { base64: true });
        } catch {
          missingFiles++;
          console.warn(`Export: could not read file for "${image.name}"`);
        }
      }

      const fileName = `gallery-export-${new Date().toISOString().slice(0, 10)}.zip`;

      if (Capacitor.isNativePlatform()) {
        // Generate directly as base64 — avoids the btoa/spread stack-overflow problem
        const base64 = await zip.generateAsync({ type: 'base64', compression: 'DEFLATE' });

        // Write to app-scoped external storage (visible via Files app and USB, no permissions needed)
        const writeResult = await Filesystem.writeFile({
          path: fileName,
          data: base64,
          directory: Directory.External,
        });
        // Use files[] array — exposes Drive, Gmail, and file-manager targets on real devices
        await Share.share({
          title: fileName,
          files: [writeResult.uri],
          dialogTitle: 'Save or share your gallery export',
        });
      } else {
        const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
        // Web: try File System Access API (save dialog), fall back to anchor download
        const showSavePicker = (window as Window & { showSaveFilePicker?: (opts: unknown) => Promise<FileSystemFileHandle> }).showSaveFilePicker;
        if (typeof showSavePicker === 'function') {
          try {
            const handle = await showSavePicker({
              suggestedName: fileName,
              types: [{ description: 'ZIP archive', accept: { 'application/zip': ['.zip'] } }],
            });
            const writable = await handle.createWritable();
            await writable.write(blob);
            await writable.close();
          } catch (err) {
            // User cancelled the picker — treat as no-op
            if (err instanceof Error && err.name === 'AbortError') {
              setExporting(false);
              return;
            }
            throw err;
          }
        } else {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = fileName;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }
      }

      if (missingFiles > 0) {
        setImportResult({ type: 'warning', message: `Export complete — ${missingFiles} image file${missingFiles !== 1 ? 's' : ''} could not be read and were omitted.` });
      }
    } catch (err) {
      console.error('Export failed:', err);
      setImportResult({ type: 'error', message: 'Export failed. Please try again.' });
    } finally {
      setExporting(false);
    }
  };

  const handleImportZip = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setImportResult(null);

    try {
      let zip: JSZip;
      try {
        zip = await JSZip.loadAsync(file);
      } catch {
        setImportResult({ type: 'error', message: 'Could not open the ZIP file. Make sure it is a valid .zip archive.' });
        return;
      }

      const csvEntry = zip.file('metadata.csv');
      if (!csvEntry) {
        setImportResult({ type: 'error', message: 'No metadata.csv found in the ZIP. The archive must contain a metadata.csv in its root.' });
        return;
      }

      const csvText = await csvEntry.async('string');
      const rows = parseCsv(csvText);

      if (rows.length === 0) {
        setImportResult({ type: 'error', message: 'metadata.csv contains no data rows. Add at least one image row below the header line.' });
        return;
      }
      if (!('fileName' in rows[0])) {
        setImportResult({ type: 'error', message: 'metadata.csv is missing a "fileName" column. This column is required to match rows to image files in the ZIP.' });
        return;
      }
      if (!('name' in rows[0])) {
        setImportResult({ type: 'error', message: 'metadata.csv is missing a "name" column. This column is required for artwork names.' });
        return;
      }

      const rowErrors: string[] = [];
      const validRows: typeof rows = [];

      rows.forEach((row, i) => {
        const label = `Row ${i + 2}`;
        if (!row['fileName']) { rowErrors.push(`${label} ("${row['name'] || '?'}"): fileName is empty.`); return; }
        if (!row['name']) { rowErrors.push(`${label}: name is empty.`); return; }
        if (!zip.file(row['fileName'])) { rowErrors.push(`${label} ("${row['name']}"): file "${row['fileName']}" not found in ZIP.`); return; }
        validRows.push(row);
      });

      if (validRows.length === 0) {
        setImportResult({ type: 'error', message: 'No valid rows found. Fix the errors below and try again:', errors: rowErrors });
        return;
      }

      // Delete existing image files then clear the store
      const existingImages = useImageStore.getState().images;
      for (const img of existingImages) {
        try {
          await Filesystem.deleteFile({ path: `gallery/${img.fileName}`, directory: Directory.Data });
        } catch { /* file may already be missing */ }
      }
      useImageStore.getState().setImages([]);

      try {
        await Filesystem.mkdir({ path: 'gallery', directory: Directory.Data, recursive: true });
      } catch { /* already exists */ }

      let imported = 0;
      const processErrors: string[] = [];

      for (const row of validRows) {
        const srcFileName = row['fileName'];
        try {
          const zipEntry = zip.file(srcFileName)!;
          const base64Data = await zipEntry.async('base64');
          const dataUrl = `data:${getMimeType(srcFileName)};base64,${base64Data}`;
          const resizedBase64 = await resizeImage(dataUrl, 2048);
          const base64Only = resizedBase64.split(',')[1] || resizedBase64;

          const ts = Date.now() + Math.random();
          const safeName = srcFileName.replace(/[^a-zA-Z0-9.]/g, '_');
          const newFileName = `gallery-${ts}-${safeName}`;

          const result = await Filesystem.writeFile({
            path: `gallery/${newFileName}`,
            data: base64Only,
            directory: Directory.Data,
          });

          const webviewUri = Capacitor.convertFileSrc(result.uri);
          const currentImgs = useImageStore.getState().images;
          const sold = ['true', 'yes', '1'].includes((row['sold'] ?? '').toLowerCase());

          const newImage: ImageMetadata = {
            id: `img-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
            name: row['name'],
            price: row['price'] || 'Price on request',
            sold,
            description: row['description'] ?? '',
            order: currentImgs.length,
            fileName: newFileName,
            uri: webviewUri,
            createdAt: Date.now(),
            metadata: rowToMetadata(row),
          };

          useImageStore.getState().addImage(newImage);
          imported++;
          await new Promise(r => setTimeout(r, 5));
        } catch (err) {
          console.error(`Import error for "${row['name']}":`, err);
          processErrors.push(`"${row['name']}": failed to process image file.`);
        }
      }

      await StorageService.saveImageMetadata(useImageStore.getState().images);

      const allErrors = [...rowErrors, ...processErrors];
      const parts = [`${imported} image${imported !== 1 ? 's' : ''} imported`];
      if (allErrors.length > 0) parts.push(`${allErrors.length} skipped`);
      setImportResult({
        type: imported > 0 ? 'success' : 'warning',
        message: parts.join(', ') + (imported > 0 ? ' successfully.' : '.'),
        errors: allErrors.length > 0 ? allErrors : undefined,
      });
    } catch (err) {
      console.error('Import failed:', err);
      setImportResult({ type: 'error', message: 'Import failed unexpectedly. Please check your ZIP file and try again.' });
    } finally {
      setImporting(false);
      if (zipImportRef.current) zipImportRef.current.value = '';
    }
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
                <label htmlFor="resume-delay-select" className="settings-label">
                  Resume After Interaction
                </label>
                <p className="settings-description">
                  How long to wait before auto-advancing resumes after a manual swipe
                </p>
                <select
                  id="resume-delay-select"
                  value={settings.carousel.resumeDelay}
                  onChange={(e) => updateResumeDelay(parseInt(e.target.value, 10))}
                  className="font-select"
                  data-testid="resume-delay-select"
                >
                  <option value={0}>Immediately</option>
                  <option value={30000}>30 seconds</option>
                  <option value={60000}>1 minute</option>
                  <option value={300000}>5 minutes</option>
                </select>
              </div>

              <div className="settings-item">
                <label htmlFor="rotate-toggle" className="settings-label">
                  Screen Rotation
                </label>
                <p className="settings-description">
                  Allow the screen to rotate with the phone. When disabled, the display is locked to portrait.
                </p>
                <label className="toggle-label">
                  <input
                    id="rotate-toggle"
                    type="checkbox"
                    checked={settings.carousel.rotate}
                    onChange={(e) => updateRotate(e.target.checked)}
                    className="toggle-checkbox"
                    data-testid="rotate-toggle"
                  />
                  <span className="toggle-text">{settings.carousel.rotate ? 'Enabled' : 'Disabled (locked to portrait)'}</span>
                </label>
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

              <div className="settings-item">
                <label htmlFor="allow-description-edit-toggle" className="settings-label">
                  Editable Description
                </label>
                <p className="settings-description">
                  Allow the description to be edited directly in the info panel
                </p>
                <label className="toggle-label">
                  <input
                    id="allow-description-edit-toggle"
                    type="checkbox"
                    checked={settings.carousel.allowDescriptionEdit}
                    onChange={(e) => updateAllowDescriptionEdit(e.target.checked)}
                    className="toggle-checkbox"
                    data-testid="allow-description-edit-toggle"
                  />
                  <span className="toggle-text">{settings.carousel.allowDescriptionEdit ? 'Enabled' : 'Disabled'}</span>
                </label>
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
              <input
                ref={zipImportRef}
                type="file"
                accept=".zip"
                style={{ display: 'none' }}
                onChange={handleImportZip}
              />
              
              <button 
                onClick={handleUploadClick} 
                className="btn btn-upload"
                disabled={uploading}
              >
                {uploading ? 'Uploading...' : '+ Add New Images'}
              </button>

              <div className="import-export-section">
                <p className="settings-label import-export-label">Import / Export</p>
                <p className="settings-description">
                  Export all images and metadata as a ZIP, or import from a ZIP containing a <code>metadata.csv</code> and image files.
                </p>
                <div className="import-export-actions">
                  <button
                    data-testid="export-zip-btn"
                    onClick={handleExportZip}
                    className="btn-io btn-io-export"
                    disabled={exporting || images.length === 0}
                  >
                    {exporting ? 'Exporting…' : '↓ Export ZIP'}
                  </button>
                  <button
                    data-testid="import-zip-btn"
                    onClick={() => zipImportRef.current?.click()}
                    className="btn-io btn-io-import"
                    disabled={importing}
                  >
                    {importing ? 'Importing…' : '↑ Import ZIP'}
                  </button>
                </div>
                {importResult && (
                  <div className={`import-result import-result--${importResult.type}`} data-testid="import-result">
                    <span>{importResult.message}</span>
                    {importResult.errors && importResult.errors.length > 0 && (
                      <ul className="import-result-errors">
                        {importResult.errors.map((err, i) => <li key={i}>{err}</li>)}
                      </ul>
                    )}
                  </div>
                )}
              </div>
              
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
