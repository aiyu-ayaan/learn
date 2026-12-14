// Addresses and structured data for search engines. Absolute addresses need SITE_URL, see astro.config.mjs.
const images = import.meta.glob('/public/og/*.png');

/** The full address of a page, or undefined while the site has no domain. */
export const absolute = (path: string) => (import.meta.env.SITE ? new URL(path === '/' ? path : path.replace(/\/$/, ''), import.meta.env.SITE).href : undefined);

/** The picture for shared links. It is optional: `home` or the name of a course. */
export const shareImage = (name: string) => (`/public/og/${name}.png` in images ? absolute(`/og/${name}.png`) : undefined);

export const breadcrumbs = (trail: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Courses', path: '/' }, ...trail].map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: absolute(t.path) })),
});
