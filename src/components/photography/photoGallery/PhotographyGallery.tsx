import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GalleryImage } from '../../../data/images';
import styles from './PhotographyGallery.module.css';
import { FilterButton } from '../../ui/filterButton/FilterButton';
import Lightbox from '../lightbox/Lightbox';
import ColorControls from '../colorControls/ColorControls';

import { apiUrl } from '../../../lib/api';
import { MAX_COLORS, fillColumns, sortByColor, type ColorMode } from '../../../lib/colorSort';
import { imageUrl, imageSrcSet, THUMB_WIDTHS } from '../../../lib/images';

// Masonry layout built from real column containers. CSS `columns` was used before, but Safari
// sometimes never loads `loading="lazy"` images inside multi-column layouts and shows the alt text.
const MIN_COLUMN_WIDTH = 288;
const COLUMN_GAP = 12;
const MAX_COLUMNS = 3;

// Color views use a mosaic of small squares, like a color chart.
const MOSAIC_TILE = 150;
const MOSAIC_GAP = 6;

const COLOR_MODES: ColorMode[] = ['off', 'spectrum', 'match', 'gradient'];

/** Reads the color view from the URL, e.g. ?color=gradient&colors=3f8f4a,2f6fb0 */
function readColorState(): { mode: ColorMode; colors: string[] } {
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('color') as ColorMode | null;
  const colors = (params.get('colors') ?? '')
    .split(',')
    .filter((value) => /^[0-9a-f]{6}$/i.test(value))
    .map((value) => `#${value.toLowerCase()}`)
    .slice(0, MAX_COLORS);
  return { mode: mode && COLOR_MODES.includes(mode) ? mode : 'off', colors };
}

function writeColorState(mode: ColorMode, colors: string[]) {
  const url = new URL(window.location.href);
  if (mode === 'off') url.searchParams.delete('color');
  else url.searchParams.set('color', mode);
  if (mode === 'match' || mode === 'gradient') {
    if (colors.length)
      url.searchParams.set('colors', colors.map((color) => color.slice(1)).join(','));
    else url.searchParams.delete('colors');
  } else {
    url.searchParams.delete('colors');
  }
  window.history.replaceState(window.history.state, '', url);
}

function useColumnCount(
  minWidth: number,
  gap: number,
  max: number,
): [React.RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(max);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => {
      const fits = Math.floor((element.clientWidth + gap) / (minWidth + gap));
      setCount(Math.min(max, Math.max(1, fits)));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [minWidth, gap, max]);

  return [ref, count];
}

/** Places each photo in the currently shortest column, keeping its index for the lightbox. */
function toColumns<T extends { width: number; height: number }>(items: T[], count: number) {
  const columns = Array.from({ length: count }, () => ({
    height: 0,
    items: [] as { item: T; index: number }[],
  }));
  items.forEach((item, index) => {
    const shortest = columns.reduce((best, column) =>
      column.height < best.height ? column : best,
    );
    shortest.items.push({ item, index });
    shortest.height += (item.height || 2) / (item.width || 3);
  });
  return columns.map((column) => column.items);
}

interface Props {
  images: GalleryImage[];
}

