import type { MetadataRoute } from 'next'
import { getPosts, getSettings, getTreatments } from '@/lib/cms'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [s, treatments, posts] = await Promise.all([getSettings(), getTreatments(), getPosts(500)])
  const base = (s.siteUrl || 'http://localhost:3000').replace(/\/$/, '')
  return [
    { url: `${base}/`, priority: 1 },
    { url: `${base}/about`, priority: 0.7 },
    { url: `${base}/contact`, priority: 0.8 },
    { url: `${base}/journal`, priority: 0.6 },
    ...treatments.docs.map((t) => ({ url: `${base}/${t.slug}`, lastModified: t.updatedAt, priority: 0.9 })),
    ...posts.map((p) => ({ url: `${base}/journal/${p.slug}`, lastModified: p.updatedAt, priority: 0.6 })),
  ]
}
