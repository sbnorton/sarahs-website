interface Env {
	CONTACT_FROM_EMAIL: string;
	CONTACT_TO_EMAIL: string;
	TURNSTILE_SECRET_KEY: string;
	/** Cloudflare Access team name or domain, e.g. `sarah` or `sarah.cloudflareaccess.com` (secret). */
	ACCESS_TEAM_DOMAIN?: string;
	/** Application Audience (AUD) tag of the Access application protecting /admin (secret). */
	ACCESS_AUD?: string;
	/** The only email address allowed to use the admin API (secret). */
	ADMIN_EMAIL?: string;
	/** Password that unlocks the shop price list (secret). */
	SHOP_PASSWORD?: string;
	/** Set to "true" in .dev.vars only, to skip Access when running `wrangler dev` on localhost. */
	ADMIN_DEV_BYPASS?: string;
}
