export interface ImageMetadata {
  id: string;           // Unique identifier (timestamp + random)
  name: string;         // Display name for artwork
  price: string;        // Display price (string for formatting like "$1,200")
  sold: boolean;        // Availability status
  description?: string;  // Optional multiline description (shown in info popover only)
  order: number;        // Display sequence (0-indexed)
  fileName: string;     // Filename in Filesystem (e.g., "1234567890_abc123.jpg")
  uri: string;          // Capacitor file URI (file:// or capacitor://)
  createdAt: number;    // Timestamp when added
  metadata: Record<string, string>;  // Dynamic key-value pairs (unique keys per image)
}

export interface ImageFormData {
  name: string;
  price: string;
  sold: boolean;
  description?: string;
  order: number;
  metadata: Record<string, string>;
}
