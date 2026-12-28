import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/studio', '/api/'] },
      { userAgent: ['OAI-SearchBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Googlebot', 'bingbot'], allow: '/', disallow: ['/studio', '/api/'] },
    ],
    sitemap: new URL('/sitemap.xml', SITE_URL).href,
  }
}
