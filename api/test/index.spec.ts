import { env, createExecutionContext, waitOnExecutionContext, SELF } from 'cloudflare:test';
import { afterEach, beforeAll, describe, it, expect, vi } from 'vitest';
import worker from '../src/index';
import { clearAccessKeyCache, verifyAccessJwt } from '../src/access';
import { buildContactEmail, parseContactInput } from '../src/contact';
import { colorName, hexToHsl, mergeTags, parsePalette, tagsFromPredictions } from '../src/photoAnalysis';

// For now, you'll need to do something like this to get a correctly-typed
// `Request` to pass to `worker.fetch()`.
const IncomingRequest = Request<unknown, IncomingRequestCfProperties>;
const issuer = 'https://test-team.cloudflareaccess.com';
const accessConfig = { teamDomain: 'test-team', audience: 'test-aud' };

let keyPair: CryptoKeyPair;
let publicJwk: JsonWebKey & { kid: string };

function base64Url(bytes: Uint8Array | ArrayBuffer): string {
	const binary = String.fromCharCode(...new Uint8Array(bytes));
	return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function signJwt(claims: Record<string, unknown>, signingKey = keyPair.privateKey): Promise<string> {
	const encode = (value: object) => base64Url(new TextEncoder().encode(JSON.stringify(value)));
	const now = Math.floor(Date.now() / 1000);
	const unsigned = `${encode({ alg: 'RS256', kid: publicJwk.kid })}.${encode({
		iss: issuer,
		aud: ['test-aud'],
		email: 'admin@example.com',
		exp: now + 600,
		nbf: now - 10,
		...claims,
	})}`;
	const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', signingKey, new TextEncoder().encode(unsigned));
	return `${unsigned}.${base64Url(signature)}`;
}

async function adminHeaders(claims: Record<string, unknown> = {}): Promise<Record<string, string>> {
	return { 'Cf-Access-Jwt-Assertion': await signJwt(claims) };
}

const fetchTestKeys = async () => [publicJwk];

beforeAll(async () => {
	keyPair = (await crypto.subtle.generateKey(
		{ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
		true,
		['sign', 'verify'],
	)) as CryptoKeyPair;
	publicJwk = { ...((await crypto.subtle.exportKey('jwk', keyPair.publicKey)) as JsonWebKey), kid: 'test-key' };

	const realFetch = globalThis.fetch;
	vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
		const url = input instanceof Request ? input.url : String(input);
		if (url === `${issuer}/cdn-cgi/access/certs`) return Response.json({ keys: [publicJwk] });
		return realFetch(input, init);
	});
});

afterEach(() => clearAccessKeyCache());

