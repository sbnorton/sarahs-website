import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  integrations: [react()],
  // The price list moved from its own page to the contact page.
  redirects: {
    '/shop': '/contact#prices',
  },
});
