/**
 * Runs once per upload: turns the colors measured by the admin page and the labels from Workers AI
 * into the values stored with the photo (dominant color, hue/saturation/lightness, palette, tags).
 */

export const RESNET_MODEL = '@cf/microsoft/resnet-50';
const AI_TIMEOUT_MS = 10_000;
const MAX_PREVIEW_BYTES = 1024 * 1024;

const HEX_COLOR = /^#[0-9a-f]{6}$/;

export interface PaletteColor {
	color: string;
	/** Share of the photo covered by this color (0-1). */
	share: number;
}

/**
 * Parses a palette sent by the admin page or stored in D1: a JSON array of `{ color, share }`
 * (or plain hex strings, the older format). Returned most dominant first.
 */
export function parsePalette(value: unknown): PaletteColor[] {
	if (typeof value !== 'string') return [];
	let parsed: unknown;
	try {
		parsed = JSON.parse(value);
	} catch {
		return [];
	}
	if (!Array.isArray(parsed)) return [];
	const colors = parsed
		.map((entry): PaletteColor | null => {
			if (typeof entry === 'string') return { color: entry.toLowerCase(), share: 0 };
			if (!entry || typeof entry !== 'object' || typeof entry.color !== 'string') return null;
			const share = Number(entry.share);
			return { color: entry.color.toLowerCase(), share: Number.isFinite(share) ? Math.min(1, Math.max(0, share)) : 0 };
		})
		.filter((entry): entry is PaletteColor => entry !== null && HEX_COLOR.test(entry.color))
		.slice(0, 6);
	// Keep the sender's order for string-only palettes (no shares); otherwise largest share first.
	return colors.some((entry) => entry.share > 0) ? colors.sort((a, b) => b.share - a.share) : colors;
}

export interface Hsl {
	hue: number;
	saturation: number;
	lightness: number;
}

export function hexToHsl(hex: string): Hsl {
	const [r, g, b] = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255);
	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	const lightness = (max + min) / 2;
	const delta = max - min;
	if (delta === 0) return { hue: 0, saturation: 0, lightness: round(lightness) };

	const saturation = delta / (1 - Math.abs(2 * lightness - 1));
	let hue: number;
	if (max === r) hue = ((g - b) / delta) % 6;
	else if (max === g) hue = (b - r) / delta + 2;
	else hue = (r - g) / delta + 4;

	return { hue: Math.round((hue * 60 + 360) % 360), saturation: round(saturation), lightness: round(lightness) };
}

/** A plain color word for a hex color, used as a tag (e.g. "blue", "grey"). */
export function colorName(hex: string): string {
	const { hue, saturation, lightness } = hexToHsl(hex);
	if (lightness < 0.12) return 'black';
	if (lightness > 0.9) return 'white';
	if (saturation < 0.15) return 'grey';
	if (hue >= 15 && hue < 45 && lightness < 0.4) return 'brown';
	if (hue < 15 || hue >= 335) return 'red';
	if (hue < 40) return 'orange';
	if (hue < 65) return 'yellow';
	if (hue < 165) return 'green';
	if (hue < 195) return 'teal';
	if (hue < 255) return 'blue';
	if (hue < 290) return 'purple';
	return 'pink';
}

