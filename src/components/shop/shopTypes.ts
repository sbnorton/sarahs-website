import type { Language } from '../../i18n/translations';

// Mirrors api/src/shop.ts; the items themselves are in api/src/shopItems.ts.

export const SHOP_SECTIONS = ['shoots', 'prints', 'other'] as const;
export type ShopSection = (typeof SHOP_SECTIONS)[number];

/** Text in English, and optionally Norwegian. */
export type LocalizedText = { en: string } & Partial<Record<Language, string>>;

export interface ShopItem {
  id: string;
  section: ShopSection;
  title: LocalizedText;
  description?: LocalizedText;
  /** Whole Norwegian kroner, or null for "price on request". */
  priceNok: number | null;
  priceNote?: LocalizedText;
}

/** The text in the given language, or the English when there is no translation. */
export function localized(text: LocalizedText | undefined, language: Language): string {
  return text ? (text[language] ?? text.en) : '';
}

const nok = new Intl.NumberFormat('nb-NO', {
  style: 'currency',
  currency: 'NOK',
  maximumFractionDigits: 0,
});

export function formatPrice(priceNok: number): string {
  return nok.format(priceNok);
}

// Mirrors api/src/weddingPricing.ts, where the packages are edited.
export type BilingualText = Record<Language, string>;

export interface PricingPackage {
  id: string;
  title: BilingualText;
  features: BilingualText[];
  /** Starting price in whole Norwegian kroner. */
  priceFromNok: number;
  /** Small text shown under the price. */
  priceNote?: BilingualText;
}

export interface WeddingPricing {
  packages: PricingPackage[];
  addons: BilingualText[];
}

const NBSP = '\u00a0';

/** "Fra 22 000 kr", with non-breaking spaces so the price never wraps. */
export function formatFromPrice(priceNok: number): string {
  const grouped = String(priceNok).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return `Fra ${grouped}${NBSP}kr`;
}
