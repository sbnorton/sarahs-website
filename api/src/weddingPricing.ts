/**
 * Wedding packages on the password-protected /shop page, in Norwegian. Edit prices and bullet
 * points here, then deploy the Worker (`npm run deploy` in api/). Like the rest of the price list,
 * this is only sent to visitors who have entered the shop password.
 */

export interface PricingPackage {
	/** Unique and stable, e.g. "hele-historien". */
	id: string;
	title: string;
	features: string[];
	/** Starting price in whole Norwegian kroner, shown as "Fra 22 000 kr". */
	priceFromNok: number;
	/** Small text shown under the price. */
	priceNote?: string;
}

export interface WeddingPricing {
	packages: PricingPackage[];
	/** The "Tillegg" list. Placeholders like [pris] are shown as written. */
	addons: string[];
}

export const WEDDING_PRICING: WeddingPricing = {
	packages: [
		{
			id: 'hovedmomentene',
			title: 'Bryllup: Hovedmomentene',
			features: [
				'Planleggingsmøte, fysisk eller på video',
				'Opptil 6 timer',
				'Minst 250 redigerte bilder i høy oppløsning',
				'Fullt galleri levert innen 6 uker',
			],
			priceFromNok: 17000,
		},
		{
			id: 'hele-historien',
			title: 'Bryllup: Hele historien',
			features: [
				'Planleggingsmøte og befaring på stedet ved behov',
				'Opptil 10 timer',
				'Minst 450 redigerte bilder i høy oppløsning',
				'Fullt galleri levert innen 6 uker',
				'Reise inkludert innenfor 50km fra Oslo',
			],
			priceFromNok: 25000,
		},
		{
			id: 'forlovelse',
			title: 'Forlovelse / par-fotografering',
			features: ['Opptil 1,5 time på et sted dere velger', 'Minst 40 redigerte bilder'],
			priceFromNok: 4500,
			priceNote: 'Trekkes fra hvis dere booker en bryllupspakke',
		},
	],
	addons: [
		// 'Ekstra time: [pris] per påbegynte time',
		// 'Ekstra fotograf (andrefotograf)',
		// 'Fotobok eller album',
		// 'Fotografering dagen etter bryllupet',
		// 'Reise og overnatting utenfor dekningsområdet',
	],
};
