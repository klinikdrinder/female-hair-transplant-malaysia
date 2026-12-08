import type { Metadata } from 'next'
import { asMedia, getSettings } from './cms'

type Meta = { title?: string | null; description?: string | null; image?: unknown } | null | undefined

export async function buildMetadata(meta: Meta, fallback: { title: string; description?: string | null }, path: string): Promise<Metadata> {
  const settings = await getSettings()
  const base = settings.siteUrl || process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
  const title = meta?.title || `${fallback.title} | ${settings.tagline || settings.brandName}`
  const description = meta?.description || fallback.description || undefined
  const img = asMedia(meta?.image) || asMedia(settings.defaultShareImage)
  return {
    metadataBase: new URL(base),
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: settings.brandName,
      locale: 'en_MY',
      type: 'website',
      images: img?.url ? [{ url: img.url, alt: img.alt }] : undefined,
    },
  }
}

export const faqJsonLd = (faqs?: { question: string; answer: string }[] | null) =>
  faqs?.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
      }
    : null
