import { ImageMetadata } from '../types/Image';
import artwork1 from '../assets/sample-images/artwork-1.jpg';
import artwork2 from '../assets/sample-images/artwork-2.jpg';
import artwork3 from '../assets/sample-images/artwork-3.jpg';

export const SAMPLE_IMAGES: ImageMetadata[] = [
  {
    id: 'sample-1',
    name: 'Abstract Landscape',
    price: '$1,200',
    sold: false,
    description: '',
    order: 0,
    fileName: 'artwork-1.jpg',
    uri: artwork1,
    createdAt: Date.now(),
    metadata: {}
  },
  {
    id: 'sample-2',
    name: 'Urban Geometry',
    price: '$850',
    sold: false,
    description: '',
    order: 1,
    fileName: 'artwork-2.jpg',
    uri: artwork2,
    createdAt: Date.now(),
    metadata: {}
  },
  {
    id: 'sample-3',
    name: 'Color Study #3',
    price: '$2,400',
    sold: false,
    description: '',
    order: 2,
    fileName: 'artwork-3.jpg',
    uri: artwork3,
    createdAt: Date.now(),
    metadata: {}
  }
];
