import { absolute } from '../lib/seo';

export const GET = () => {
  const sitemap = absolute('/sitemap.xml');
  return new Response(`User-agent: *\nAllow: /\n${sitemap ? `\nSitemap: ${sitemap}\n` : ''}`);
};
