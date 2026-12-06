/**
 * Wedding packages in the password-protected prices section of the contact page. Edit prices and
 * bullet points here, then deploy the Worker (`npm run deploy` in api/). Like the rest of the price
 * list, this is only sent to visitors who have entered the shop password.
 *
 * Every text has a Norwegian (nb) and an English (en) version; the site shows the one matching the
 * visitor's language. Prices are always shown in Norwegian, e.g. "Fra 22 000 kr".
 */

/** A text in Norwegian (bokmål) and English. */
export interface BilingualText {
	nb: string;
	en: string;
}

export interface PricingPackage {
	/** Unique and stable, e.g. "hele-historien". */
	id: string;
	title: BilingualText;
	features: BilingualText[];
	/** Starting price in whole Norwegian kroner, shown as "Fra 22 000 kr". */
	priceFromNok: number;
	/** Small text shown under the price. */
	priceNote?: BilingualText;
}

export interface WeddingPricing {
	packages: PricingPackage[];
	/** The "Tillegg" (add-ons) list. Placeholders like [pris] are shown as written. */
	addons: BilingualText[];
}

export const WEDDING_PRICING: WeddingPricing = {
	packages: [
		{
			id: 'hovedmomentene',
			title: { nb: 'Bryllup: Hovedmomentene', en: 'Wedding: The Highlights' },
			features: [
				{ nb: 'Planleggingsmøte, fysisk eller på video', en: 'Planning meeting, in person or by video' },
				{ nb: 'Opptil 6 timer', en: 'Up to 6 hours' },
				{ nb: 'Minst 250 redigerte bilder i høy oppløsning', en: 'At least 250 edited high-resolution photos' },
				{ nb: 'Fullt galleri levert innen 6 uker', en: 'Full gallery delivered within 6 weeks' },
			],
			priceFromNok: 17000,
		},
		{
			id: 'hele-historien',
			title: { nb: 'Bryllup: Hele historien', en: 'Wedding: The Whole Story' },
			features: [
				{
					nb: 'Planleggingsmøte og befaring på stedet ved behov',
					en: 'Planning meeting, and a visit to the venue if needed',
				},
				{ nb: 'Opptil 10 timer', en: 'Up to 10 hours' },
				{ nb: 'Minst 450 redigerte bilder i høy oppløsning', en: 'At least 450 edited high-resolution photos' },
				{ nb: 'Fullt galleri levert innen 6 uker', en: 'Full gallery delivered within 6 weeks' },
				{ nb: 'Reise inkludert innenfor 50km fra Oslo', en: 'Travel included within 50 km of Oslo' },
			],
			priceFromNok: 25000,
		},
		{
			id: 'forlovelse',
			title: { nb: 'Forlovelse / par-fotografering', en: 'Engagement / couple shoot' },
			features: [
				{ nb: 'Opptil 1,5 time på et sted dere velger', en: 'Up to 1.5 hours at a place of your choice' },
				{ nb: 'Minst 40 redigerte bilder', en: 'At least 40 edited photos' },
			],
			priceFromNok: 4500,
			priceNote: { nb: 'Trekkes fra hvis dere booker en bryllupspakke', en: 'Deducted if you book a wedding package' },
		},
	],
	addons: [
		// { nb: 'Ekstra time: [pris] per påbegynte time', en: 'Extra hour: [price] per started hour' },
		// { nb: 'Ekstra fotograf (andrefotograf)', en: 'Extra photographer (second shooter)' },
		// { nb: 'Fotobok eller album', en: 'Photo book or album' },
		// { nb: 'Fotografering dagen etter bryllupet', en: 'Photo shoot the day after the wedding' },
		// { nb: 'Reise og overnatting utenfor dekningsområdet', en: 'Travel and accommodation outside the coverage area' },
	],
};
