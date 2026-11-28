/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Bind resources to your worker in `wrangler.jsonc`. After adding bindings, a type definition for the
 * `Env` object can be regenerated with `npm run cf-typegen`.
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */
import { EmailMessage } from 'cloudflare:email';
import { createMimeMessage } from 'mimetext';
import { verifyAccessJwt, type AccessIdentity } from './access';
import { parseContactInput } from './contact';
import { colorName, hexToHsl, mergeTags, parsePalette, suggestTags } from './photoAnalysis';
import {
	SHOP_SESSION_COOKIE,
	createShopSession,
	listShopItems,
	parseShopItems,
	passwordMatches,
	readCookie,
	replaceShopItems,
	sessionCookie,
	verifyShopSession,
} from './shop';

export default {
	async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		const url = new URL(request.url);
		const origin = request.headers.get('Origin');
		const allowedOrigin = origin && allowedOrigins(env).has(origin) ? origin : null;
		// The API is served both on workers.dev and on the site under /api/*.
		const path = url.pathname.replace(/^\/api(?=\/|$)/, '') || '/';

		if (path === '/contact') {
			if (origin && !allowedOrigin) {
				return Response.json({ error: 'Origin not allowed' }, { status: 403 });
			}
			if (request.method === 'OPTIONS') {
				return new Response(null, { headers: corsHeaders(allowedOrigin) });
			}
			if (request.method !== 'POST') {
				return Response.json({ error: 'Method not allowed' }, { status: 405, headers: corsHeaders(allowedOrigin) });
			}
			if (!(await withinRateLimit(env.CONTACT_RATE_LIMITER, request, 'contact'))) {
				return tooManyRequests(allowedOrigin);
			}
			return sendContact(request, env, allowedOrigin);
		}

		if (path === '/photos') {
			if (request.method === 'OPTIONS') {
				return new Response(null, { headers: corsHeaders(allowedOrigin) });
			}
			if (request.method !== 'GET') {
				return Response.json({ error: 'Method not allowed' }, { status: 405, headers: corsHeaders(allowedOrigin) });
			}
			return listPhotos(url, env, ctx, allowedOrigin);
		}

		const photoId = photoIdFromPath(path, '/photos/');
		if (photoId) {
			if (request.method === 'OPTIONS') {
				return new Response(null, { headers: corsHeaders(allowedOrigin) });
			}
			if (request.method === 'GET') {
				return getPhoto(photoId, env, allowedOrigin);
			}
			return Response.json({ error: 'Method not allowed' }, { status: 405, headers: corsHeaders(allowedOrigin) });
		}

		if (path === '/shop' || path.startsWith('/shop/')) {
			return handleShop(request, path, env, allowedOrigin);
		}

		if (path.startsWith('/admin/')) {
			return handleAdmin(request, url, path, env, ctx, allowedOrigin);
		}

		return Response.json({ error: 'Not found' }, { status: 404, headers: corsHeaders(allowedOrigin) });
	},
} satisfies ExportedHandler<Env>;

async function handleAdmin(
	request: Request,
	url: URL,
	path: string,
	env: Env,
	ctx: ExecutionContext,
	origin: string | null,
): Promise<Response> {
	if (request.method === 'OPTIONS') {
		return new Response(null, { headers: corsHeaders(origin) });
	}

	// Limit every admin request per IP, so failed sign-in attempts can't be retried endlessly.
	if (!(await withinRateLimit(env.ADMIN_RATE_LIMITER, request, 'admin'))) {
		return tooManyRequests(origin);
	}

	const authResponse = await requireAdmin(request, url, env, origin);
	if (authResponse) {
		return authResponse;
	}

	// Any successful change to photos clears the cached gallery list in this data center.
	const response = await handleAdminRoute(request, path, env, origin);
	if (request.method !== 'GET' && response.ok) {
		ctx.waitUntil(purgePhotoListCache(url));
	}
	return response;
}

