import type { MetadataRoute } from 'next';
import { SHORTLIST_TABS } from '@/lib/shortlist';
import { getNotes } from '@/lib/content';

const BASE = 'https://aaditshah.me';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes = ['', '/projects', '/writing', '/music', '/reviews', '/shortlist', ...SHORTLIST_TABS.map(t => `/shortlist/${t}`), '/terminal'];
  return [
    ...routes.map((path): MetadataRoute.Sitemap[number] => ({
      url: `${BASE}${path}`,
      lastModified: now,
      changeFrequency: path === '' ? 'weekly' : 'monthly',
      priority: path === '' ? 1.0 : 0.7,
    })),
    ...getNotes().map((n): MetadataRoute.Sitemap[number] => ({
      url: `${BASE}/writing/${n.slug}`,
      lastModified: n.date ? new Date(n.date) : now,
      changeFrequency: 'yearly',
      priority: 0.6,
    })),
  ];
}
