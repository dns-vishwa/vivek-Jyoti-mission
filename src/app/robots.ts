import type { MetadataRoute } from 'next'
const siteURL = process.env.SITE_URL ?? 'http://localhost:3000'

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/booking/', '/donate/VJD-', '/check-in'] }, sitemap: new URL('/sitemap.xml', siteURL).href }
}
