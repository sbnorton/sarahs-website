import {
  gradientPath,
  hexToOklab,
  hueChroma,
  labDistance,
  matchDistance,
  normalizePalette,
  type Lab,
} from './color';

/** Most colors a visitor can pick for matching or a gradient. */
export const MAX_COLORS = 4;

export type ColorMode = 'off' | 'spectrum' | 'match' | 'gradient';

export interface ColorSortable {
  palette?: unknown;
}

export interface ColorSortResult<T> {
  /** Photos in display order (also the lightbox order). */
  items: T[];
  /**
   * `columns`: fill the mosaic column by column, so color flows left to right (spectrum, gradient).
   * `rows`: best matches first, read like text (match).
   */
  flow: 'columns' | 'rows';
}

/** How close (in OKLab) a photo color must be to count as matching or lying on a gradient. */
const MATCH_RADIUS = 0.15;
const MIN_MATCH_SCORE = 0.18;
/** With several colors chosen, each one must reach at least this on its own. */
const MIN_COLOR_PRESENCE = 0.12;
const GRADIENT_MAX_DISTANCE = 0.07;
/** Colors covering less of the photo than this are ignored for gradients (a tiny red boat). */
const MIN_GRADIENT_SHARE = 0.15;
const NEUTRAL_CHROMA = 0.035;

interface Analyzed<T> {
  item: T;
  colors: { lab: Lab; share: number }[];
}

function analyze<T extends ColorSortable>(items: T[]): Analyzed<T>[] {
  return items
    .map((item) => ({
      item,
      colors: normalizePalette(item.palette).map((entry) => ({
        lab: hexToOklab(entry.color),
        share: entry.share,
      })),
    }))
    .filter((photo) => photo.colors.length > 0);
}

/** The photo's overall color: share-weighted average of its palette. */
function averageColor(colors: Analyzed<unknown>['colors']): Lab {
  const total = colors.reduce((sum, color) => sum + color.share, 0) || 1;
  return [0, 1, 2].map(
    (axis) => colors.reduce((sum, color) => sum + color.lab[axis] * color.share, 0) / total,
  ) as Lab;
}

/** All photos with colors, ordered around the color wheel; greys, black and white last, light to dark. */
function spectrum<T>(photos: Analyzed<T>[]): T[] {
  return photos
    .map((photo) => {
      const average = averageColor(photo.colors);
      const { hue, chroma } = hueChroma(average);
      // Start the wheel at magenta-red (~350°) so reds aren't split between both ends.
      const key = chroma < NEUTRAL_CHROMA ? 1000 + (1 - average[0]) : (hue - 350 + 360) % 360;
      return { item: photo.item, key };
    })
    .sort((a, b) => a.key - b.key)
    .map((entry) => entry.item);
}

/**
 * Photos containing all chosen colors rank first. Each chosen color scores by how close and how
 * large the nearest photo color is; the geometric mean rewards having every chosen color.
 */
function match<T>(photos: Analyzed<T>[], targets: Lab[]): T[] {
  return photos
    .map((photo) => {
      const perTarget = targets.map((target) =>
        Math.max(
          ...photo.colors.map((color) => {
            const similarity = Math.max(0, 1 - matchDistance(target, color.lab) / MATCH_RADIUS);
            return similarity * Math.sqrt(color.share);
          }),
        ),
      );
      const score = Math.pow(
        perTarget.reduce((product, value) => product * Math.max(value, 0.001), 1),
        1 / targets.length,
      );
      // Every chosen color must really be in the photo; strong colors can't carry a missing one.
      return { item: photo.item, score, weakest: Math.min(...perTarget) };
    })
    .filter((entry) => entry.score >= MIN_MATCH_SCORE && entry.weakest >= MIN_COLOR_PRESENCE)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);
}

/** Where a color sits along the gradient (0 = first stop, 1 = last) and how far off it is. */
export function projectOntoGradient(
  color: Lab,
  path: { lab: Lab; position: number }[],
): { position: number; distance: number } {
  let best = { position: 0, distance: Infinity };
  for (const point of path) {
    const distance = matchDistance(color, point.lab);
    if (distance < best.distance) best = { position: point.position, distance };
  }
  return best;
}

/** Photos whose main colors lie close to the gradient, ordered along it. */
function gradient<T>(photos: Analyzed<T>[], stops: Lab[]): T[] {
  const path = gradientPath(stops);
  return photos
    .map((photo) => {
      const candidates = photo.colors
        .filter((color) => color.share >= MIN_GRADIENT_SHARE)
        .map((color) => ({ ...projectOntoGradient(color.lab, path), share: color.share }));
      // Prefer large photo colors: a big close color beats a small slightly closer one.
      const best = candidates.sort(
        (a, b) => a.distance / (0.5 + Math.sqrt(a.share)) - b.distance / (0.5 + Math.sqrt(b.share)),
      )[0];
      return best && best.distance <= GRADIENT_MAX_DISTANCE
        ? { item: photo.item, position: best.position }
        : null;
    })
    .filter((entry): entry is { item: T; position: number } => entry !== null)
    .sort((a, b) => a.position - b.position)
    .map((entry) => entry.item);
}

export function sortByColor<T extends ColorSortable>(
  items: T[],
  mode: ColorMode,
  colors: string[],
): ColorSortResult<T> {
  const photos = analyze(items);
  const targets = colors.map(hexToOklab);
  switch (mode) {
    case 'spectrum':
      return { items: spectrum(photos), flow: 'columns' };
    case 'match':
      return {
        items: targets.length > 0 ? match(photos, targets) : spectrum(photos),
        flow: targets.length > 0 ? 'rows' : 'columns',
      };
    case 'gradient':
      return {
        items: targets.length >= 2 ? gradient(photos, targets) : spectrum(photos),
        flow: 'columns',
      };
    default:
      return { items, flow: 'rows' };
  }
}

/** Splits an ordered list into columns, filled top to bottom, left to right. */
export function fillColumns<T>(items: T[], columnCount: number): T[][] {
  const rows = Math.max(1, Math.ceil(items.length / Math.max(1, columnCount)));
  const columns: T[][] = [];
  for (let index = 0; index < items.length; index += rows)
    columns.push(items.slice(index, index + rows));
  return columns;
}

/**
 * Swatches built from the colors that actually appear in the photos, so every swatch finds
 * something. Large colors from many photos are merged into distinct swatches, ordered around
 * the color wheel with greys last.
 */
export function collectionPalette(items: ColorSortable[], maxSwatches = 12): string[] {
  const MERGE_DISTANCE = 0.09;
  const clusters: { lab: Lab; weight: number; hex: string }[] = [];
  for (const item of items) {
    for (const entry of normalizePalette(item.palette)) {
      if (entry.share < 0.1) continue;
      const lab = hexToOklab(entry.color);
      const near = clusters.find((cluster) => labDistance(cluster.lab, lab) < MERGE_DISTANCE);
      if (near) near.weight += entry.share;
      else clusters.push({ lab, weight: entry.share, hex: entry.color });
    }
  }
  return clusters
    .sort((a, b) => b.weight - a.weight)
    .slice(0, maxSwatches)
    .map((cluster) => {
      const { hue, chroma } = hueChroma(cluster.lab);
      return {
        hex: cluster.hex,
        key: chroma < NEUTRAL_CHROMA ? 1000 + (1 - cluster.lab[0]) : (hue - 350 + 360) % 360,
      };
    })
    .sort((a, b) => a.key - b.key)
    .map((swatch) => swatch.hex);
}
