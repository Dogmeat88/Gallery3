import React, { useRef, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import type { Swiper as SwiperType } from 'swiper';
import { ImageMetadata } from '../types/Image';
import { useSettingsStore } from '../stores/useSettingsStore';
import 'swiper/css';
import './Carousel.css';

interface CarouselProps {
  images: ImageMetadata[];
  onSlideChange?: (index: number) => void;
  paused?: boolean;
}

const Carousel: React.FC<CarouselProps> = ({ images, onSlideChange, paused = false }) => {
  const swiperRef = useRef<SwiperType | null>(null);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const carouselSpeed = useSettingsStore((state) => state.settings.carousel.speed);
  const resumeDelay = useSettingsStore((state) => state.settings.carousel.resumeDelay);
  const backgroundColor = useSettingsStore((state) => state.settings.carousel.backgroundColor);
  const textColor = useSettingsStore((state) => state.settings.carousel.textColor);
  const fontFamily = useSettingsStore((state) => state.settings.carousel.fontFamily);
  const fontSize = useSettingsStore((state) => state.settings.carousel.fontSize);

  useEffect(() => {
    const swiper = swiperRef.current;
    if (!swiper) return;
    if (paused) {
      if (resumeTimerRef.current) {
        clearTimeout(resumeTimerRef.current);
        resumeTimerRef.current = null;
      }
      swiper.autoplay?.stop();
    } else {
      swiper.autoplay?.start();
    }
  }, [paused]);

  // Clean up resume timer on unmount
  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  const handleSlideChange = (swiper: SwiperType) => {
    onSlideChange?.(swiper.realIndex);
  };

  const handleTouchEnd = () => {
    if (resumeDelay > 0 && !paused) {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = setTimeout(() => {
        swiperRef.current?.autoplay?.start();
      }, resumeDelay);
    }
  };
  
  return (
    <Swiper
      modules={[Autoplay]}
      autoplay={{
        delay: carouselSpeed,
        disableOnInteraction: resumeDelay > 0
      }}
      loop={images.length > 1}
      virtual={false}  // Virtual scrolling disabled due to rendering issues with images
      speed={600}  // Transition duration
      onSwiper={(swiper) => { swiperRef.current = swiper; }}
      onSlideChange={handleSlideChange}
      onTouchEnd={resumeDelay > 0 ? handleTouchEnd : undefined}
      className="full-screen-swiper"
    >
      {images.map((image, index) => (
        <SwiperSlide key={image.id} virtualIndex={index}>
          <div className="carousel-slide" style={{ backgroundColor }}>
            <div className="carousel-image-container">
              <img 
                src={image.uri} 
                alt={image.name}
                className="carousel-image"
              />
              {/* Sold badge overlay (CRSL-08) */}
              {image.sold && (
                <div className="sold-badge-overlay">
                  <div className="sold-badge">
                    <span className="sold-text">SOLD</span>
                  </div>
                </div>
              )}
            </div>
            <div className="image-overlay">
              <div className="overlay-content" style={{ color: textColor, fontFamily, fontSize: `${fontSize}px` }}>
                <h2 className="artwork-name">{image.name}</h2>
                <p className="artwork-price">{image.price}</p>
              </div>
            </div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

export default Carousel;
