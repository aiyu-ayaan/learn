import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import svelte from '@astrojs/svelte';

// Yellow, blue and pink already mean ownership and borrowing, so code uses weight and one green.
const theme = {
  name: 'learn', type: 'dark', fg: '#f4f4f2', bg: '#15161a',
  settings: [
    { scope: ['keyword', 'storage'], settings: { fontStyle: 'bold' } },
    { scope: ['keyword.operator'], settings: { fontStyle: '' } },
    { scope: ['string'], settings: { foreground: '#a9d8b0' } },
    { scope: ['comment'], settings: { foreground: '#bcbec8' } },
  ],
};
export default defineConfig({
  // The address of the published site. Without it, pages have no canonical link and the sitemap is empty.
  site: process.env.SITE_URL,
  // /rust/own-03 is the only address of that page. Cloudflare Pages serves rust/own-03.html there.
  trailingSlash: 'never',
  build: { format: 'file' },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [svelte(), mdx()],
  markdown: { shikiConfig: { theme } },
});
