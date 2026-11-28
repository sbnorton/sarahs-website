import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GalleryImage } from '../../../data/images';
import styles from './PhotographyGallery.module.css';
import { FilterButton } from '../../ui/filterButton/FilterButton';
import Lightbox from '../lightbox/Lightbox';

import { apiUrl } from '../../../lib/api';
import { imageUrl, imageSrcSet, THUMB_WIDTHS } from '../../../lib/images';

// Masonry layout built from real column containers. CSS `columns` was used before, but Safari
// sometimes never loads `loading="lazy"` images inside multi-column layouts and shows the alt text.
const MIN_COLUMN_WIDTH = 288;
const COLUMN_GAP = 12;
const MAX_COLUMNS = 3;

function useColumnCount(): [React.RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(MAX_COLUMNS);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => {
      const fits = Math.floor((element.clientWidth + COLUMN_GAP) / (MIN_COLUMN_WIDTH + COLUMN_GAP));
      setCount(Math.min(MAX_COLUMNS, Math.max(1, fits)));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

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

  const visibleImages = useMemo(
    () =>
      activeTag === 'All'
        ? galleryImages
        : galleryImages.filter((image) =>
            image.tags.some((tag) => tag.toLocaleLowerCase() === activeTag.toLocaleLowerCase()),
          ),
    [galleryImages, activeTag],
  );

  const close = useCallback(() => setSelectedIndex(null), []);
  const [galleryRef, columnCount] = useColumnCount();
  const columns = useMemo(
    () => toColumns(visibleImages, columnCount),
    [visibleImages, columnCount],
  );

  return (
    <>
      {isLoading && <p role="status">Loading photos…</p>}
      <FilterButton activeFilter={activeTag} setActiveFilter={setActiveTag} />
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