async function handleAdminRoute(request: Request, path: string, env: Env, origin: string | null): Promise<Response> {
	if (path === '/admin/shop') {
		if (request.method === 'GET') {
			return Response.json({ items: await listShopItems(env.photography_metadata) }, { headers: corsHeaders(origin) });
		}
		if (request.method === 'PUT') {
			let body: unknown;
			try {
				body = await request.json();
			} catch {
				return Response.json({ error: 'Request body must be valid JSON' }, { status: 400, headers: corsHeaders(origin) });
			}
			const items = parseShopItems(body);
			if (!items) {
				return Response.json(
					{ error: 'Each item needs a section, a title (max 120 characters) and a whole-kroner price or none' },
					{ status: 400, headers: corsHeaders(origin) },
				);
			}
			await replaceShopItems(env.photography_metadata, items);
			return Response.json({ items }, { headers: corsHeaders(origin) });
		}
		return Response.json({ error: 'Method not allowed' }, { status: 405, headers: corsHeaders(origin) });
	}

	if (path === '/admin/photos') {
		if (request.method === 'POST') return uploadPhoto(request, env, origin);
		return Response.json({ error: 'Method not allowed' }, { status: 405, headers: corsHeaders(origin) });
	}

	const photoId = photoIdFromPath(path, '/admin/photos/');
	if (photoId) {
		if (request.method === 'PATCH') return updatePhoto(photoId, request, env, origin);
		if (request.method === 'DELETE') return deletePhoto(photoId, env, origin);
		return Response.json({ error: 'Method not allowed' }, { status: 405, headers: corsHeaders(origin) });
	}

	return Response.json({ error: 'Not found' }, { status: 404, headers: corsHeaders(origin) });
}

// The gallery list is cached at the edge for 5 minutes and in browsers for 1 minute, so normal
// traffic (and floods of requests) rarely reach D1. The Cache API is a no-op on workers.dev.
const PHOTO_LIST_EDGE_TTL = 300;
const PHOTO_LIST_BROWSER_TTL = 60;

function photoListCacheKey(hostname: string): Request {
	return new Request(`https://${hostname}/api/photos`);
}

async function purgePhotoListCache(url: URL): Promise<void> {
	const apex = url.hostname.replace(/^www\./, '');
	await Promise.all([apex, `www.${apex}`].map((hostname) => caches.default.delete(photoListCacheKey(hostname))));
}

async function handleShop(request: Request, path: string, env: Env, origin: string | null): Promise<Response> {
	const headers = {
		...corsHeaders(origin),
		...(origin ? { 'Access-Control-Allow-Credentials': 'true' } : {}),
		'Cache-Control': 'no-store',
	};
	if (request.method === 'OPTIONS') return new Response(null, { headers });
	if (!env.SHOP_PASSWORD) {
		return Response.json({ error: 'The shop is not available right now' }, { status: 503, headers });
	}

	if (path === '/shop' && request.method === 'GET') {
		if (!(await verifyShopSession(readCookie(request, SHOP_SESSION_COOKIE), env.SHOP_PASSWORD))) {
			return Response.json({ error: 'Password required' }, { status: 401, headers });
		}
		return Response.json({ items: await listShopItems(env.photography_metadata) }, { headers });
	}

	if (path === '/shop/unlock' && request.method === 'POST') {
		// Few attempts per minute per IP, so the password can't be guessed by brute force.
		if (!(await withinRateLimit(env.SHOP_RATE_LIMITER, request, 'shop'))) return tooManyRequests(origin);
		let password = '';
		try {
			const body: unknown = await request.json();
			if (body && typeof body === 'object' && typeof (body as { password?: unknown }).password === 'string') {
				password = (body as { password: string }).password;
			}
		} catch {
			// Treated as a wrong password below.
		}
		if (!password || password.length > 200 || !(await passwordMatches(password, env.SHOP_PASSWORD))) {
			return Response.json({ error: 'Wrong password' }, { status: 401, headers });
		}
		return Response.json(
			{ ok: true },
			{ headers: { ...headers, 'Set-Cookie': sessionCookie(await createShopSession(env.SHOP_PASSWORD)) } },
		);
	}

	if (path === '/shop/lock' && request.method === 'POST') {
		return Response.json({ ok: true }, { headers: { ...headers, 'Set-Cookie': sessionCookie('', 0) } });
	}

	return Response.json({ error: 'Not found' }, { status: 404, headers });
}

