export interface CarouselSettings {
  speed: number;              // Auto-advance delay in ms (default 5000)
  backgroundColor: string;    // Slide background colour (default #ffffff)
  textColor: string;          // Overlay text colour (default #ffffff)
  fontFamily: string;         // Overlay text font (default sans-serif)
}

export interface AppSettings {
  carousel: CarouselSettings;
}
