import { create } from 'zustand';
import { ImageMetadata } from '../types/Image';

interface ImageState {
  images: ImageMetadata[];
  currentIndex: number;
  isLoading: boolean;
  
  // Actions
  setImages: (images: ImageMetadata[]) => void;
  addImage: (image: ImageMetadata) => void;
  updateImage: (id: string, updates: Partial<ImageMetadata>) => void;
  removeImage: (id: string) => void;
  reorderImages: (fromIndex: number, toIndex: number) => void;
  setCurrentIndex: (index: number) => void;
  setLoading: (loading: boolean) => void;
}

export const useImageStore = create<ImageState>((set) => ({
  images: [],
  currentIndex: 0,
  isLoading: false,
  
  setImages: (images) => set({ images }),
  
  addImage: (image) => set((state) => ({ 
    images: [...state.images, image].sort((a, b) => a.order - b.order)
  })),
  
  updateImage: (id, updates) => set((state) => ({
    images: state.images.map(img => 
      img.id === id ? { ...img, ...updates } : img
    )
  })),
  
  removeImage: (id) => set((state) => ({
    images: state.images.filter(img => img.id !== id)
  })),
  
  reorderImages: (fromIndex, toIndex) => set((state) => {
    const newImages = [...state.images];
    const [removed] = newImages.splice(fromIndex, 1);
    newImages.splice(toIndex, 0, removed);
    
    // Update order field to match new positions
    return {
      images: newImages.map((img, idx) => ({ ...img, order: idx }))
    };
  }),
  
  setCurrentIndex: (currentIndex) => set({ currentIndex }),
  setLoading: (isLoading) => set({ isLoading }),
}));