async function listPhotos(url: URL, env: Env, ctx: ExecutionContext, origin: string | null): Promise<Response> {
	const requestedTag = url.searchParams.get('tag')?.trim().toLocaleLowerCase();
	const cacheKey = photoListCacheKey(url.hostname);

	let photos: unknown = null;
	if (!requestedTag) {
		const cached = await caches.default.match(cacheKey);
		if (cached) photos = await cached.json();
	}

	if (!photos) {
		// D1 is the source of truth: uploads verify the R2 object exists, and deletes remove both.
		const { results } = await env.photography_metadata
			.prepare(
				"SELECT id, key, title, alt, width, height, tags, status, dominant_color, palette FROM photos WHERE status = 'ready' ORDER BY created_at DESC",
			)
			.all();
		const allPhotos = results.map((photo) => ({ ...photo, tags: parseTags(photo.tags), palette: parseTags(photo.palette) }));
		photos = requestedTag ? allPhotos.filter((photo) => photo.tags.some((tag) => tag.toLocaleLowerCase() === requestedTag)) : allPhotos;

		if (!requestedTag) {
			ctx.waitUntil(
				caches.default.put(cacheKey, Response.json(photos, { headers: { 'Cache-Control': `public, max-age=${PHOTO_LIST_EDGE_TTL}` } })),
			);
		}
	}

	return Response.json(photos, {
		headers: { ...corsHeaders(origin), 'Cache-Control': `public, max-age=${PHOTO_LIST_BROWSER_TTL}` },
	});
}

function allowedOrigins(env: Env): Set<string> {
	const site = new URL(env.SITE_ORIGIN);
	const apex = site.hostname.replace(/^www\./, '');
	return new Set([`${site.protocol}//${apex}`, `${site.protocol}//www.${apex}`, 'http://localhost:4321']);
}

async function withinRateLimit(limiter: RateLimit, request: Request, scope: string): Promise<boolean> {
	const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
	const { success } = await limiter.limit({ key: `${scope}:${ip}` });
	return success;
}

function tooManyRequests(origin: string | null): Response {
	return Response.json(
		{ error: 'Too many requests. Please wait a minute and try again.' },
		{ status: 429, headers: { ...corsHeaders(origin), 'Retry-After': '60' } },
	);
}

async function sendContact(request: Request, env: Env, origin: string | null): Promise<Response> {
	try {
		const body: unknown = await request.json();
		const parsed = parseContactInput(body);
		if (!parsed.valid) {
			return Response.json({ error: parsed.error }, { status: 400, headers: corsHeaders(origin) });
		}
		if (parsed.value.website) {
			return Response.json({ ok: true }, { headers: corsHeaders(origin) });
		}

		if (!env.TURNSTILE_SECRET_KEY || !env.CONTACT_TO_EMAIL || !env.CONTACT_FROM_EMAIL) {
			console.error('Contact email configuration is incomplete');
			return Response.json({ error: 'Contact form is temporarily unavailable' }, { status: 503, headers: corsHeaders(origin) });
		}

		// TODO: Add IP-based rate limiting with a Cloudflare rate limiting or Durable Object binding.
		const turnstileResponse = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				secret: env.TURNSTILE_SECRET_KEY,
				response: parsed.value.turnstileToken,
				remoteip: request.headers.get('CF-Connecting-IP') ?? undefined,
			}),
		});
		const verification: unknown = await turnstileResponse.json();
		if (!turnstileResponse.ok || !isTurnstileSuccess(verification, allowedOrigins(env))) {
			return Response.json({ error: 'Spam protection failed. Please try again.' }, { status: 400, headers: corsHeaders(origin) });
		}

		const message = createMimeMessage();
		message.setSender(env.CONTACT_FROM_EMAIL);
		message.setRecipient(env.CONTACT_TO_EMAIL);
		message.setSubject('Portfolio contact form submission');
		message.setHeader('Reply-To', parsed.value.email);
		message.addMessage({
			contentType: 'text/plain',
			data: `Name: ${parsed.value.name}\nEmail: ${parsed.value.email}\n\n${parsed.value.message}`,
		});
		await env.CONTACT_EMAIL.send(new EmailMessage(env.CONTACT_FROM_EMAIL, env.CONTACT_TO_EMAIL, message.asRaw()));

		return Response.json({ ok: true }, { headers: corsHeaders(origin) });
	} catch (error) {
		if (error instanceof SyntaxError) {
			return Response.json({ error: 'Request body must be valid JSON' }, { status: 400, headers: corsHeaders(origin) });
		}
		console.error('Contact message failed', error);
		return Response.json({ error: 'Message could not be sent' }, { status: 500, headers: corsHeaders(origin) });
	}
}

