/**
 * URL for an API endpoint. In production the API is served on the site itself under /api/*
 * (so Cloudflare's firewall, caching and Access apply). Locally it points at `wrangler dev`.
 */
export function apiUrl(path: `/${string}`): string {
  if (!import.meta.env.DEV) return `/api${path}`;
  const configured = import.meta.env.PUBLIC_PHOTOS_API_URL;
  const base = configured ? configured.replace(/\/photos\/?$/, '') : 'http://localhost:8787';
  return `${base}${path}`;
}
