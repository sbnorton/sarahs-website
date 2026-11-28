import { useState } from 'react';
import { MAX_COLORS, type ColorMode } from '../../../lib/colorSort';
import styles from './ColorControls.module.css';

// Muted, photo-like presets: a visitor thinking "green" usually means forest or olive, not neon.
const PRESETS = [
  { name: 'Red', color: '#c0392b' },
  { name: 'Orange', color: '#e07b24' },
  { name: 'Sand', color: '#d6b27c' },
  { name: 'Yellow', color: '#e5c43b' },
  { name: 'Olive', color: '#7a8a3a' },
  { name: 'Green', color: '#3f8f4a' },
  { name: 'Teal', color: '#2a8c8c' },
  { name: 'Sky', color: '#7fb2db' },
  { name: 'Blue', color: '#2f6fb0' },
  { name: 'Navy', color: '#1d2f5a' },
  { name: 'Purple', color: '#6d4c9f' },
  { name: 'Pink', color: '#d77fa1' },
  { name: 'Brown', color: '#7a5236' },
  { name: 'White', color: '#f2f2f2' },
  { name: 'Grey', color: '#8a8a8a' },
  { name: 'Black', color: '#151515' },
];

const MODES: { id: ColorMode; label: string; hint: string }[] = [
  { id: 'off', label: 'Any color', hint: '' },
  { id: 'spectrum', label: 'Spectrum', hint: 'All photos, arranged by color.' },
  {
    id: 'match',
    label: 'Match colors',
    hint: `Pick up to ${MAX_COLORS} colors. Photos with all of them come first.`,
  },
  {
    id: 'gradient',
    label: 'Gradient',
    hint: `Pick 2–${MAX_COLORS} colors. Photos are laid out along the gradient.`,
  },
];

const nameOf = (color: string) => PRESETS.find((preset) => preset.color === color)?.name ?? color;

interface Props {
  mode: ColorMode;
  colors: string[];
  onModeChange: (mode: ColorMode) => void;
  onColorsChange: (colors: string[]) => void;
}

export default function ColorControls({ mode, colors, onModeChange, onColorsChange }: Props) {
  const [isPicking, setIsPicking] = useState(false);
  const [customColor, setCustomColor] = useState('#3f8f4a');
  const usesColors = mode === 'match' || mode === 'gradient';
  const canAdd = colors.length < MAX_COLORS;

  const add = (color: string) => {
    if (canAdd && !colors.includes(color)) onColorsChange([...colors, color]);
    setIsPicking(false);
  };

  return (
    <div className={styles.controls}>
      <div className={styles.modes} role="group" aria-label="Sort by color">
        {MODES.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={mode === option.id}
            className={mode === option.id ? styles.active : ''}
            onClick={() => onModeChange(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>

      {mode !== 'off' && (
        <p className={styles.hint}>{MODES.find((option) => option.id === mode)?.hint}</p>
      )}

      {usesColors && (
        <div className={styles.picker}>
          <ul className={styles.chosen} aria-label="Chosen colors">
            {colors.map((color) => (
              <li key={color}>
                <button
                  type="button"
                  className={styles.chip}
                  style={{ background: color }}
                  aria-label={`Remove ${nameOf(color)}`}
                  title={`Remove ${nameOf(color)}`}
                  onClick={() => onColorsChange(colors.filter((other) => other !== color))}
                >
                  <span aria-hidden="true">×</span>
                </button>
              </li>
            ))}
            {canAdd && (
              <li>
                <button
                  type="button"
                  className={styles.add}
                  aria-expanded={isPicking}
                  onClick={() => setIsPicking((open) => !open)}
                >
                  + Add color
                </button>
              </li>
            )}
          </ul>

          {mode === 'gradient' && colors.length >= 2 && (
            <div className={styles.gradientRow}>
              <span
                className={styles.gradientPreview}
                style={{ background: `linear-gradient(to right, ${colors.join(', ')})` }}
              />
              <button
                type="button"
                className={styles.textButton}
                onClick={() => onColorsChange([...colors].reverse())}
              >
                Reverse
              </button>
            </div>
          )}

          {isPicking && canAdd && (
            <div className={styles.palette}>
              {PRESETS.map((preset) => (
                <button
                  key={preset.color}
                  type="button"
                  className={styles.swatch}
                  style={{ background: preset.color }}
                  disabled={colors.includes(preset.color)}
                  aria-label={`Add ${preset.name}`}
                  title={preset.name}
                  onClick={() => add(preset.color)}
                />
              ))}
              <span className={styles.custom}>
                {/* onChange fires continuously while dragging, so the color is added with a button. */}
                <input
                  type="color"
                  aria-label="Custom color"
                  value={customColor}
                  onChange={(event) => setCustomColor(event.target.value)}
                />
                <button
                  type="button"
                  className={styles.textButton}
                  onClick={() => add(customColor)}
                >
                  Add custom
                </button>
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
