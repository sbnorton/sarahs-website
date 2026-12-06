import { useSyncExternalStore } from 'react';
import { LANGUAGES, dictionaries, type Language } from './translations';

// Keep in sync with the inline script in Layout.astro, which applies the saved language (or, on a
// first visit, the browser's language) before the page paints, the same way the theme is applied.
const STORAGE_KEY = 'language';
const CHANGE_EVENT = 'site:languagechange';

/** The active language is whatever Layout.astro has put on <html lang>. */
function readLanguage(): Language {
  const current = document.documentElement.lang;
  return LANGUAGES.find((language) => language.id === current)?.id ?? 'en';
}

export function setLanguage(language: Language) {
  localStorage.setItem(STORAGE_KEY, language);
  document.documentElement.lang = language;

  // Layout.astro stores the page title in every language on the <title> element.
  const title = document.querySelector('title')?.dataset[language];
  if (title) document.title = title;

  document.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  document.addEventListener(CHANGE_EVENT, onChange);
  document.addEventListener('astro:after-swap', onChange);
  return () => {
    document.removeEventListener(CHANGE_EVENT, onChange);
    document.removeEventListener('astro:after-swap', onChange);
  };
}

/**
 * The visitor's language and its text. The server always renders English; the hook switches to
 * the saved language right after hydration, so React never sees a mismatch.
 */
export function useLanguage() {
  const language = useSyncExternalStore(subscribe, readLanguage, () => 'en' as const);
  return { language, t: dictionaries[language] };
}
