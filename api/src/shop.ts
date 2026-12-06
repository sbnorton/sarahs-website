/**
 * The password-protected shop: a price list that is only shown to visitors who have the shop
 * password. The items themselves are in shopItems.ts; change them there and deploy the Worker.
 */

export const SHOP_SECTIONS = ['shoots', 'prints', 'other'] as const;
export type ShopSection = (typeof SHOP_SECTIONS)[number];

/** Text in English, and optionally Norwegian (bokmål) and Japanese. Missing ones show the English. */
export interface LocalizedText {
	en: string;
	nb?: string;
	ja?: string;
}

export interface ShopItem {
	/** Unique and stable, e.g. "portrait-session". */
	id: string;
	section: ShopSection;
	title: LocalizedText;
	description?: LocalizedText;
	/** Whole Norwegian kroner. `null` means "price on request". */
	priceNok: number | null;
	/** Short qualifier shown with the price, e.g. "from" or "per hour". */
	priceNote?: LocalizedText;
}

export const SHOP_SESSION_COOKIE = 'shop_session';
export const SHOP_SESSION_MAX_AGE = 30 * 24 * 60 * 60;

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
