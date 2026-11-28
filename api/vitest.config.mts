import { cloudflareTest } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [
		cloudflareTest({
			wrangler: { configPath: './wrangler.jsonc' },
			miniflare: {
				bindings: {
					ACCESS_TEAM_DOMAIN: 'test-team',
					ACCESS_AUD: 'test-aud',
					ADMIN_EMAIL: 'admin@example.com',
				},
			},
		}),
	],
});
