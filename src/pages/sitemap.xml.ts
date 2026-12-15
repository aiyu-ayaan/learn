import { getCourses } from '../lib/courses';
import { absolute } from '../lib/seo';

/** Every page that exists. Without SITE_URL the list is empty, because a sitemap needs full addresses. */
export async function GET() {
  const paths = ['/', '/tracker', '/Completion', ...(await getCourses()).flatMap((c) => [`/${c.slug}`, `/${c.slug}/map`, ...c.lessons.filter((l) => c.ready.has(l.id)).map((l) => `/${c.slug}/${l.id}`)])];
  const urls = paths.map(absolute).filter(Boolean).map((url) => `  <url><loc>${url}</loc></url>\n`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
}
