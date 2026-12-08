import 'server-only'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { Media, Post, Team, Award, Treatment } from '@/payload-types'

export const getPayloadClient = cache(async () => getPayload({ config }))

export const getSettings = cache(async () => (await getPayloadClient()).findGlobal({ slug: 'settings', depth: 1 }))
export const getHome = cache(async () => (await getPayloadClient()).findGlobal({ slug: 'home', depth: 2 }))
export const getAbout = cache(async () => (await getPayloadClient()).findGlobal({ slug: 'about', depth: 1 }))
export const getContact = cache(async () => (await getPayloadClient()).findGlobal({ slug: 'contact', depth: 1 }))
export const getJournal = cache(async () => (await getPayloadClient()).findGlobal({ slug: 'journal', depth: 1 }))

export const getTreatment = cache(async (slug: string): Promise<Treatment | null> => {
  const res = await (await getPayloadClient()).find({ collection: 'treatments', where: { slug: { equals: slug } }, depth: 2, limit: 1 })
  return res.docs[0] ?? null
})

export const getTreatments = cache(async () =>
  (await getPayloadClient()).find({ collection: 'treatments', depth: 0, limit: 100, select: { title: true, slug: true, updatedAt: true } }),
)

export const getPosts = cache(async (limit = 50): Promise<Post[]> => {
  const res = await (await getPayloadClient()).find({
    collection: 'posts',
    where: { _status: { equals: 'published' } },
    sort: '-publishedAt',
    depth: 1,
    limit,
  })
  return res.docs
})

export const getPost = cache(async (slug: string): Promise<Post | null> => {
  const res = await (await getPayloadClient()).find({
    collection: 'posts',
    where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
    depth: 2,
    limit: 1,
  })
  return res.docs[0] ?? null
})

export const getTeam = cache(async (): Promise<Team[]> =>
  (await (await getPayloadClient()).find({ collection: 'team', where: { showOnAbout: { equals: true } }, sort: 'order', depth: 1, limit: 50 })).docs,
)

export const getAwards = cache(async (): Promise<Award[]> =>
  (await (await getPayloadClient()).find({ collection: 'awards', sort: 'order', depth: 1, limit: 50 })).docs,
)

/** A relation field is an id until populated. */
export const asMedia = (m: unknown): Media | null => (m && typeof m === 'object' && 'url' in m ? (m as Media) : null)
export const asDoc = <T extends { id: number }>(d: unknown): T | null => (d && typeof d === 'object' ? (d as T) : null)

export const whatsappHref = (s: { whatsappNumber?: string | null; whatsappMessage?: string | null }) =>
  s.whatsappNumber
    ? `https://wa.me/${s.whatsappNumber.replace(/\D/g, '')}${s.whatsappMessage ? `?text=${encodeURIComponent(s.whatsappMessage)}` : ''}`
    : '/contact#book'

export const categoryLabel: Record<string, string> = {
  'hair-loss': 'Hair loss in women',
  hormones: 'Hormones',
  'hair-care': 'Hair care',
  treatments: 'Treatments',
  news: 'Clinic news',
}

export const getMediaByFilename = cache(async (filename: string) => {
  const res = await (await getPayloadClient()).find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1, depth: 0 })
  return res.docs[0] ?? null
})
