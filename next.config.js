const IMMUTABLE_ASSET_PREFIXES = ['/images', '/ballparks', '/summer', '/writing']
const JARGON_ORIGIN = 'https://jargon.aaditshah.me'

/** @type {import('next').NextConfig} */
module.exports = {
  outputFileTracingIncludes: { '/api/chat': ['./content/reviews/*.md'] },
  images: { formats: ['image/avif', 'image/webp'], minimumCacheTTL: 31536000 },
  async redirects() {
    return [
      { source: '/jargon', destination: JARGON_ORIGIN, permanent: true },
      { source: '/jargon/:path+', destination: `${JARGON_ORIGIN}/:path+`, permanent: true },
      { source: '/shortlist', has: [{ type: 'query', key: 'tab', value: '(?<tab>[a-z0-9-]+)' }], destination: '/shortlist/:tab', permanent: false },
      { source: '/shortlist', destination: '/shortlist/songs', permanent: false },
      { source: '/resume', destination: '/resume.pdf', permanent: true },
      { source: '/portfolio', destination: '/projects', permanent: true },
    ]
  },
  async headers() {
    return [
      ...IMMUTABLE_ASSET_PREFIXES.map((prefix) => ({
        source: `${prefix}/:path*`,
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      })),
      { source: '/resume.pdf', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
    ]
  },
}
