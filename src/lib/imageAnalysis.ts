import { extractPalette, type PaletteColor } from './color';

export interface ImageAnalysis {
  width: number;
  height: number;
  /** Up to 5 colors with the share of the photo each covers, most dominant first. */
  palette: PaletteColor[];
  /** Small JPEG sent along with the upload, so the Worker's AI tagging never handles the full file. */
  preview: Blob | null;
}

const SAMPLE_SIZE = 64;
const PREVIEW_SIZE = 384;

/** Runs once per photo in the admin page, before upload. */
export async function analyzeImage(file: File): Promise<ImageAnalysis | null> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return null;
  }

  try {
    const { width, height } = bitmap;
    return {
      width,
      height,
      palette: dominantColors(bitmap),
      preview: await scaledJpeg(bitmap, PREVIEW_SIZE),
    };
  } finally {
    bitmap.close();
  }
}

function drawScaled(bitmap: ImageBitmap, maxSide: number): HTMLCanvasElement {
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function scaledJpeg(bitmap: ImageBitmap, maxSide: number): Promise<Blob | null> {
  return new Promise((resolve) => drawScaled(bitmap, maxSide).toBlob(resolve, 'image/jpeg', 0.8));
}

function dominantColors(bitmap: ImageBitmap): PaletteColor[] {
  const canvas = drawScaled(bitmap, SAMPLE_SIZE);
  const context = canvas.getContext('2d');
  if (!context) return [];
  return extractPalette(context.getImageData(0, 0, canvas.width, canvas.height).data);
}