describe('Photography API', () => {
	describe('contact validation', () => {
		it('trims valid contact input', () => {
			expect(
				parseContactInput({
					name: ' Sarah ',
					email: ' visitor@example.com ',
					message: ' Hello ',
					website: '',
					turnstileToken: 'token',
				}),
			).toEqual({
				valid: true,
				value: { name: 'Sarah', email: 'visitor@example.com', message: 'Hello', website: '', turnstileToken: 'token' },
			});
		});

		it('rejects invalid email and oversized messages', () => {
			expect(parseContactInput({ name: 'Sarah', email: 'invalid', message: 'Hello', website: '', turnstileToken: 'token' }).valid).toBe(
				false,
			);
			expect(
				parseContactInput({ name: 'Sarah', email: 'visitor@example.com', message: 'x'.repeat(2001), website: '', turnstileToken: 'token' })
					.valid,
			).toBe(false);
		});

		it('builds an email whose Reply-To is the visitor', () => {
			const raw = buildContactEmail(
				{ name: 'Test', email: 'visitor@example.com', message: 'Hello there', website: '', turnstileToken: 'token' },
				'form@example.org',
				'owner@example.org',
			);
			expect(raw).toMatch(/^Reply-To: <visitor@example\.com>\r?$/m);
			expect(raw).toContain('Hello there');
		});

		it('marks honeypot submissions without validating their other fields', () => {
			expect(parseContactInput({ name: '', email: '', message: '', website: 'bot', turnstileToken: '' })).toEqual({
				valid: true,
				value: { name: '', email: '', message: '', website: 'bot', turnstileToken: '' },
			});
		});
	});

	beforeAll(async () => {
		await env.photography_metadata.prepare('DROP TABLE IF EXISTS photos').run();
		await env.photography_metadata
			.prepare(
				`
			CREATE TABLE IF NOT EXISTS photos (
				id TEXT PRIMARY KEY,
				key TEXT NOT NULL UNIQUE,
				title TEXT NOT NULL,
				alt TEXT,
				width INTEGER,
				height INTEGER,
				tags TEXT NOT NULL DEFAULT '[]',
				status TEXT NOT NULL DEFAULT 'pending',
				dominant_color TEXT,
				hue INTEGER,
				saturation REAL,
				lightness REAL,
				palette TEXT NOT NULL DEFAULT '[]',
				created_at TEXT NOT NULL DEFAULT (datetime('now'))
			)
		`,
			)
			.run();
	});

	it('returns 404 for the API root (unit style)', async () => {
		const request = new IncomingRequest('http://example.com');
		// Create an empty context to pass to `worker.fetch()`.
		const ctx = createExecutionContext();
		const response = await worker.fetch(request, env, ctx);
		// Wait for all `Promise`s passed to `ctx.waitUntil()` to settle before running test assertions
		await waitOnExecutionContext(ctx);
		expect(response.status).toBe(404);
		expect(await response.json()).toEqual({ error: 'Not found' });
	});

	it('returns 404 for the API root (integration style)', async () => {
		const response = await SELF.fetch('https://example.com');
		expect(response.status).toBe(404);
		expect(await response.json()).toEqual({ error: 'Not found' });
	});

	it('returns 404 for unknown routes', async () => {
		const response = await SELF.fetch('https://example.com/not-a-route');

		expect(response.status).toBe(404);
		expect(await response.json()).toEqual({ error: 'Not found' });
	});

	it('returns ready photos with CORS headers', async () => {
		await env.PHOTOS_BUCKET.put('photos/photo.jpg', 'test image');
		await env.photography_metadata
			.prepare("INSERT INTO photos (id, key, title, status) VALUES ('photo-1', 'photos/photo.jpg', 'Photo', 'ready')")
			.run();

		const response = await SELF.fetch('https://example.com/photos', {
			headers: { Origin: 'http://localhost:4321' },
		});

		expect(response.status).toBe(200);
		expect(response.headers.get('Access-Control-Allow-Origin')).toBe('http://localhost:4321');
		expect(await response.json()).toEqual([
			{
				id: 'photo-1',
				key: 'photos/photo.jpg',
				title: 'Photo',
				alt: null,
				width: null,
				height: null,
				status: 'ready',
				tags: [],
				dominant_color: null,
				palette: [],
			},
		]);
	});

	it('retrieves a published photo by ID and hides unpublished photos', async () => {
		await env.PHOTOS_BUCKET.put('photos/by-id.jpg', 'test image');
		await env.photography_metadata
			.prepare(
				"INSERT INTO photos (id, key, title, status, tags) VALUES ('photo-by-id', 'photos/by-id.jpg', 'By ID', 'ready', '[\"travel\"]')",
			)
			.run();
		await env.photography_metadata
			.prepare("INSERT INTO photos (id, key, title, status) VALUES ('photo-hidden', 'photos/hidden.jpg', 'Hidden', 'pending')")
			.run();

		const publishedResponse = await SELF.fetch('https://example.com/photos/photo-by-id');
		expect(publishedResponse.status).toBe(200);
		expect(await publishedResponse.json()).toMatchObject({
			id: 'photo-by-id',
			title: 'By ID',
			tags: ['travel'],
			status: 'ready',
		});

		const hiddenResponse = await SELF.fetch('https://example.com/photos/photo-hidden');
		expect(hiddenResponse.status).toBe(404);
	});

	it('filters published photos by tag case-insensitively', async () => {
		await env.PHOTOS_BUCKET.put('photos/tagged.jpg', 'test image');
		await env.photography_metadata
			.prepare(
				"INSERT INTO photos (id, key, title, status, tags) VALUES ('photo-tagged', 'photos/tagged.jpg', 'Tagged', 'ready', '[\"Landscape\", \"travel\"]')",
			)
			.run();

		const response = await SELF.fetch('https://example.com/photos?tag=landscape');

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual([
			expect.objectContaining({
				id: 'photo-tagged',
				tags: ['Landscape', 'travel'],
			}),
		]);
	});

	it('updates validated photo metadata with authentication', async () => {
		const response = await SELF.fetch('https://example.com/api/admin/photos/photo-1', {
			method: 'PATCH',
			headers: {
				...(await adminHeaders()),
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({ title: 'Updated photo', tags: ['nature', 'evening'], width: 1200 }),
		});

		expect(response.status).toBe(200);
		expect(await response.json()).toMatchObject({
			id: 'photo-1',
			title: 'Updated photo',
			tags: ['nature', 'evening'],
			width: 1200,
		});

		const invalidResponse = await SELF.fetch('https://example.com/api/admin/photos/photo-1', {
			method: 'PATCH',
			headers: {
				...(await adminHeaders()),
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({ title: '' }),
		});

		expect(invalidResponse.status).toBe(400);
	});

	it('deletes a photo record with authentication', async () => {
		await env.photography_metadata
			.prepare("INSERT INTO photos (id, key, title, status) VALUES ('photo-to-delete', 'photos/to-delete.jpg', 'Delete me', 'ready')")
			.run();

		const response = await SELF.fetch('https://example.com/api/admin/photos/photo-to-delete', {
			method: 'DELETE',
			headers: await adminHeaders(),
		});

		expect(response.status).toBe(204);
		expect(await env.photography_metadata.prepare("SELECT id FROM photos WHERE id = 'photo-to-delete'").first()).toBeNull();
	});

	it('handles CORS preflight requests', async () => {
		const response = await SELF.fetch('https://example.com/photos', {
			method: 'OPTIONS',
			headers: { Origin: 'http://localhost:4321' },
		});

		expect(response.status).toBe(200);
		expect(response.headers.get('Access-Control-Allow-Methods')).toBe('GET, POST, PUT, PATCH, DELETE, OPTIONS');
		expect(response.headers.get('Access-Control-Allow-Headers')).toBe('Content-Type');
	});

	it('no longer accepts uploads on the public photos route', async () => {
		const response = await SELF.fetch('https://example.com/photos', { method: 'POST', body: new FormData() });
		expect(response.status).toBe(405);
	});

	it('reports an admin session only with a valid Access login', async () => {
		expect((await SELF.fetch('https://example.com/api/admin/me')).status).toBe(401);
		const response = await SELF.fetch('https://example.com/api/admin/me', { headers: await adminHeaders() });
		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ loggedIn: true });
	});

	it('rejects admin requests without a valid Access login', async () => {
		const missing = await SELF.fetch('https://example.com/api/admin/photos', { method: 'POST', body: new FormData() });
		expect(missing.status).toBe(401);

		const forged = await SELF.fetch('https://example.com/api/admin/photos', {
			method: 'POST',
			headers: { 'Cf-Access-Jwt-Assertion': 'not.a.jwt' },
			body: new FormData(),
		});
		expect(forged.status).toBe(401);

		const otherUser = await SELF.fetch('https://example.com/admin/photos', {
			method: 'POST',
			headers: await adminHeaders({ email: 'someone@example.com' }),
			body: new FormData(),
		});
		expect(otherUser.status).toBe(403);
	});

	it('rejects unsupported upload file types', async () => {
		const formData = new FormData();
		formData.set('file', new File(['text'], 'notes.txt', { type: 'text/plain' }));

		const response = await SELF.fetch('https://example.com/api/admin/photos', {
			method: 'POST',
			headers: await adminHeaders(),
			body: formData,
		});

		expect(response.status).toBe(400);
		expect(await response.json()).toEqual({
			error: 'Only JPG, JPEG, and PNG files are supported',
		});
	});

	it('uploads an authenticated photo to R2 and D1', async () => {
		const formData = new FormData();
		formData.set('file', new File(['image bytes'], 'new-photo.jpg', { type: 'image/jpeg' }));
		formData.set('title', 'New photo');
		formData.set('alt', 'A new photo');
		formData.set('tags', 'landscape, evening');
		formData.set('width', '1200');
		formData.set('height', '800');

		const response = await SELF.fetch('https://example.com/api/admin/photos', {
			method: 'POST',
			headers: await adminHeaders(),
			body: formData,
		});

		expect(response.status).toBe(201);
		const uploadedPhoto = (await response.json()) as { key: string };
		expect(uploadedPhoto).toMatchObject({
			title: 'New photo',
			alt: 'A new photo',
			tags: ['landscape', 'evening'],
			status: 'ready',
		});
		expect(uploadedPhoto.key).toMatch(/^photos\/new-photo(?:-[a-f0-9]{8})?\.jpg$/);
		const rows = await env.photography_metadata.prepare("SELECT key, status, tags FROM photos WHERE title = 'New photo'").all();
		expect(rows.results).toHaveLength(1);
		expect(rows.results[0]).toMatchObject({ status: 'ready', tags: '["landscape","evening"]' });

		const photosResponse = await SELF.fetch('https://example.com/photos');
		expect(await photosResponse.json()).toContainEqual(
			expect.objectContaining({
				title: 'New photo',
				tags: ['landscape', 'evening'],
			}),
		);
	});

	it('rate limits contact submissions per IP', async () => {
		const send = () =>
			SELF.fetch('https://example.com/api/contact', {
				method: 'POST',
				headers: { 'CF-Connecting-IP': '203.0.113.7', 'Content-Type': 'application/json' },
				body: '{}',
			});
		const statuses = [];
		for (let attempt = 0; attempt < 6; attempt++) statuses.push((await send()).status);
		expect(statuses.slice(0, 5)).toEqual([400, 400, 400, 400, 400]);
		expect(statuses[5]).toBe(429);
	});

	describe('shop', () => {
		beforeAll(async () => {
			await env.photography_metadata.prepare('DROP TABLE IF EXISTS shop_items').run();
			await env.photography_metadata
				.prepare(
					`CREATE TABLE shop_items (
						id TEXT PRIMARY KEY, section TEXT NOT NULL, title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
						price_nok INTEGER, price_note TEXT NOT NULL DEFAULT '', sort_order INTEGER NOT NULL DEFAULT 0,
						updated_at TEXT NOT NULL DEFAULT (datetime('now'))
					)`,
				)
				.run();
		});

		const unlock = (password: string, ip = '198.51.100.1') =>
			SELF.fetch('https://example.com/api/shop/unlock', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip },
				body: JSON.stringify({ password }),
			});

		it('hides the price list until the right password is given', async () => {
			expect((await SELF.fetch('https://example.com/api/shop')).status).toBe(401);
			expect((await unlock('wrong')).status).toBe(401);

			const unlocked = await unlock('test-shop-password');
			expect(unlocked.status).toBe(200);
			const cookie = unlocked.headers.get('Set-Cookie') ?? '';
			expect(cookie).toMatch(/^shop_session=\d+\.[\w-]+; Path=\/; Max-Age=2592000; HttpOnly; Secure; SameSite=Strict$/);

			const shop = await SELF.fetch('https://example.com/api/shop', { headers: { Cookie: cookie.split(';')[0] } });
			expect(shop.status).toBe(200);
			expect(shop.headers.get('Cache-Control')).toBe('no-store');
			expect(await shop.json()).toEqual({ items: [] });

			const forged = await SELF.fetch('https://example.com/api/shop', { headers: { Cookie: 'shop_session=9999999999.forged' } });
			expect(forged.status).toBe(401);
		});

		it('lets the admin edit the price list', async () => {
			const put = (body: unknown, headers: Record<string, string> = {}) =>
				SELF.fetch('https://example.com/api/admin/shop', {
					method: 'PUT',
					headers: { 'Content-Type': 'application/json', ...headers },
					body: JSON.stringify(body),
				});

			expect((await put({ items: [] })).status).toBe(401);
			const admin = await adminHeaders();
			expect((await put({ items: [{ section: 'shoots', title: 'Portrait', priceNok: 12.5, priceNote: '' }] }, admin)).status).toBe(400);
			expect((await put({ items: [{ section: 'weddings', title: 'X', priceNok: null, priceNote: '' }] }, admin)).status).toBe(400);

			const items = [
				{ section: 'shoots', title: 'Portrait session', description: '1 hour, 10 edited photos', priceNok: 2500, priceNote: 'from' },
				{ section: 'prints', title: 'A3 print', description: '', priceNok: 600, priceNote: 'per print' },
				{ section: 'other', title: 'Drone shots', description: 'Ask me!', priceNok: null, priceNote: '' },
			];
			const saved = await put({ items }, admin);
			expect(saved.status).toBe(200);

			const cookie = ((await unlock('test-shop-password', '198.51.100.2')).headers.get('Set-Cookie') ?? '').split(';')[0];
			const shop = (await (await SELF.fetch('https://example.com/api/shop', { headers: { Cookie: cookie } })).json()) as {
				items: { title: string; priceNok: number | null }[];
			};
			expect(shop.items.map((item) => [item.title, item.priceNok])).toEqual([
				['Drone shots', null],
				['A3 print', 600],
				['Portrait session', 2500],
			]);
		});

		it('rate limits password attempts per IP', async () => {
			const statuses = [];
			for (let attempt = 0; attempt < 6; attempt++) statuses.push((await unlock('guess', '198.51.100.99')).status);
			expect(statuses).toEqual([401, 401, 401, 401, 401, 429]);
		});
	});

	it('stores the measured colors and a color tag with an upload', async () => {
		const formData = new FormData();
		formData.set('file', new File(['image bytes'], 'fjord.jpg', { type: 'image/jpeg' }));
		formData.set('title', 'Fjord');
		formData.set('tags', 'Landscape');
		formData.set(
			'palette',
			JSON.stringify([
				{ color: '#f0f0f0', share: 0.3 },
				{ color: '#1E4D8C', share: 0.6 },
				{ color: 'not-a-color', share: 0.1 },
			]),
		);

		const response = await SELF.fetch('https://example.com/api/admin/photos', {
			method: 'POST',
			headers: await adminHeaders(),
			body: formData,
		});
		expect(response.status).toBe(201);
		expect(await response.json()).toMatchObject({
			dominant_color: '#1e4d8c',
			palette: [
				{ color: '#1e4d8c', share: 0.6 },
				{ color: '#f0f0f0', share: 0.3 },
			],
			tags: ['Landscape', 'blue'],
		});

		const row = await env.photography_metadata
			.prepare("SELECT dominant_color, hue, saturation, lightness, palette FROM photos WHERE title = 'Fjord'")
			.first();
		expect(row).toMatchObject({
			dominant_color: '#1e4d8c',
			hue: 214,
			palette: '[{"color":"#1e4d8c","share":0.6},{"color":"#f0f0f0","share":0.3}]',
		});
	});

	describe('photo analysis', () => {
		it('names colors', () => {
			expect(['#1e4d8c', '#0a0a0a', '#f5f5f5', '#808080', '#5c3a1e', '#2e8b57', '#d4a017'].map(colorName)).toEqual([
				'blue',
				'black',
				'white',
				'grey',
				'brown',
				'green',
				'yellow',
			]);
			expect(hexToHsl('#ff0000')).toEqual({ hue: 0, saturation: 1, lightness: 0.5 });
		});

		it('turns ResNet labels into tags and a gallery category', () => {
			expect(
				tagsFromPredictions([
					{ label: 'ALP', score: 0.4 },
					{ label: 'valley, vale', score: 0.2 },
					{ label: 'ski', score: 0.05 },
				]),
			).toEqual({ category: 'Landscape', tags: ['alp'] });
			expect(tagsFromPredictions([{ label: 'tabby, tabby cat', score: 0.7 }])).toEqual({ category: 'Animals', tags: ['tabby'] });
			expect(tagsFromPredictions([{ label: 'head cabbage', score: 0.9 }]).category).toBeNull();
			expect(tagsFromPredictions([{ label: 'barbershop', score: 0.5 }]).category).toBe('City');
			// Real ResNet output for the wrestling photo in the gallery.
			expect(
				tagsFromPredictions([
					{ label: 'STAGE', score: 0.61 },
					{ label: 'CAROUSEL', score: 0.15 },
					{ label: 'BALLPLAYER', score: 0.15 },
				]),
			).toEqual({ category: 'Events', tags: ['stage'] });
		});

		it('validates palettes and merges tags without duplicates', () => {
			expect(parsePalette('["#ABCDEF", "red", 3]')).toEqual([{ color: '#abcdef', share: 0 }]);
			expect(parsePalette('[{"color":"#000000","share":0.2},{"color":"#ffffff","share":5}]')).toEqual([
				{ color: '#ffffff', share: 1 },
				{ color: '#000000', share: 0.2 },
			]);
			expect(parsePalette('nope')).toEqual([]);
			expect(mergeTags(['Landscape', 'evening'], ['landscape', null], ['alp'])).toEqual(['Landscape', 'evening', 'alp']);
		});
	});

	describe('Access JWT verification', () => {
		it('accepts a valid token and returns the email', async () => {
			expect(await verifyAccessJwt(await signJwt({}), accessConfig, fetchTestKeys)).toEqual({ email: 'admin@example.com' });
		});

		it('rejects wrong audience, wrong issuer, expired tokens, and bad signatures', async () => {
			const now = Math.floor(Date.now() / 1000);
			expect(await verifyAccessJwt(await signJwt({ aud: ['other-app'] }), accessConfig, fetchTestKeys)).toBeNull();
			expect(await verifyAccessJwt(await signJwt({ iss: 'https://evil.cloudflareaccess.com' }), accessConfig, fetchTestKeys)).toBeNull();
			expect(await verifyAccessJwt(await signJwt({ exp: now - 1 }), accessConfig, fetchTestKeys)).toBeNull();

			const otherKeys = (await crypto.subtle.generateKey(
				{ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
				false,
				['sign', 'verify'],
			)) as CryptoKeyPair;
			expect(await verifyAccessJwt(await signJwt({}, otherKeys.privateKey), accessConfig, fetchTestKeys)).toBeNull();
		});
	});
});