export default function PhotographyGallery({ images }: Props) {
  const [galleryImages, setGalleryImages] = useState(images);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTag, setActiveTag] = useState('All');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [colorMode, setColorMode] = useState<ColorMode>('off');
  const [colors, setColors] = useState<string[]>([]);

  // Restore a shared color view (e.g. a link to a green -> blue gradient).
  useEffect(() => {
    const state = readColorState();
    setColorMode(state.mode);
    setColors(state.colors);
  }, []);

  const changeColorMode = (mode: ColorMode) => {
    setColorMode(mode);
    setSelectedIndex(null);
    writeColorState(mode, colors);
  };

  const changeColors = (next: string[]) => {
    setColors(next);
    setSelectedIndex(null);
    writeColorState(colorMode, next);
  };

  // Fetch the gallery once; tag filtering happens locally, so filter clicks cost no requests.
  useEffect(() => {
    let isCurrent = true;

    fetch(apiUrl('/photos'))
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Photo API returned ${response.status}`);
        }

        return (await response.json()) as GalleryImage[];
      })
      .then((apiImages) => {
        if (isCurrent && Array.isArray(apiImages)) {
          setGalleryImages(apiImages);
        }
      })
      .catch(() => {
        if (isCurrent) {
          setGalleryImages(images);
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoading(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [images]);

  const taggedImages = useMemo(
    () =>
      activeTag === 'All'
        ? galleryImages
        : galleryImages.filter((image) =>
            image.tags.some((tag) => tag.toLocaleLowerCase() === activeTag.toLocaleLowerCase()),
          ),
    [galleryImages, activeTag],
  );

  // Tag filter first, then color: "Landscape" + a green -> blue gradient works.
  const colorResult = useMemo(
    () => sortByColor(taggedImages, colorMode, colors),
    [taggedImages, colorMode, colors],
  );
  const isColorView = colorMode !== 'off';
  const visibleImages = colorResult.items;

  const close = useCallback(() => setSelectedIndex(null), []);
  const changeTag = (tag: string) => {
    setActiveTag(tag);
    setSelectedIndex(null);
  };
  const [galleryRef, columnCount] = useColumnCount(MIN_COLUMN_WIDTH, COLUMN_GAP, MAX_COLUMNS);
  const [mosaicRef, mosaicColumnCount] = useColumnCount(MOSAIC_TILE, MOSAIC_GAP, 12);
  const columns = useMemo(
    () => toColumns(visibleImages, columnCount),
    [visibleImages, columnCount],
  );
  // Fill the mosaic column by column, so color flows from left to right.
  const mosaicColumns = useMemo(
    () =>
      fillColumns(
        visibleImages.map((item, index) => ({ item, index })),
        mosaicColumnCount,
      ),
    [visibleImages, mosaicColumnCount],
  );
  const missingColors = taggedImages.filter(
    (image) => !Array.isArray(image.palette) || image.palette.length === 0,
  ).length;

  return (
    <>
      {isLoading && <p role="status">Loading photos…</p>}
      <FilterButton activeFilter={activeTag} setActiveFilter={changeTag} />
      <ColorControls
        mode={colorMode}
        colors={colors}
        onModeChange={changeColorMode}
        onColorsChange={changeColors}
      />

      {isColorView && missingColors > 0 && !isLoading && (
        <p className={styles.note}>
          {missingColors} {missingColors === 1 ? 'photo has' : 'photos have'} no color data yet and
          {missingColors === 1 ? ' is' : ' are'} left out.
        </p>
      )}
      {isColorView && visibleImages.length === 0 && !isLoading && (
        <p className={styles.note}>
          No photos are close to these colors yet. Try another color or fewer colors.
        </p>
      )}

      {isColorView ? (
        <div
          ref={mosaicRef}
          className={colorResult.flow === 'columns' ? styles.mosaicColumns : styles.mosaicRows}
          style={
            { '--tile': `${MOSAIC_TILE}px`, '--gap': `${MOSAIC_GAP}px` } as React.CSSProperties
          }
        >
          {colorResult.flow === 'columns'
            ? mosaicColumns.map((column, columnIndex) => (
                <div key={columnIndex} className={styles.mosaicColumn}>
                  {column.map(({ item: image, index }) => (
                    <MosaicTile
                      key={image.id}
                      image={image}
                      onOpen={() => setSelectedIndex(index)}
                    />
                  ))}
                </div>
              ))
            : visibleImages.map((image, index) => (
                <MosaicTile key={image.id} image={image} onOpen={() => setSelectedIndex(index)} />
              ))}
        </div>
      ) : (
        <div className={styles.gallery} ref={galleryRef}>
          {columns.map((column, columnIndex) => (
            <div key={columnIndex} className={styles.column}>
              {column.map(({ item: image, index }) => (
                <button
                  key={image.id}
                  type="button"
                  className={styles.imageButton}
                  onClick={() => setSelectedIndex(index)}
                  aria-label={`View ${image.alt}`}
                >
                  <img
                    src={imageUrl(image.key, 800)}
                    srcSet={imageSrcSet(image.key, THUMB_WIDTHS)}
                    sizes="(max-width: 600px) 100vw, (max-width: 1100px) 50vw, 33vw"
                    width={image.width}
                    height={image.height}
                    style={{
                      aspectRatio: `${image.width || 3} / ${image.height || 2}`,
                      backgroundColor: image.dominant_color ?? undefined,
                    }}
                    loading="lazy"
                    decoding="async"
                    alt={image.alt}
                  />
                </button>
              ))}
            </div>
          ))}
        </div>
      )}

      {selectedIndex !== null && (
        <Lightbox
          key={visibleImages[selectedIndex].id}
          images={visibleImages}
          index={selectedIndex}
          onClose={close}
          onNavigate={setSelectedIndex}
        />
      )}
    </>
  );
}

function MosaicTile({ image, onOpen }: { image: GalleryImage; onOpen: () => void }) {
  return (
    <button type="button" className={styles.tile} onClick={onOpen} aria-label={`View ${image.alt}`}>
      <img
        src={imageUrl(image.key, 400)}
        width={400}
        height={400}
        style={{ backgroundColor: image.dominant_color ?? undefined }}
        loading="lazy"
        decoding="async"
        alt={image.alt}
      />
    </button>
  );
}
