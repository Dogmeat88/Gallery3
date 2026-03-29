export interface CarouselSettings {
  speed: number;              // Auto-advance delay in ms (default 5000)
  backgroundColor: string;    // Slide background colour (default #ffffff)
  textColor: string;          // Overlay text colour (default #ffffff)
  fontFamily: string;         // Overlay text font (default sans-serif)
  fontSize: number;           // Overlay text size in px (default 20)
  defaultDescription: string; // Fallback description shown in popover when image has no own description
  filterableMetadataKeys: string[]; // Metadata keys whose values can be used as filters
  rotate: boolean;              // Whether the carousel auto-advances (default true)
  resumeDelay: number;          // ms to wait after user interaction before autoplay resumes (default 0 = immediate)
  allowDescriptionEdit: boolean; // Whether the description in the info popover is editable (default false)
}

export interface AppSettings {
  carousel: CarouselSettings;
}
