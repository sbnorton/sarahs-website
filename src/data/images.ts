import manifest from './photos.json';

export interface GalleryImage {
  id: string;
  key: string; // path inside the R2 bucket
  alt: string;
  tags: string[];
  width: number;
  height: number;
  /** Hex color measured at upload; shown while the photo loads. */
  dominant_color?: string | null;
  /** Dominant colors with the share of the photo each covers (from the API). */
  palette?: unknown;
}

type Entry = Pick<GalleryImage, 'alt' | 'tags' | 'width' | 'height'>;

export const galleryImages: GalleryImage[] = Object.entries(manifest as Record<string, Entry>).map(
  ([file, entry]) => ({ id: file, key: `photos/${file}`, ...entry }),
);
