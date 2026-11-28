import { cloudflareTest } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [
		cloudflareTest({
			wrangler: { configPath: './wrangler.jsonc' },
			// Never let tests touch the real R2 bucket (it is marked "remote" in wrangler.jsonc).
			remoteBindings: false,
			miniflare: {
				bindings: {
					ACCESS_TEAM_DOMAIN: 'test-team',
					ACCESS_AUD: 'test-aud',
					ADMIN_EMAIL: 'admin@example.com',
					SHOP_PASSWORD: 'test-shop-password',
				},
			},
		}),
	],
});