// ResNet-50 predicts ImageNet labels, which are specific ("tabby", "alp", "streetcar"). These keywords
// map them onto the gallery's filter categories. ImageNet has no "person" class, so Portraits are
// never suggested automatically; Events is guessed from scene objects like a stage or a scoreboard.
const CATEGORY_KEYWORDS: Record<string, string[]> = {
	Landscape: [
		'alp',
		'cliff',
		'valley',
		'volcano',
		'lakeside',
		'lakeshore',
		'seashore',
		'coast',
		'promontory',
		'sandbar',
		'geyser',
		'coral reef',
		'breakwater',
		'dam',
		'mountain',
		'beach',
		'shore',
		'dock',
		'fjord',
	],
	City: [
		'streetcar',
		'tram',
		'trolleybus',
		'cab',
		'taxi',
		'minibus',
		'school bus',
		'passenger car',
		'traffic light',
		'street sign',
		'parking meter',
		'church',
		'monastery',
		'palace',
		'mosque',
		'dome',
		'bell cote',
		'triumphal arch',
		'suspension bridge',
		'steel arch bridge',
		'viaduct',
		'cinema',
		'library',
		'restaurant',
		'shop',
		'bakery',
		'planetarium',
		'obelisk',
		'fountain',
		'water tower',
		'fire engine',
		'police van',
		'tower',
		'castle',
	],
	Events: [
		'stage',
		'theater curtain',
		'carousel',
		'ballplayer',
		'scoreboard',
		'stretcher',
		'maypole',
		'parachute',
		'balloon',
		'microphone',
		'electric guitar',
		'drum',
		'football helmet',
		'rugby ball',
		'torch',
		'gown',
		'groom',
	],
	Animals: [
		'dog',
		'terrier',
		'retriever',
		'spaniel',
		'hound',
		'poodle',
		'collie',
		'shepherd',
		'husky',
		'puppy',
		'cat',
		'tabby',
		'kitten',
		'bird',
		'eagle',
		'owl',
		'parrot',
		'duck',
		'goose',
		'swan',
		'gull',
		'penguin',
		'flamingo',
		'pelican',
		'heron',
		'stork',
		'robin',
		'finch',
		'fish',
		'shark',
		'horse',
		'ox',
		'cow',
		'sheep',
		'ram',
		'goat',
		'pig',
		'hog',
		'bear',
		'fox',
		'wolf',
		'elk',
		'deer',
		'elephant',
		'zebra',
		'lion',
		'tiger',
		'leopard',
		'monkey',
		'gorilla',
		'chimpanzee',
		'lizard',
		'snake',
		'frog',
		'turtle',
		'butterfly',
		'bee',
		'spider',
		'crab',
		'lobster',
		'jellyfish',
		'seal',
		'whale',
		'llama',
		'camel',
		'rabbit',
		'squirrel',
		'hamster',
		'otter',
	],
};

export interface Prediction {
	label: string;
	score: number;
}

export interface TagSuggestion {
	category: string | null;
	tags: string[];
}

/** First synonym, lowercased: "SEASHORE, coast, seacoast" -> "seashore". */
function cleanLabel(label: string): string {
	return label.split(',')[0].trim().toLowerCase();
}

export function tagsFromPredictions(predictions: Prediction[]): TagSuggestion {
	const confident = predictions.filter((prediction) => prediction.score >= 0.3).sort((a, b) => b.score - a.score);
	const tags = [...new Set(confident.map((prediction) => cleanLabel(prediction.label)))].slice(0, 3);

	const scores = new Map<string, number>();
	for (const prediction of predictions) {
		const label = prediction.label.toLowerCase();
		const words = label.split(/[^a-z]+/);
		for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
			if (keywords.some((keyword) => matchesKeyword(label, words, keyword))) {
				scores.set(category, (scores.get(category) ?? 0) + prediction.score);
			}
		}
	}
	const [best] = [...scores.entries()].sort((a, b) => b[1] - a[1]);
	return { category: best && best[1] >= 0.3 ? best[0] : null, tags };
}

/** Whole-word match, so "cab" does not match "cabbage". Shop names ("barbershop") match "shop". */
function matchesKeyword(label: string, words: string[], keyword: string): boolean {
	if (keyword.includes(' ')) return label.includes(keyword);
	if (keyword === 'shop') return words.some((word) => word.endsWith('shop'));
	return words.includes(keyword) || words.includes(`${keyword}s`);
}

/** Best effort: a failing or slow AI call never blocks the upload. */
export async function suggestTags(ai: Ai | undefined, preview: File | null): Promise<TagSuggestion> {
	const none: TagSuggestion = { category: null, tags: [] };
	if (!ai || !preview || preview.type !== 'image/jpeg' || preview.size === 0 || preview.size > MAX_PREVIEW_BYTES) return none;

	try {
		const image = [...new Uint8Array(await preview.arrayBuffer())];
		const result = await Promise.race([
			ai.run(RESNET_MODEL, { image }),
			new Promise<never>((_, reject) => setTimeout(() => reject(new Error('AI tagging timed out')), AI_TIMEOUT_MS)),
		]);
		return Array.isArray(result) ? tagsFromPredictions(result as Prediction[]) : none;
	} catch (error) {
		console.error('AI tagging failed', error);
		return none;
	}
}

/** Merges tag lists in priority order, dropping case-insensitive duplicates. */
export function mergeTags(...lists: (string | null | undefined)[][]): string[] {
	const seen = new Set<string>();
	const merged: string[] = [];
	for (const tag of lists.flat()) {
		const trimmed = tag?.trim();
		if (!trimmed || seen.has(trimmed.toLowerCase())) continue;
		seen.add(trimmed.toLowerCase());
		merged.push(trimmed);
	}
	return merged.slice(0, 20);
}

function round(value: number): number {
	return Math.round(value * 1000) / 1000;
}