function isTurnstileSuccess(value: unknown, origins: Set<string>): boolean {
	if (typeof value !== 'object' || value === null || !('success' in value) || value.success !== true) return false;
	// Reject tokens solved on another site that reuses the same public site key.
	const hostname = 'hostname' in value && typeof value.hostname === 'string' ? value.hostname : '';
	return [...origins].some((origin) => new URL(origin).hostname === hostname);
}

async function uploadPhoto(request: Request, env: Env, origin: string | null): Promise<Response> {
	try {
		const formData = await request.formData();
		const file = formData.get('file');
		if (!(file instanceof File)) {
			return Response.json({ error: 'A file is required' }, { status: 400, headers: corsHeaders(origin) });
		}

		if (!isSupportedImage(file)) {
			return Response.json({ error: 'Only JPG, JPEG, and PNG files are supported' }, { status: 400, headers: corsHeaders(origin) });
		}

		const maxFileSize = 25 * 1024 * 1024;
		if (file.size === 0 || file.size > maxFileSize) {
			return Response.json({ error: 'Image must be between 1 byte and 25 MB' }, { status: 400, headers: corsHeaders(origin) });
		}

		const title = textField(formData, 'title') || file.name;
		const alt = textField(formData, 'alt') || title;
		const manualTags = parseUploadTags(formData.get('tags'));
		// Colors are measured by the admin page (Workers can't afford to decode full photos on the free
		// plan's CPU budget); the Worker validates them and derives the stored values.
		const palette = parsePalette(formData.get('palette'));
		const dominantColor = palette[0] ?? null;
		const hsl = dominantColor ? hexToHsl(dominantColor) : null;
		const preview = formData.get('preview');
		const suggestion = await suggestTags(env.AI, preview instanceof File ? preview : null);
		const tags = mergeTags(manualTags, [suggestion.category], suggestion.tags, [dominantColor ? colorName(dominantColor) : null]);
		const width = numberField(formData, 'width');
		const height = numberField(formData, 'height');
		const id = crypto.randomUUID();
		const extension = extensionFor(file);
		const key = await photoKey(env.PHOTOS_BUCKET, title, extension);

		await env.PHOTOS_BUCKET.put(key, file.stream(), {
			httpMetadata: { contentType: file.type },
		});

		try {
			if (!(await env.PHOTOS_BUCKET.head(key))) {
				throw new Error(`R2 object was not found after upload: ${key}`);
			}

			await env.photography_metadata
				.prepare(
					`INSERT INTO photos (id, key, title, alt, width, height, tags, status, dominant_color, hue, saturation, lightness, palette)
					VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
				)
				.bind(
					id,
					key,
					title,
					alt,
					width,
					height,
					JSON.stringify(tags),
					'ready',
					dominantColor,
					hsl?.hue ?? null,
					hsl?.saturation ?? null,
					hsl?.lightness ?? null,
					JSON.stringify(palette),
				)
				.run();
		} catch (error) {
			await env.PHOTOS_BUCKET.delete(key);
			throw error;
		}

		return Response.json(
			{
				id,
				key,
				title,
				alt,
				width,
				height,
				tags,
				status: 'ready',
				dominant_color: dominantColor,
				palette,
				suggestedCategory: suggestion.category,
			},
			{ status: 201, headers: corsHeaders(origin) },
		);
	} catch (error) {
		console.error('Photo upload failed', error);
		return Response.json({ error: 'Photo upload failed' }, { status: 500, headers: corsHeaders(origin) });
	}
}

async function getPhoto(id: string, env: Env, origin: string | null): Promise<Response> {
	try {
		const photo = await env.photography_metadata
			.prepare(
				"SELECT id, key, title, alt, width, height, tags, status, dominant_color, palette FROM photos WHERE id = ? AND status = 'ready'",
			)
			.bind(id)
			.first();

		if (!photo || !(await env.PHOTOS_BUCKET.head(String(photo.key)))) {
			return Response.json({ error: 'Photo not found' }, { status: 404, headers: corsHeaders(origin) });
		}

		return Response.json({ ...photo, tags: parseTags(photo.tags), palette: parseTags(photo.palette) }, { headers: corsHeaders(origin) });
	} catch (error) {
		console.error('Photo retrieval failed', error);
		return Response.json({ error: 'Photo retrieval failed' }, { status: 500, headers: corsHeaders(origin) });
	}
}

async function updatePhoto(id: string, request: Request, env: Env, origin: string | null): Promise<Response> {
	try {
		const body: unknown = await request.json();
		const fields = photoUpdateFields(body);

		if (!fields) {
			return Response.json({ error: 'Request must contain valid photo metadata' }, { status: 400, headers: corsHeaders(origin) });
		}

		const existing = await env.photography_metadata.prepare('SELECT id FROM photos WHERE id = ?').bind(id).first();
		if (!existing) {
			return Response.json({ error: 'Photo not found' }, { status: 404, headers: corsHeaders(origin) });
		}

		const assignments = Object.keys(fields).map((field) => `${field} = ?`);
		const values = Object.values(fields);
		await env.photography_metadata
			.prepare(`UPDATE photos SET ${assignments.join(', ')} WHERE id = ?`)
			.bind(...values, id)
			.run();

		const updated = await env.photography_metadata
			.prepare('SELECT id, key, title, alt, width, height, tags, status, dominant_color, palette FROM photos WHERE id = ?')
			.bind(id)
			.first();

		return Response.json(
			{ ...updated, tags: parseTags(updated?.tags), palette: parseTags(updated?.palette) },
			{ headers: corsHeaders(origin) },
		);
	} catch (error) {
		if (error instanceof SyntaxError) {
			return Response.json({ error: 'Request body must be valid JSON' }, { status: 400, headers: corsHeaders(origin) });
		}

		console.error('Photo update failed', error);
		return Response.json({ error: 'Photo update failed' }, { status: 500, headers: corsHeaders(origin) });
	}
}

async function deletePhoto(id: string, env: Env, origin: string | null): Promise<Response> {
	try {
		const photo = await env.photography_metadata.prepare('SELECT key FROM photos WHERE id = ?').bind(id).first<{ key: string }>();
		if (!photo) {
			return Response.json({ error: 'Photo not found' }, { status: 404, headers: corsHeaders(origin) });
		}

		await env.photography_metadata.prepare('DELETE FROM photos WHERE id = ?').bind(id).run();
		await env.PHOTOS_BUCKET.delete(photo.key);

		return new Response(null, { status: 204, headers: corsHeaders(origin) });
	} catch (error) {
		console.error('Photo deletion failed', error);
		return Response.json({ error: 'Photo deletion failed' }, { status: 500, headers: corsHeaders(origin) });
	}
}

function photoIdFromPath(path: string, prefix: string): string | null {
	if (!path.startsWith(prefix)) return null;
	const id = path.slice(prefix.length);
	return id && !id.includes('/') ? decodeURIComponent(id) : null;
}

function photoUpdateFields(body: unknown): Record<string, string | number | null> | null {
	if (!body || typeof body !== 'object' || Array.isArray(body)) {
		return null;
	}

	const input = body as Record<string, unknown>;
	const fields: Record<string, string | number | null> = {};

	if ('title' in input) {
		if (typeof input.title !== 'string' || !input.title.trim()) return null;
		fields.title = input.title.trim();
	}

	if ('alt' in input) {
		if (input.alt !== null && typeof input.alt !== 'string') return null;
		fields.alt = typeof input.alt === 'string' ? input.alt.trim() : null;
	}

	if ('tags' in input) {
		if (!Array.isArray(input.tags) || input.tags.some((tag) => typeof tag !== 'string')) return null;
		fields.tags = JSON.stringify(
			input.tags
				.map((tag) => tag.trim())
				.filter(Boolean)
				.slice(0, 20),
		);
	}

	for (const field of ['width', 'height'] as const) {
		if (field in input) {
			if (input[field] !== null && (!Number.isInteger(input[field]) || (input[field] as number) <= 0)) return null;
			fields[field] = input[field] as number | null;
		}
	}

	if ('status' in input) {
		if (!['pending', 'processing', 'ready', 'failed'].includes(input.status as string)) return null;
		fields.status = input.status as string;
	}

	return Object.keys(fields).length > 0 ? fields : null;
}

async function requireAdmin(request: Request, url: URL, env: Env, origin: string | null): Promise<Response | null> {
	// Local development only: `wrangler dev` with ADMIN_DEV_BYPASS=true in .dev.vars.
	if (env.ADMIN_DEV_BYPASS === 'true' && (url.hostname === 'localhost' || url.hostname === '127.0.0.1')) {
		return null;
	}

	if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD || !env.ADMIN_EMAIL) {
		console.error('Cloudflare Access configuration is incomplete');
		return Response.json({ error: 'Admin authentication is not configured' }, { status: 503, headers: corsHeaders(origin) });
	}

	const token = request.headers.get('Cf-Access-Jwt-Assertion');
	let identity: AccessIdentity | null = null;
	if (token) {
		try {
			identity = await verifyAccessJwt(token, { teamDomain: env.ACCESS_TEAM_DOMAIN, audience: env.ACCESS_AUD });
		} catch (error) {
			console.error('Access token verification failed', error);
		}
	}

	if (!identity) {
		return Response.json({ error: 'Please sign in again' }, { status: 401, headers: corsHeaders(origin) });
	}
	if (identity.email.toLowerCase() !== env.ADMIN_EMAIL.trim().toLowerCase()) {
		return Response.json({ error: 'Forbidden' }, { status: 403, headers: corsHeaders(origin) });
	}

	return null;
}

function textField(formData: FormData, name: string): string | null {
	const value = formData.get(name);
	return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function numberField(formData: FormData, name: string): number | null {
	const value = textField(formData, name);
	if (!value) {
		return null;
	}

	const number = Number(value);
	return Number.isInteger(number) && number > 0 ? number : null;
}

function parseUploadTags(value: string | File | null): string[] {
	if (typeof value !== 'string') {
		return [];
	}

	return value
		.split(',')
		.map((tag) => tag.trim())
		.filter(Boolean)
		.slice(0, 20);
}

function parseTags(value: unknown): string[] {
	if (typeof value !== 'string') {
		return [];
	}

	try {
		const parsed: unknown = JSON.parse(value);
		return Array.isArray(parsed) && parsed.every((tag) => typeof tag === 'string') ? parsed : [];
	} catch {
		return [];
	}
}

function extensionFor(file: File): string {
	return `.${file.name.split('.').pop()?.toLowerCase() ?? 'jpg'}`;
}

function isSupportedImage(file: File): boolean {
	const extension = file.name.split('.').pop()?.toLowerCase();
	return (
		((extension === 'jpg' || extension === 'jpeg') && file.type === 'image/jpeg') || (extension === 'png' && file.type === 'image/png')
	);
}

async function photoKey(bucket: R2Bucket, title: string, extension: string): Promise<string> {
	const slug = title
		.normalize('NFKD')
		.replace(/[^\w\s-]/g, '')
		.trim()
		.toLowerCase()
		.replace(/[\s_-]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 80);
	const baseName = slug || 'photo';
	const baseKey = `photos/${baseName}${extension}`;

	if (!(await bucket.head(baseKey))) {
		return baseKey;
	}

	return `photos/${baseName}-${crypto.randomUUID().slice(0, 8)}${extension}`;
}

function corsHeaders(origin: string | null): HeadersInit {
	return {
		...(origin ? { 'Access-Control-Allow-Origin': origin } : {}),
		'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
		'Access-Control-Allow-Headers': 'Content-Type',
		Vary: 'Origin',
	};
}
