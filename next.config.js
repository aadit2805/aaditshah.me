const IMMUTABLE_ASSET_PREFIXES = ['/images', '/ballparks', '/summer', '/writing']

// Jargon (github.com/aadit2805/jargon) lives at its own subdomain; old /jargon links redirect there.
const JARGON_ORIGIN = 'https://jargon.aaditshah.me'

/** @type {import('next').NextConfig} */
const nextConfig = {
  // The chat route reads review markdown at request time, so ship those files with it.
  outputFileTracingIncludes: {
    '/api/chat': ['./content/reviews/*.md'],
  },
  images: {
    // Prefer AVIF (smaller) then WebP; cache optimized variants for a year.
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 31536000,
  },
  async redirects() {
    return [
      { source: '/jargon', destination: JARGON_ORIGIN, permanent: true },
      { source: '/jargon/:path+', destination: `${JARGON_ORIGIN}/:path+`, permanent: true },
      // Legacy /shortlist?tab=<slug> links. Done here rather than in a page because a
      // page-level redirect() now streams a 200 with a meta refresh instead of a 307.
      {
        source: '/shortlist',
        has: [{ type: 'query', key: 'tab', value: '(?<tab>[a-z0-9-]+)' }],
        destination: '/shortlist/:tab',
        permanent: false,
      },
      { source: '/shortlist', destination: '/shortlist/songs', permanent: false },
      {
        source: '/resume',
        destination: '/resume.pdf',
        permanent: true,
      },
      {
        source: '/portfolio',
        destination: '/projects',
        permanent: true,
      },
    ]
  },
  async headers() {
    return [
      // Static asset folders under public/ get year-long immutable caching. Anything
      // added here must use new filenames when the content changes.
      ...IMMUTABLE_ASSET_PREFIXES.map((prefix) => ({
        source: `${prefix}/:path*`,
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      })),
      {
        source: '/resume.pdf',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
    ]
  },
}

module.exports = nextConfig
