import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GalleryImage } from '../../../data/images';
import { photoTags } from '../../../data/photoTags';
import styles from './PhotographyGallery.module.css';
import Lightbox from '../lightbox/Lightbox';
import ColorControls, { type ColorArrangement } from '../colorControls/ColorControls';

import { apiUrl } from '../../../lib/api';
import { MAX_COLORS, collectionPalette, fillColumns, sortByColor } from '../../../lib/colorSort';
import { imageUrl, imageSrcSet, THUMB_WIDTHS } from '../../../lib/images';

// Masonry layout built from real column containers. CSS `columns` was used before, but Safari
// sometimes never loads `loading="lazy"` images inside multi-column layouts and shows the alt text.
const MIN_COLUMN_WIDTH = 288;
const COLUMN_GAP = 12;
const MAX_COLUMNS = 3;

// Color views use a mosaic of small squares, like a color chart.
const MOSAIC_TILE = 150;
const MOSAIC_GAP = 6;

const CATEGORIES = ['All', ...photoTags] as const;
const ARRANGEMENTS: ColorArrangement[] = ['spectrum', 'match', 'gradient'];
// Green to blue: a gradient that finds plenty of photos in this collection.
const DEFAULT_GRADIENT: [string, string] = ['#3f8f4a', '#2f6fb0'];

type GalleryView = 'subjects' | 'color';

interface ViewState {
  view: GalleryView;
  arrangement: ColorArrangement;
  matchColors: string[];
  gradient: [string, string];
}

const parseColors = (value: string | null) =>
  (value ?? '')
    .split(',')
    .filter((color) => /^[0-9a-f]{6}$/i.test(color))
    .map((color) => `#${color.toLowerCase()}`)
    .slice(0, MAX_COLORS);

/** Reads a shared view from the URL, e.g. ?color=gradient&colors=3f8f4a,2f6fb0 */
function readViewState(): ViewState {
  const params = new URLSearchParams(window.location.search);
  const arrangement = params.get('color') as ColorArrangement | null;
  const colors = parseColors(params.get('colors'));
  const isColorView = arrangement !== null && ARRANGEMENTS.includes(arrangement);
  return {
    view: isColorView ? 'color' : 'subjects',
    arrangement: isColorView ? arrangement : 'spectrum',
    matchColors: arrangement === 'match' ? colors : [],
    gradient:
      arrangement === 'gradient' && colors.length >= 2 ? [colors[0], colors[1]] : DEFAULT_GRADIENT,
  };
}

function writeViewState(state: ViewState) {
  const url = new URL(window.location.href);
  url.searchParams.delete('color');
  url.searchParams.delete('colors');
  if (state.view === 'color') {
    url.searchParams.set('color', state.arrangement);
    const colors =
      state.arrangement === 'match'
        ? state.matchColors
        : state.arrangement === 'gradient'
          ? state.gradient
          : [];
    if (colors.length) {
      url.searchParams.set('colors', colors.map((color) => color.slice(1)).join(','));
    }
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
  const [activeTag, setActiveTag] = useState<string>('All');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [viewState, setViewState] = useState<ViewState>({
    view: 'subjects',
    arrangement: 'spectrum',
    matchColors: [],
    gradient: DEFAULT_GRADIENT,
  });
  const { view, arrangement, matchColors, gradient } = viewState;

  // Restore a shared view (e.g. a link to a green -> blue gradient).
  useEffect(() => setViewState(readViewState()), []);

  const updateView = (change: Partial<ViewState>) => {
    const next = { ...viewState, ...change };
    setViewState(next);
    setSelectedIndex(null);
    writeViewState(next);
  };

  // Fetch the gallery once; filtering and sorting happen locally, so clicks cost no requests.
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

  const swatches = useMemo(() => collectionPalette(galleryImages), [galleryImages]);

  // The subject stays applied in the color view: "Landscape" + a green -> blue gradient works.
  const colorResult = useMemo(
    () =>
      view === 'color'
        ? sortByColor(
            taggedImages,
            arrangement,
            arrangement === 'match' ? matchColors : arrangement === 'gradient' ? gradient : [],
          )
        : { items: taggedImages, flow: 'rows' as const },
    [taggedImages, view, arrangement, matchColors, gradient],
  );
  const isColorView = view === 'color';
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

  return (
    <>
      <nav className={styles.viewSwitcher} aria-label="Gallery view">
        <button
          type="button"
          className={!isColorView ? styles.activeView : undefined}
          aria-pressed={!isColorView}
          onClick={() => updateView({ view: 'subjects' })}
        >
          Browse by subject
        </button>
        <button
          type="button"
          className={isColorView ? styles.activeView : undefined}
          aria-pressed={isColorView}
          onClick={() => updateView({ view: 'color' })}
        >
          Arrange by color
        </button>
      </nav>

      {!isColorView && (
        <nav className={styles.categories} aria-label="Photography categories">
          {CATEGORIES.map((category) => (
            <button
              type="button"
              key={category}
              className={activeTag === category ? styles.activeCategory : undefined}
              aria-pressed={activeTag === category}
              onClick={() => changeTag(category)}
            >
              {category}
            </button>
          ))}
        </nav>
      )}

      {isColorView && (
        <ColorControls
          mode={arrangement}
          onModeChange={(mode) => updateView({ arrangement: mode })}
          swatches={swatches}
          matchColors={matchColors}
          onMatchColorsChange={(colors) => updateView({ matchColors: colors })}
          gradient={gradient}
          onGradientChange={(stops) => updateView({ gradient: stops })}
        />
      )}

      {(isLoading || (isColorView && activeTag !== 'All')) && (
        <div className={styles.resultBar}>
          {isLoading && <span role="status">Loading photos…</span>}
          {isColorView && activeTag !== 'All' && (
            <button
              type="button"
              className={styles.subjectChip}
              onClick={() => changeTag('All')}
              aria-label={`Showing ${activeTag} only. Show all subjects`}
            >
              {activeTag} <span aria-hidden="true">×</span>
            </button>
          )}
        </div>
      )}

      {!isLoading && visibleImages.length === 0 && (
        <div className={styles.empty} role="status">
          <p className={styles.emptyTitle}>
            {isColorView
              ? 'Too bad, there are no photos with these colors.'
              : 'Too bad, there are no photos in this category yet.'}
          </p>
          <p>
            {!isColorView
              ? 'Try another category.'
              : arrangement === 'gradient'
                ? 'Try moving the start or end color, or swap them around.'
                : activeTag !== 'All'
                  ? `Try removing a color, or show all subjects instead of only ${activeTag}.`
                  : 'Try removing a color or picking a different one.'}
          </p>
        </div>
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

      {selectedIndex !== null && visibleImages[selectedIndex] && (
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
