export type ShopSection = 'shoots' | 'prints' | 'other';

export interface ShopItem {
  id: string;
  section: ShopSection;
  title: string;
  description: string;
  /** Whole Norwegian kroner, or null for "price on request". */
  priceNok: number | null;
  priceNote: string;
}

export const SHOP_SECTIONS: { id: ShopSection; title: string; intro: string }[] = [
  {
    id: 'shoots',
    title: 'Shoots & packages',
    intro: 'Portraits, events and other photo sessions.',
  },
  {
    id: 'prints',
    title: 'Prints',
    intro: 'Prints of photos from my gallery. Tell me which photo you would like.',
  },
  {
    id: 'other',
    title: 'Anything else you need?',
    intro: 'Graphic work, drone shots and other projects. Tell me what you have in mind.',
  },
];

const nok = new Intl.NumberFormat('nb-NO', {
  style: 'currency',
  currency: 'NOK',
  maximumFractionDigits: 0,
});

export function formatPrice(priceNok: number | null): string {
  return priceNok === null ? 'Price on request' : nok.format(priceNok);
}
