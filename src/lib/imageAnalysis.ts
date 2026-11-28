export interface ImageAnalysis {
  width: number;
  height: number;
  /** Up to 5 hex colors, most dominant first. */
  palette: string[];
  /** Small JPEG sent along with the upload, so the Worker's AI tagging never handles the full file. */
  preview: Blob | null;
}

const SAMPLE_SIZE = 64;
const PREVIEW_SIZE = 384;
const MIN_COLOR_DISTANCE = 48;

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

/**
 * Groups pixels into coarse color buckets (4 bits per channel), then picks the most common
 * buckets that are clearly different from each other.
 */
function dominantColors(bitmap: ImageBitmap): string[] {
  const canvas = drawScaled(bitmap, SAMPLE_SIZE);
  const context = canvas.getContext('2d');
  if (!context) return [];
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);

  const buckets = new Map<number, { count: number; r: number; g: number; b: number }>();
  for (let index = 0; index < data.length; index += 4) {
    if (data[index + 3] < 128) continue;
    const [r, g, b] = [data[index], data[index + 1], data[index + 2]];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const bucket = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
    bucket.count += 1;
    bucket.r += r;
    bucket.g += g;
    bucket.b += b;
    buckets.set(key, bucket);
  }

  const candidates = [...buckets.values()]
    .sort((a, b) => b.count - a.count)
    .map(({ count, r, g, b }) => [r / count, g / count, b / count].map(Math.round));

  const chosen: number[][] = [];
  for (const color of candidates) {
    if (chosen.every((other) => distance(color, other) >= MIN_COLOR_DISTANCE)) chosen.push(color);
    if (chosen.length === 5) break;
  }
  return chosen.map(toHex);
}

function distance(a: number[], b: number[]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function toHex(color: number[]): string {
  return `#${color.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}
