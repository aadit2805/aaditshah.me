const BASE = 'https://aaditshah.me';

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/admin/', '/jargon/admin/'],
      },
    ],
    // Jargon (served under /jargon) has its own sitemap.
    sitemap: [`${BASE}/sitemap.xml`, `${BASE}/jargon/sitemap.xml`],
    host: BASE,
  };
}
