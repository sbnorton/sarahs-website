import { useEffect, useMemo, useRef, useState } from 'react';
import styles from './PhotoUploader.module.css';

type UploadState = 'queued' | 'uploading' | 'complete' | 'error';

interface UploadItem {
  file: File;
  previewUrl: string;
  title: string;
  tags: string;
  width: number;
  height: number;
  progress: number;
  state: UploadState;
  error?: string;
}

// In production the admin API is served on the site itself and protected by Cloudflare Access,
// so the browser's Access login cookie is sent automatically. Locally it talks to `wrangler dev`.
function adminUploadUrl(): string | null {
  if (!import.meta.env.DEV) return '/api/admin/photos';
  const configuredUrl = import.meta.env.PUBLIC_PHOTOS_API_URL;
  return configuredUrl ? `${configuredUrl.replace(/\/photos\/?$/, '')}/admin/photos` : null;
}

export default function PhotoUploader() {
  const [items, setItems] = useState<UploadItem[]>([]);
  const [uploadSummary, setUploadSummary] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const itemsRef = useRef<UploadItem[]>([]);
  const apiUrl = adminUploadUrl();

  const apiConfigured = useMemo(() => Boolean(apiUrl), [apiUrl]);

  const addFiles = async (files: FileList | File[]) => {
    const newItems = await Promise.all(
      Array.from(files)
        .filter((file) => isSupportedImage(file))
        .map(async (file) => {
          const dimensions = await readImageDimensions(file);
          return {
            file,
            previewUrl: URL.createObjectURL(file),
            title: file.name.replace(/\.[^/.]+$/, ''),
            tags: '',
            width: dimensions?.width ?? 3,
            height: dimensions?.height ?? 2,
            progress: 0,
            state: 'queued' as const,
          };
        }),
    );
    setItems((current) => {
      const next = [...current, ...newItems];
      itemsRef.current = next;
      return next;
    });
  };

  useEffect(() => {
    // Clean up the upload token that older versions of this page stored in the browser.
    window.localStorage.removeItem('photo-upload-token');
    return () => {
      itemsRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, []);

  const updateItem = (index: number, update: Partial<UploadItem>) => {
    setItems((current) => {
      const next = current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...update } : item,
      );
      itemsRef.current = next;
      return next;
    });
  };

  const removeItem = (index: number) => {
    setItems((current) => {
      const item = current[index];
      if (item) {
        URL.revokeObjectURL(item.previewUrl);
      }

      const next = current.filter((_, itemIndex) => itemIndex !== index);
      itemsRef.current = next;
      return next;
    });
  };

  const upload = (index: number) => {
    const item = items[index];
    if (!item || !apiUrl) {
      return;
    }

    const formData = new FormData();
    formData.set('file', item.file);
    formData.set('title', item.title);
    formData.set('alt', item.title);
    formData.set('tags', item.tags);
    formData.set('width', String(item.width));
    formData.set('height', String(item.height));

    const request = new XMLHttpRequest();
    request.open('POST', apiUrl);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        updateItem(index, {
          progress: Math.round((event.loaded / event.total) * 100),
          state: 'uploading',
        });
      }
    };
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) {
        try {
          const response = JSON.parse(request.responseText) as { key?: string };
          updateItem(index, { progress: 100, state: 'complete' });
          setUploadSummary(
            `${item.title} was uploaded successfully${response.key ? ` as ${response.key}` : ''}.`,
          );
        } catch {
          updateItem(index, {
            state: 'error',
            error: 'The server confirmed the upload, but returned an invalid response.',
          });
        }
      } else {
        let message =
          request.status === 401
            ? 'Your login has expired. Reload the page to sign in again.'
            : `Upload failed (${request.status})`;
        try {
          const response = JSON.parse(request.responseText) as { error?: string };
          if (response.error) message = response.error;
        } catch {
          // Keep the status-based message when the server response is not JSON.
        }
        updateItem(index, { state: 'error', error: message });
      }
    };
    request.onerror = () => {
      updateItem(index, {
        state: 'error',
        error:
          'Network error. If you have been away for a while, reload the page to sign in again.',
      });
      setUploadSummary(null);
    };
    updateItem(index, { state: 'uploading', error: undefined });
    request.send(formData);
  };

  const uploadAll = () => {
    items.forEach((item, index) => {
      if (item.state === 'queued' || item.state === 'error') {
        upload(index);
      }
    });
  };

  return (
    <section className={styles.uploader}>
      <h1>Photo uploads</h1>
      <p>Upload photos to the photography gallery.</p>
      {!apiConfigured && (
        <p className={styles.configurationAlert} role="alert">
          Set PUBLIC_PHOTOS_API_URL before uploading.
        </p>
      )}
      {uploadSummary && (
        <p className={styles.successSummary} role="status">
          ✓ {uploadSummary}
        </p>
      )}
      <div
        className={`${styles.dropzone} ${isDragging ? styles.dragging : ''}`}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          addFiles(event.dataTransfer.files);
        }}
      >
        <span className={styles.uploadIcon} aria-hidden="true">
          ↑
        </span>
        <p className={styles.dropzoneTitle}>Drag or click to choose photos</p>
        <p className={styles.dropzoneOr}>or</p>
        <button
          className={styles.browseButton}
          type="button"
          onClick={() => fileInput.current?.click()}
        >
          Browse files
        </button>
        <p className={styles.fileHint}>JPG, JPEG, and PNG · Maximum 25 MB per photo</p>
        <input
          ref={fileInput}
          className={styles.hiddenInput}
          type="file"
          accept=".jpg,.jpeg,.png,image/jpeg,image/png"
          multiple
          onChange={(event) => event.target.files && addFiles(event.target.files)}
        />
      </div>
      {items.length > 0 && <p className={styles.queueLabel}>Photo queue</p>}
      <ul className={styles.fileList} aria-label="Photo queue">
        {items.map((item, index) => (
          <li key={`${item.file.name}-${index}`}>
            <div className={styles.fileHeader}>
              <img className={styles.preview} src={item.previewUrl} alt="" width="96" height="96" />
              <div className={styles.fileDetails}>
                <strong>{item.file.name}</strong>
                <span>{formatFileSize(item.file.size)}</span>
              </div>
              <button
                className={styles.removeButton}
                type="button"
                aria-label={`Remove ${item.file.name}`}
                title="Discard photo"
                onClick={() => removeItem(index)}
                disabled={item.state === 'uploading'}
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>
            <label>
              Title
              <input
                value={item.title}
                onChange={(event) => updateItem(index, { title: event.target.value })}
              />
            </label>
            <label>
              Tags
              <input
                value={item.tags}
                placeholder="landscape, evening"
                onChange={(event) => updateItem(index, { tags: event.target.value })}
              />
            </label>
            {item.state === 'uploading' && <progress value={item.progress} max="100" />}
            {item.state === 'complete' && (
              <p className={styles.success} role="status">
                Upload complete: {item.title} is now saved to the gallery.
              </p>
            )}
            {item.state === 'error' && <span className={styles.error}>{item.error}</span>}
            {item.state !== 'complete' && (
              <button
                className={styles.singleUploadButton}
                type="button"
                disabled={!apiConfigured || item.state === 'uploading'}
                onClick={() => upload(index)}
              >
                Upload photo
              </button>
            )}
          </li>
        ))}
      </ul>
      {items.length > 0 && (
        <button
          className={styles.uploadAllButton}
          type="button"
          disabled={
            !apiConfigured ||
            items.every((item) => item.state === 'complete') ||
            items.some((item) => item.state === 'uploading')
          }
          onClick={uploadAll}
        >
          Upload {items.length === 1 ? 'photo' : 'photos'}
        </button>
      )}
    </section>
  );
}

function readImageDimensions(file: File): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const image = new window.Image();
    const objectUrl = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(null);
    };
    image.src = objectUrl;
  });
}

function isSupportedImage(file: File): boolean {
  const extension = file.name.split('.').pop()?.toLowerCase();
  return (
    ((extension === 'jpg' || extension === 'jpeg') && file.type === 'image/jpeg') ||
    (extension === 'png' && file.type === 'image/png')
  );
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
