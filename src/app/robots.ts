import type { MetadataRoute } from 'next'
import { getSettings } from '@/lib/cms'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const s = await getSettings()
  const base = (s.siteUrl || 'http://localhost:3000').replace(/\/$/, '')
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api'] }],
    sitemap: `${base}/sitemap.xml`,
  }
}
