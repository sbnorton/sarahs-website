import { useEffect, useRef, useState } from 'react';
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
  /** `picker`: the label and dropdown (sits beside the subject pills). `options`: the panel below. */
  part: 'picker' | 'options';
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

/**
 * An empty color slot: clicking it opens the color picker, and the color is added once the picker
 * closes. Listens to the native `change` event, because React's onChange fires on every drag.
 */
function AddColorSlot({ onAdd }: { onAdd: (color: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const onChange = () => onAdd(input.value.toLowerCase());
    input.addEventListener('change', onChange);
    return () => input.removeEventListener('change', onChange);
  }, [onAdd]);

  return (
    <label className={styles.slotAdd} title="Pick any color">
      <span aria-hidden="true">+</span>
      <input ref={inputRef} type="color" defaultValue="#9bcddd" aria-label="Add a color" />
    </label>
  );
}

export default function ColorControls({
  part,
  mode,
  onModeChange,
  swatches,
  matchColors,
  onMatchColorsChange,
  gradient,
  onGradientChange,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);
  const isFull = matchColors.length >= MAX_COLORS;
  const current = MODES.find((option) => option.id === mode) ?? MODES[0];

  // Close the dropdown on Escape or a click outside it.
  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!pickerRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  const toggle = (color: string) => {
    if (matchColors.includes(color))
      onMatchColorsChange(matchColors.filter((other) => other !== color));
    else if (!isFull) onMatchColorsChange([...matchColors, color]);
  };

  if (part === 'picker') {
    return (
      <section className={styles.pickerGroup} aria-labelledby="color-toolbar-label">
        <p className={styles.eyebrow} id="color-toolbar-label">
          Color
          <span
            className={styles.beta}
            title="Color sorting is still being worked on, so results may not be perfect yet."
          >
            Beta
          </span>
        </p>

        <div className={styles.picker} ref={pickerRef}>
          <button
            type="button"
            className={styles.trigger}
            aria-haspopup="true"
            aria-expanded={isOpen}
            aria-controls="color-arrangements"
            onClick={() => setIsOpen((open) => !open)}
          >
            <span className={styles.sample}>
              <ModeSample mode={mode} matchColors={matchColors} gradient={gradient} />
            </span>
            <span className={styles.triggerLabel}>{current.label}</span>
            <span className={styles.chevron} aria-hidden="true" />
          </button>

          {isOpen && (
            <div className={styles.dropdown} id="color-arrangements">
              <div className={styles.modes} role="group" aria-labelledby="color-toolbar-label">
                {MODES.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={mode === option.id ? `${styles.mode} ${styles.active}` : styles.mode}
                    aria-pressed={mode === option.id}
                    onClick={() => {
                      onModeChange(option.id);
                      setIsOpen(false);
                    }}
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
              <p className={styles.betaNote}>
                <span className={styles.beta}>Beta</span> Color sorting is still being worked on, so
                some results may surprise you.
              </p>
            </div>
          )}
        </div>
      </section>
    );
  }

  if (mode === 'natural') return null;

  return (
    <div className={styles.controls} aria-label="Color options">
      {mode === 'spectrum' && (
        <div className={styles.spectrum}>
          <div className={styles.spectrumBar} style={{ background: SPECTRUM }} aria-hidden="true" />
          <p className={styles.hint}>
            The whole collection moves from warm tones through cool tones, ending with greys and
            night skies.
          </p>
        </div>
      )}

      {mode === 'match' && (
        <div className={styles.match}>
          <div>
            <p className={styles.label}>
              Your colors{' '}
              <span className={styles.count}>
                {matchColors.length} of {MAX_COLORS}
              </span>
            </p>
            <ul className={styles.slots} aria-label="Your colors">
              {Array.from({ length: MAX_COLORS }, (_, index) => {
                const color = matchColors[index];
                if (color) {
                  const name = describeColor(color);
                  return (
                    <li key={color}>
                      <button
                        type="button"
                        className={styles.slotFilled}
                        style={{ '--swatch': color } as React.CSSProperties}
                        aria-label={`Remove ${name}`}
                        title={`Remove ${name}`}
                        onClick={() => toggle(color)}
                      >
                        <span aria-hidden="true">×</span>
                      </button>
                    </li>
                  );
                }
                // Only the first empty slot is active, so colors fill up from the left.
                return (
                  <li key={`empty-${index}`}>
                    {index === matchColors.length ? (
                      <AddColorSlot
                        onAdd={(picked) =>
                          !matchColors.includes(picked) &&
                          onMatchColorsChange([...matchColors, picked])
                        }
                      />
                    ) : (
                      <span className={styles.slotEmpty} aria-hidden="true" />
                    )}
                  </li>
                );
              })}
            </ul>
            <p className={styles.hint}>
              {matchColors.length === 0
                ? 'Click + to pick any color, or choose one of the colors from the photographs.'
                : 'Photographs with all of your colors come first.'}
              {matchColors.length > 0 && (
                <>
                  {' '}
                  <button
                    type="button"
                    className={styles.textButton}
                    onClick={() => onMatchColorsChange([])}
                  >
                    Clear all
                  </button>
                </>
              )}
            </p>
          </div>
          <div>
            <p className={styles.label}>From the photographs</p>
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
                    title={selected ? `Remove ${name}` : `Add ${name}`}
                    disabled={!selected && isFull}
                    onClick={() => toggle(color)}
                  />
                );
              })}
            </div>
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
            <div style={{ background: `linear-gradient(90deg, ${gradient[0]}, ${gradient[1]})` }} />
            <p className={styles.hint}>
              {describeColor(gradient[0])} to {describeColor(gradient[1]).toLowerCase()}. The photos
              follow as you change the colors.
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
  );
}
