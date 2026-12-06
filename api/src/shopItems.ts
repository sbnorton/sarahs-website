import type { ShopItem } from './shop';

/**
 * The price list in the password-protected prices section of the contact page. Edit it here, then deploy the Worker
 * (`npm run deploy` in api/). Prices are only sent to visitors who have entered the shop password.
 *
 * - section: 'shoots', 'prints' or 'other'. Items appear in the order they are listed here.
 * - priceNok: whole Norwegian kroner, or null for "Price on request".
 * - nb (Norwegian) is optional; without it the English text is shown.
 *
 * Example:
 *
 *   {
 *     id: 'portrait-session',
 *     section: 'shoots',
 *     title: { en: 'Portrait session', nb: 'Portrettfotografering' },
 *     description: { en: '1 hour, 10 edited photos', nb: '1 time, 10 redigerte bilder' },
 *     priceNok: 2500,
 *     priceNote: { en: 'from', nb: 'fra' },
 *   },
 */
export const SHOP_ITEMS: ShopItem[] = [];
