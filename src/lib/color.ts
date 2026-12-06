/**
 * Color helpers shared by the admin uploader, the gallery's color sorting and the backfill script.
 * Self-contained on purpose (no imports), so `node` can run the backfill script against it directly.
 *
 * Distances and gradients use OKLab, a color space where equal distances look equally different
 * to the eye, so "close to green" means what a visitor expects.
 */

export interface PaletteColor {
  /** Hex color, e.g. "#2e8b57". */
  color: string;
  /** Share of the photo covered by this color (0-1). */
  share: number;
}

export type Lab = [number, number, number];

export function hexToRgb(hex: string): [number, number, number] {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function rgbToHex([r, g, b]: number[]): string {
  return `#${[r, g, b].map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`;
}

function toLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function hexToOklab(hex: string): Lab {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export function labDistance(a: Lab, b: Lab): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

/**
 * Distance from a color the visitor picked (`target`) to a photo color: hue differences count
 * fully, lightness only half, so a muted olive landscape still matches "green". A photo color much
 * greyer than a colorful pick (or much more colorful than a grey pick) counts as different.
 */
export function matchDistance(target: Lab, photo: Lab): number {
  const [targetChroma, photoChroma] = [
    Math.hypot(target[1], target[2]),
    Math.hypot(photo[1], photo[2]),
  ];
  const hueDifference = Math.atan2(target[2], target[1]) - Math.atan2(photo[2], photo[1]);
  // Hue difference scaled by colorfulness (as in CIE ΔH): greys have no meaningful hue.
  const hueTerm = 2 * Math.sqrt(targetChroma * photoChroma) * Math.sin(hueDifference / 2);
  const tooGrey = Math.max(0, 0.5 * targetChroma - photoChroma) * 2;
  const tooColorful = Math.max(0, photoChroma - targetChroma - 0.05) * 0.7;
  return Math.hypot((target[0] - photo[0]) * 0.5, hueTerm, tooGrey, tooColorful);
}

/** Hue angle (0-360) and chroma ("colorfulness") of an OKLab color. */
export function hueChroma([, a, b]: Lab): { hue: number; chroma: number } {
  return { hue: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360, chroma: Math.hypot(a, b) };
}

function oklabToLinearRgb([L, a, b]: Lab): [number, number, number] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export function oklabToHex(lab: Lab): string {
  const toSrgb = (channel: number) => {
    const c = Math.min(1, Math.max(0, channel));
    return 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
  };
  return rgbToHex(oklabToLinearRgb(lab).map(toSrgb));
}

/**
 * Points along a gradient through the given stops, interpolated around the color wheel (OKLCh)
 * rather than in a straight line, so green -> blue passes through teal instead of grey.
 */
export function gradientPath(
  stops: Lab[],
  samplesPerSegment = 24,
): { lab: Lab; position: number }[] {
  const points: { lab: Lab; position: number }[] = [];
  const segments = stops.length - 1;
  for (let index = 0; index < segments; index++) {
    const [from, to] = [stops[index], stops[index + 1]];
    const [c1, c2] = [Math.hypot(from[1], from[2]), Math.hypot(to[1], to[2])];
    let [h1, h2] = [Math.atan2(from[2], from[1]), Math.atan2(to[2], to[1])];
    // Take the shorter way around the wheel; a grey stop (no hue) borrows the other stop's hue.
    if (c1 < 0.02) h1 = h2;
    if (c2 < 0.02) h2 = h1;
    if (h2 - h1 > Math.PI) h2 -= 2 * Math.PI;
    if (h1 - h2 > Math.PI) h2 += 2 * Math.PI;
    for (let step = 0; step <= samplesPerSegment; step++) {
      if (index > 0 && step === 0) continue;
      const t = step / samplesPerSegment;
      const [lightness, chroma, hue] = [
        from[0] + (to[0] - from[0]) * t,
        c1 + (c2 - c1) * t,
        h1 + (h2 - h1) * t,
      ];
      points.push({
        lab: [lightness, chroma * Math.cos(hue), chroma * Math.sin(hue)],
        position: (index + t) / segments,
      });
    }
  }
  return points;
}

/**
 * Finds the dominant colors in raw RGBA pixels: pixels are grouped into coarse buckets
 * (4 bits per channel), then the most common buckets that look clearly different are kept.
 * Each color's share includes the pixels of similar buckets that were merged into it.
 */
export function extractPalette(rgba: ArrayLike<number>, maxColors = 5): PaletteColor[] {
  const buckets = new Map<number, { count: number; r: number; g: number; b: number }>();
  let total = 0;
  for (let index = 0; index < rgba.length; index += 4) {
    if (rgba[index + 3] < 128) continue;
    const [r, g, b] = [rgba[index], rgba[index + 1], rgba[index + 2]];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const bucket = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
    bucket.count += 1;
    bucket.r += r;
    bucket.g += g;
    bucket.b += b;
    buckets.set(key, bucket);
    total += 1;
  }
  if (total === 0) return [];

  const candidates = [...buckets.values()]
    .sort((a, b) => b.count - a.count)
    .map((bucket) => {
      const hex = rgbToHex([
        bucket.r / bucket.count,
        bucket.g / bucket.count,
        bucket.b / bucket.count,
      ]);
      return { hex, lab: hexToOklab(hex), count: bucket.count };
    });

  // Pick distinct colors, then give every bucket's pixels to its nearest picked color.
  const MIN_DISTANCE = 0.1;
  const picked: { hex: string; lab: Lab; count: number }[] = [];
  for (const candidate of candidates) {
    if (picked.every((other) => labDistance(candidate.lab, other.lab) >= MIN_DISTANCE)) {
      picked.push({ ...candidate, count: 0 });
    }
    if (picked.length === maxColors) break;
  }
  for (const candidate of candidates) {
    let nearest = picked[0];
    for (const color of picked) {
      if (labDistance(candidate.lab, color.lab) < labDistance(candidate.lab, nearest.lab))
        nearest = color;
    }
    nearest.count += candidate.count;
  }

  return picked
    .map((color) => ({ color: color.hex, share: Math.round((color.count / total) * 1000) / 1000 }))
    .sort((a, b) => b.share - a.share);
}

/** Accepts both stored formats: ["#hex", ...] (older uploads) and [{ color, share }, ...]. */
export function normalizePalette(value: unknown): PaletteColor[] {
  if (!Array.isArray(value)) return [];
  const colors = value
    .map((entry): PaletteColor | null => {
      if (typeof entry === 'string') return { color: entry, share: 0 };
      if (entry && typeof entry === 'object' && typeof (entry as PaletteColor).color === 'string') {
        const share = Number((entry as PaletteColor).share);
        return { color: (entry as PaletteColor).color, share: Number.isFinite(share) ? share : 0 };
      }
      return null;
    })
    .filter(
      (entry): entry is PaletteColor => entry !== null && /^#[0-9a-f]{6}$/i.test(entry.color),
    );
  // Old string-only palettes have no shares: spread them evenly, most dominant first.
  if (colors.length > 0 && colors.every((entry) => entry.share === 0)) {
    return colors.map((entry) => ({ ...entry, share: 1 / colors.length }));
  }
  return colors;
}

// Names for the English color names below, keyed in lower case, with the words for "dark" and
// "pale" that go in front of them.
const COLOR_NAMES = {
  nb: {
    dark: 'mørk ',
    pale: 'blek ',
    names: {
      white: 'hvit',
      'light grey': 'lys grå',
      grey: 'grå',
      charcoal: 'koksgrå',
      black: 'svart',
      red: 'rød',
      'burnt orange': 'brent oransje',
      orange: 'oransje',
      brown: 'brun',
      sand: 'sand',
      olive: 'oliven',
      yellow: 'gul',
      green: 'grønn',
      teal: 'blågrønn',
      'sky blue': 'himmelblå',
      navy: 'marineblå',
      blue: 'blå',
      purple: 'lilla',
      pink: 'rosa',
    },
  },
  ja: {
    dark: '濃い',
    pale: '淡い',
    names: {
      white: '白',
      'light grey': '薄い灰色',
      grey: '灰色',
      charcoal: 'チャコールグレー',
      black: '黒',
      red: '赤',
      'burnt orange': '焦げたオレンジ',
      orange: 'オレンジ',
      brown: '茶色',
      sand: '砂色',
      olive: 'オリーブ',
      yellow: '黄色',
      green: '緑',
      teal: '青緑',
      'sky blue': '空色',
      navy: '紺色',
      blue: '青',
      purple: '紫',
      pink: 'ピンク',
    },
  },
} satisfies Record<string, { dark: string; pale: string; names: Record<string, string> }>;

/** A plain name for a color, used to label swatches for screen readers and tooltips. */
export function describeColor(
  hex: string,
  language: 'en' | keyof typeof COLOR_NAMES = 'en',
): string {
  const name = englishColorName(hex);
  if (language === 'en') return name;
  const { dark, pale, names } = COLOR_NAMES[language];
  const [, shade = '', base] = /^(Dark |Pale )?(.*)$/.exec(name) ?? [];
  const prefix = shade === 'Dark ' ? dark : shade === 'Pale ' ? pale : '';
  const translated = prefix + ((names as Record<string, string>)[base.toLowerCase()] ?? base);
  return translated.charAt(0).toUpperCase() + translated.slice(1);
}

function englishColorName(hex: string): string {
  const lab = hexToOklab(hex);
  const { hue, chroma } = hueChroma(lab);
  const lightness = lab[0];
  if (chroma < 0.035) {
    if (lightness > 0.9) return 'White';
    if (lightness > 0.72) return 'Light grey';
    if (lightness > 0.45) return 'Grey';
    if (lightness > 0.25) return 'Charcoal';
    return 'Black';
  }
  const shade = lightness < 0.42 ? 'Dark ' : lightness > 0.8 ? 'Pale ' : '';
  // OKLCh hue angles: red ~25°, orange ~55°, yellow ~100°, green ~140°, cyan ~195°, blue ~255°, purple ~305°.
  if (hue < 40 || hue >= 345) return `${shade}Red`;
  if (hue < 70) {
    if (chroma >= 0.11) return lightness < 0.6 ? 'Burnt orange' : 'Orange';
    return lightness < 0.55 ? 'Brown' : 'Sand';
  }
  if (hue < 110) return lightness < 0.62 ? 'Olive' : chroma < 0.08 ? 'Sand' : 'Yellow';
  if (hue < 165) return lightness < 0.5 && chroma < 0.12 ? 'Dark olive' : `${shade}Green`;
  if (hue < 215) return `${shade}Teal`;
  if (hue < 270) return lightness > 0.68 ? 'Sky blue' : lightness < 0.42 ? 'Navy' : 'Blue';
  if (hue < 320) return `${shade}Purple`;
  return `${shade}Pink`;
}
