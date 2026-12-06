import { useEffect, useRef, useState, type ComponentType } from 'react';

import { setLanguage, useLanguage } from '../../../i18n/language';
import { LANGUAGES, UPCOMING_LANGUAGES, type Language } from '../../../i18n/translations';
import { cn } from '../../portfolioStyles';
import { JapanFlag, NorwayFlag, UkFlag } from './Flags';
import styles from './TopNav.module.css';

const FLAGS: Record<Language, ComponentType<{ className?: string }>> = {
  en: UkFlag,
  nb: NorwayFlag,
};

// Flags for languages in UPCOMING_LANGUAGES, shown greyed out in the menu.
const UPCOMING_FLAGS: Record<(typeof UPCOMING_LANGUAGES)[number]['id'], typeof JapanFlag> = {
  ja: JapanFlag,
};

/** Shows the language in use; opens a menu with the others. */
export default function LanguagePicker() {
  const { language, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);
  const current = LANGUAGES.find((option) => option.id === language) ?? LANGUAGES[0];
  const CurrentFlag = FLAGS[current.id];

  // Close on Escape or a click outside the picker.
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

  return (
    <div className={cn(styles.languagePicker)} ref={pickerRef}>
      <button
        type="button"
        className={cn(styles.languageToggle)}
        aria-label={`${t.nav.chooseLanguage}: ${current.name}`}
        aria-expanded={isOpen}
        aria-controls="language-menu"
        onClick={() => setIsOpen((open) => !open)}
      >
        <CurrentFlag className={cn(styles.flag)} />
        <span aria-hidden="true">{current.code}</span>
      </button>

      {isOpen && (
        <ul
          className={cn(styles.languageMenu)}
          id="language-menu"
          aria-label={t.nav.chooseLanguage}
        >
          {LANGUAGES.map((option) => {
            const Flag = FLAGS[option.id];
            return (
              <li key={option.id}>
                <button
                  type="button"
                  lang={option.id}
                  aria-current={option.id === language ? 'true' : undefined}
                  onClick={() => {
                    setLanguage(option.id);
                    setIsOpen(false);
                  }}
                >
                  <Flag className={cn(styles.flag)} />
                  {option.name}
                </button>
              </li>
            );
          })}
          {UPCOMING_LANGUAGES.map((option) => {
            const Flag = UPCOMING_FLAGS[option.id];
            return (
              <li key={option.id}>
                <button type="button" lang={option.id} disabled>
                  <Flag className={cn(styles.flag)} />
                  <span>
                    {option.name}
                    <small className={cn(styles.comingSoon)} lang={language}>
                      {t.nav.comingSoon}
                    </small>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
