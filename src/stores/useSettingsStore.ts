import { create } from 'zustand';
import { AppSettings } from '../types/Settings';
import { DEFAULT_SETTINGS } from '../utils/constants';

interface SettingsState {
  settings: AppSettings;
  
  // Actions
  setSettings: (settings: AppSettings) => void;
  updateCarouselSpeed: (speed: number) => void;
  updateBackgroundColor: (color: string) => void;
  updateTextColor: (color: string) => void;
  updateFontFamily: (fontFamily: string) => void;
  updateFontSize: (fontSize: number) => void;
  updateDefaultDescription: (defaultDescription: string) => void;
  updateFilterableMetadataKeys: (filterableMetadataKeys: string[]) => void;
  updateRotate: (rotate: boolean) => void;
  updateResumeDelay: (resumeDelay: number) => void;
  updateAllowDescriptionEdit: (allowDescriptionEdit: boolean) => void;
  resetToDefaults: () => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: DEFAULT_SETTINGS,
  
  setSettings: (settings) => set({ settings }),
  
  updateCarouselSpeed: (speed) => set((state) => ({
    settings: {
      ...state.settings,
      carousel: { ...state.settings.carousel, speed }
    }
  })),

  updateBackgroundColor: (backgroundColor) => set((state) => ({
    settings: {
      ...state.settings,
      carousel: { ...state.settings.carousel, backgroundColor }
    }
  })),

  updateTextColor: (textColor) => set((state) => ({
    settings: {
      ...state.settings,
      carousel: { ...state.settings.carousel, textColor }
    }
  })),

  updateFontFamily: (fontFamily) => set((state) => ({
    settings: {
      ...state.settings,
      carousel: { ...state.settings.carousel, fontFamily }
    }
  })),

  updateFontSize: (fontSize) => set((state) => ({
    settings: {
      ...state.settings,
      carousel: { ...state.settings.carousel, fontSize }
    }
  })),

  updateDefaultDescription: (defaultDescription) => set((state) => ({
    settings: {
      ...state.settings,
      carousel: { ...state.settings.carousel, defaultDescription }
    }
  })),

  updateFilterableMetadataKeys: (filterableMetadataKeys) => set((state) => ({
    settings: {
      ...state.settings,
      carousel: { ...state.settings.carousel, filterableMetadataKeys }
    }
  })),

  updateRotate: (rotate) => set((state) => ({
    settings: {
      ...state.settings,
      carousel: { ...state.settings.carousel, rotate }
    }
  })),

  updateResumeDelay: (resumeDelay) => set((state) => ({
    settings: {
      ...state.settings,
      carousel: { ...state.settings.carousel, resumeDelay }
    }
  })),

  updateAllowDescriptionEdit: (allowDescriptionEdit) => set((state) => ({
    settings: {
      ...state.settings,
      carousel: { ...state.settings.carousel, allowDescriptionEdit }
    }
  })),

  resetToDefaults: () => set({ settings: DEFAULT_SETTINGS }),
}));
