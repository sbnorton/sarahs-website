/**
 * The password-protected shop: a price list that is only shown to visitors who have the shop
 * password. Prices live in D1 (not in the public repo) and are edited from the admin page.
 */

export const SHOP_SECTIONS = ['shoots', 'prints', 'other'] as const;
export type ShopSection = (typeof SHOP_SECTIONS)[number];

export interface ShopItem {
	id: string;
	section: ShopSection;
	title: string;
	description: string;
	/** Whole Norwegian kroner. `null` means "price on request". */
	priceNok: number | null;
	/** Short qualifier shown with the price, e.g. "from" or "per hour". */
	priceNote: string;
}

export const MAX_SHOP_ITEMS = 100;
export const SHOP_SESSION_COOKIE = 'shop_session';
export const SHOP_SESSION_MAX_AGE = 30 * 24 * 60 * 60;

export function parseShopItems(body: unknown): ShopItem[] | null {
	if (!body || typeof body !== 'object' || !Array.isArray((body as { items?: unknown }).items)) return null;
	const items = (body as { items: unknown[] }).items;
	if (items.length > MAX_SHOP_ITEMS) return null;

	const parsed: ShopItem[] = [];
	for (const raw of items) {
		if (!raw || typeof raw !== 'object') return null;
		const item = raw as Record<string, unknown>;
		const section = item.section;
		const title = typeof item.title === 'string' ? item.title.trim() : '';
		const description = typeof item.description === 'string' ? item.description.trim() : '';
		const priceNote = typeof item.priceNote === 'string' ? item.priceNote.trim() : '';
		const priceNok = item.priceNok;

		if (!SHOP_SECTIONS.includes(section as ShopSection)) return null;
		if (!title || title.length > 120 || description.length > 1000 || priceNote.length > 40) return null;
		if (priceNok !== null && (!Number.isInteger(priceNok) || (priceNok as number) < 0 || (priceNok as number) > 10_000_000)) return null;

		parsed.push({
			id: typeof item.id === 'string' && /^[\w-]{1,64}$/.test(item.id) ? item.id : crypto.randomUUID(),
			section: section as ShopSection,
			title,
			description,
			priceNok: priceNok as number | null,
			priceNote,
		});
	}
	return parsed;
}

export async function listShopItems(db: D1Database): Promise<ShopItem[]> {
	const { results } = await db
		.prepare('SELECT id, section, title, description, price_nok, price_note FROM shop_items ORDER BY section, sort_order')
		.all<{ id: string; section: ShopSection; title: string; description: string; price_nok: number | null; price_note: string }>();
	return results.map((row) => ({
		id: row.id,
		section: row.section,
		title: row.title,
		description: row.description,
		priceNok: row.price_nok,
		priceNote: row.price_note,
	}));
}

export async function replaceShopItems(db: D1Database, items: ShopItem[]): Promise<void> {
	const insert = db.prepare(
		'INSERT INTO shop_items (id, section, title, description, price_nok, price_note, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)',
	);
	await db.batch([
		db.prepare('DELETE FROM shop_items'),
		...items.map((item, index) => insert.bind(item.id, item.section, item.title, item.description, item.priceNok, item.priceNote, index)),
	]);
}

/** Constant-time password check (hashing first makes both inputs the same length). */
export async function passwordMatches(candidate: string, password: string): Promise<boolean> {
	const encoder = new TextEncoder();
	const [a, b] = await Promise.all([
		crypto.subtle.digest('SHA-256', encoder.encode(candidate)),
		crypto.subtle.digest('SHA-256', encoder.encode(password)),
	]);
	return crypto.subtle.timingSafeEqual(a, b);
}

/**
 * A session is `<expiry>.<signature>`, signed with the shop password itself, so changing the
 * password logs everyone out.
 */
export async function createShopSession(password: string, now = Date.now()): Promise<string> {
	const expires = Math.floor(now / 1000) + SHOP_SESSION_MAX_AGE;
	return `${expires}.${await sign(password, String(expires))}`;
}

export async function verifyShopSession(session: string | null, password: string, now = Date.now()): Promise<boolean> {
	if (!session) return false;
	const [expires, signature] = session.split('.');
	if (!/^\d+$/.test(expires ?? '') || !signature) return false;
	if (Number(expires) <= Math.floor(now / 1000)) return false;
	const expected = await sign(password, expires);
	const encoder = new TextEncoder();
	const [a, b] = [encoder.encode(expected), encoder.encode(signature)];
	return a.byteLength === b.byteLength && crypto.subtle.timingSafeEqual(a, b);
}

export function sessionCookie(value: string, maxAge = SHOP_SESSION_MAX_AGE): string {
	return `${SHOP_SESSION_COOKIE}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;
}

export function readCookie(request: Request, name: string): string | null {
	const header = request.headers.get('Cookie');
	if (!header) return null;
	for (const part of header.split(';')) {
		const [key, ...rest] = part.trim().split('=');
		if (key === name) return rest.join('=');
	}
	return null;
}

async function sign(secret: string, message: string): Promise<string> {
	const encoder = new TextEncoder();
	const key = await crypto.subtle.importKey('raw', encoder.encode(`shop-session:${secret}`), { name: 'HMAC', hash: 'SHA-256' }, false, [
		'sign',
	]);
	const signature = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(message)));
	return btoa(String.fromCharCode(...signature))
		.replace(/\+/g, '-')
		.replace(/\//g, '_')
		.replace(/=+$/, '');
}
