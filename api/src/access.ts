/**
 * Verifies the JWT that Cloudflare Access attaches to requests it has authenticated
 * (the `Cf-Access-Jwt-Assertion` header). Checking it in the Worker means admin routes stay
 * protected even if a request reaches the Worker without passing through Access, for example
 * via the workers.dev URL.
 * https://developers.cloudflare.com/cloudflare-one/identity/authorization-cookie/validating-json/
 */

export interface AccessConfig {
	/** Team name or full team domain, e.g. `sarah` or `sarah.cloudflareaccess.com`. */
	teamDomain: string;
	/** Application Audience (AUD) tag of the Access application. */
	audience: string;
}

export interface AccessIdentity {
	email: string;
}

type Jwk = JsonWebKey & { kid?: string };
export type KeyFetcher = (certsUrl: string) => Promise<Jwk[]>;

const KEY_CACHE_TTL_MS = 60 * 60 * 1000;
let cachedKeys: { certsUrl: string; keys: Jwk[]; fetchedAt: number } | null = null;

export const fetchAccessKeys: KeyFetcher = async (certsUrl) => {
	const response = await fetch(certsUrl);
	if (!response.ok) throw new Error(`Could not fetch Access signing keys (${response.status})`);
	const body: unknown = await response.json();
	if (!body || typeof body !== 'object' || !Array.isArray((body as { keys?: unknown }).keys)) {
		throw new Error('Access signing keys response is malformed');
	}
	return (body as { keys: Jwk[] }).keys;
};

export function accessIssuer(teamDomain: string): string {
	const host = teamDomain
		.trim()
		.replace(/^https?:\/\//, '')
		.replace(/\/+$/, '');
	return `https://${host.includes('.') ? host : `${host}.cloudflareaccess.com`}`;
}

export async function verifyAccessJwt(
	token: string,
	config: AccessConfig,
	fetchKeys: KeyFetcher = fetchAccessKeys,
	now: number = Date.now(),
): Promise<AccessIdentity | null> {
	const parts = token.split('.');
	if (parts.length !== 3) return null;
	const [encodedHeader, encodedPayload, encodedSignature] = parts;

	const header = decodeJson(encodedHeader);
	const payload = decodeJson(encodedPayload);
	if (!header || !payload || header.alg !== 'RS256' || typeof header.kid !== 'string') return null;

	const issuer = accessIssuer(config.teamDomain);
	const key = await signingKey(`${issuer}/cdn-cgi/access/certs`, header.kid, fetchKeys, now);
	if (!key) return null;

	const valid = await crypto.subtle.verify(
		'RSASSA-PKCS1-v1_5',
		key,
		base64UrlDecode(encodedSignature),
		new TextEncoder().encode(`${encodedHeader}.${encodedPayload}`),
	);
	if (!valid) return null;

	const nowSeconds = Math.floor(now / 1000);
	const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
	if (payload.iss !== issuer) return null;
	if (!audiences.includes(config.audience)) return null;
	if (typeof payload.exp !== 'number' || payload.exp <= nowSeconds) return null;
	if (typeof payload.nbf === 'number' && payload.nbf > nowSeconds + 60) return null;
	if (typeof payload.email !== 'string' || !payload.email) return null;

	return { email: payload.email };
}

async function signingKey(certsUrl: string, kid: string, fetchKeys: KeyFetcher, now: number): Promise<CryptoKey | null> {
	const cacheFresh = cachedKeys && cachedKeys.certsUrl === certsUrl && now - cachedKeys.fetchedAt < KEY_CACHE_TTL_MS;
	let jwk = cacheFresh ? cachedKeys?.keys.find((key) => key.kid === kid) : undefined;

	// Refetch when the cache is stale or the key is unknown (Access rotates its keys).
	if (!jwk) {
		const keys = await fetchKeys(certsUrl);
		cachedKeys = { certsUrl, keys, fetchedAt: now };
		jwk = keys.find((key) => key.kid === kid);
	}
	if (!jwk) return null;

	return crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
}

/** Only for tests. */
export function clearAccessKeyCache(): void {
	cachedKeys = null;
}

function decodeJson(segment: string): Record<string, unknown> | null {
	try {
		const value: unknown = JSON.parse(new TextDecoder().decode(base64UrlDecode(segment)));
		return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
	} catch {
		return null;
	}
}

function base64UrlDecode(segment: string): Uint8Array<ArrayBuffer> {
	const base64 = segment
		.replace(/-/g, '+')
		.replace(/_/g, '/')
		.padEnd(Math.ceil(segment.length / 4) * 4, '=');
	const binary = atob(base64);
	const bytes = new Uint8Array(binary.length);
	for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
	return bytes;
}
