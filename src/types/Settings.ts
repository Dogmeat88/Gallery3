export interface CarouselSettings {
  speed: number;              // Auto-advance delay in ms (default 5000)
  backgroundColor: string;    // Slide background colour (default #ffffff)
}

export interface AppSettings {
  carousel: CarouselSettings;
}
