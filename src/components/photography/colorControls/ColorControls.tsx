import { useState } from 'react';
import { describeColor } from '../../../lib/color';
import { MAX_COLORS } from '../../../lib/colorSort';
import styles from './ColorControls.module.css';

export type ColorArrangement = 'natural' | 'spectrum' | 'match' | 'gradient';

const MODES: { id: ColorArrangement; label: string; description: string }[] = [
  { id: 'natural', label: 'Any color', description: 'Keep the gallery in its original order.' },
  { id: 'spectrum', label: 'Spectrum', description: 'Every photograph as one color story.' },
  { id: 'match', label: 'Match colors', description: 'Photographs with the colors you choose.' },
  { id: 'gradient', label: 'Gradient', description: 'From one color to another.' },
];

const SPECTRUM = 'linear-gradient(90deg, #b56f63, #b89a61, #708b68, #568997, #6e6f93, #9a708b)';

interface Props {
  mode: ColorArrangement;
  onModeChange: (mode: ColorArrangement) => void;
  /** Swatches taken from the photos' own colors, so each one finds something. */
  swatches: string[];
  matchColors: string[];
  onMatchColorsChange: (colors: string[]) => void;
  gradient: [string, string];
  onGradientChange: (gradient: [string, string]) => void;
}

function ModeSample({
  mode,
  matchColors,
  gradient,
}: {
  mode: ColorArrangement;
  matchColors: string[];
  gradient: [string, string];
}) {
  if (mode === 'natural') return <span className={styles.sampleNatural} aria-hidden="true" />;
  if (mode === 'spectrum')
    return (
      <span className={styles.sampleBar} style={{ background: SPECTRUM }} aria-hidden="true" />
    );
  if (mode === 'gradient') {
    return (
      <span
        className={styles.sampleBar}
        style={{ background: `linear-gradient(90deg, ${gradient[0]}, ${gradient[1]})` }}
        aria-hidden="true"
      />
    );
  }
  const dots = matchColors.length > 0 ? matchColors : ['#628b79', '#57899a'];
  return (
    <span className={styles.sampleDots} aria-hidden="true">
      {dots.map((color) => (
        <i key={color} style={{ background: color }} />
      ))}
    </span>
  );
}

export default function ColorControls({
  mode,
  onModeChange,
  swatches,
  matchColors,
  onMatchColorsChange,
  gradient,
  onGradientChange,
}: Props) {
  const [customColor, setCustomColor] = useState('#9bcddd');
  const isFull = matchColors.length >= MAX_COLORS;

  const toggle = (color: string) => {
    if (matchColors.includes(color))
      onMatchColorsChange(matchColors.filter((other) => other !== color));
    else if (!isFull) onMatchColorsChange([...matchColors, color]);
  };

  return (
    <section className={styles.toolbar} aria-labelledby="color-toolbar-label">
      <p className={styles.eyebrow} id="color-toolbar-label">
        Color
      </p>
      <div className={styles.modes} role="group" aria-labelledby="color-toolbar-label">
        {MODES.map((option) => (
          <button
            key={option.id}
            type="button"
            className={mode === option.id ? `${styles.mode} ${styles.active}` : styles.mode}
            aria-pressed={mode === option.id}
            onClick={() => onModeChange(option.id)}
          >
            <span className={styles.sample}>
              <ModeSample mode={option.id} matchColors={matchColors} gradient={gradient} />
            </span>
            <span className={styles.modeCopy}>
              <strong>{option.label}</strong>
              <small>{option.description}</small>
            </span>
          </button>
        ))}
      </div>

      {mode !== 'natural' && (
        <div className={styles.controls}>
          {mode === 'spectrum' && (
            <div className={styles.spectrum}>
              <div
                className={styles.spectrumBar}
                style={{ background: SPECTRUM }}
                aria-hidden="true"
              />
              <p className={styles.hint}>
                The whole collection moves from warm tones through cool tones, ending with greys and
                night skies.
              </p>
            </div>
          )}

          {mode === 'match' && (
            <div className={styles.match}>
              <div>
                <p className={styles.label}>Choose up to {MAX_COLORS} colors</p>
                <p className={styles.hint}>
                  {matchColors.length === 0
                    ? 'These colors come from the photographs themselves.'
                    : 'Photographs with all of your colors come first.'}
                </p>
                {matchColors.length > 0 && (
                  <p className={styles.selection}>
                    {matchColors.length} selected ·{' '}
                    <button
                      type="button"
                      className={styles.textButton}
                      onClick={() => onMatchColorsChange([])}
                    >
                      Clear
                    </button>
                  </p>
                )}
              </div>
              <div className={styles.palette}>
                {swatches.map((color) => {
                  const selected = matchColors.includes(color);
                  const name = describeColor(color);
                  return (
                    <button
                      key={color}
                      type="button"
                      className={selected ? `${styles.swatch} ${styles.selected}` : styles.swatch}
                      style={{ '--swatch': color } as React.CSSProperties}
                      aria-pressed={selected}
                      aria-label={name}
                      title={name}
                      disabled={!selected && isFull}
                      onClick={() => toggle(color)}
                    />
                  );
                })}
                <span className={styles.custom}>
                  <label className={styles.customPicker} title="Pick any color">
                    <span>Custom</span>
                    {/* onChange fires continuously while dragging, so the color is added with a button. */}
                    <input
                      type="color"
                      value={customColor}
                      aria-label="Custom color"
                      onChange={(event) => setCustomColor(event.target.value)}
                    />
                  </label>
                  <button
                    type="button"
                    className={styles.textButton}
                    disabled={isFull || matchColors.includes(customColor)}
                    onClick={() => onMatchColorsChange([...matchColors, customColor])}
                  >
                    <i style={{ background: customColor }} aria-hidden="true" /> Add
                  </button>
                </span>
              </div>
            </div>
          )}

          {mode === 'gradient' && (
            <div className={styles.gradient}>
              <label className={styles.stop}>
                <span>Start</span>
                <input
                  type="color"
                  value={gradient[0]}
                  aria-label={`Gradient start color: ${describeColor(gradient[0])}`}
                  onChange={(event) => onGradientChange([event.target.value, gradient[1]])}
                />
              </label>
              <div className={styles.track}>
                <div
                  style={{ background: `linear-gradient(90deg, ${gradient[0]}, ${gradient[1]})` }}
                />
                <p className={styles.hint}>
                  {describeColor(gradient[0])} to {describeColor(gradient[1]).toLowerCase()}. The
                  photos follow as you change the colors.
                </p>
              </div>
              <label className={styles.stop}>
                <span>End</span>
                <input
                  type="color"
                  value={gradient[1]}
                  aria-label={`Gradient end color: ${describeColor(gradient[1])}`}
                  onChange={(event) => onGradientChange([gradient[0], event.target.value])}
                />
              </label>
              <button
                type="button"
                className={styles.textButton}
                onClick={() => onGradientChange([gradient[1], gradient[0]])}
              >
                Swap
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
