import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import type { Team } from '@/payload-types'
import { asDoc, asMedia, categoryLabel, getMediaByFilename, getPost, getPosts, getSettings, getTreatments, whatsappHref } from '@/lib/cms'
import { buildMetadata, faqJsonLd } from '@/lib/seo'
import { Faq, Img, JsonLd, SectionHead, WaIcon } from '@/components/ui'

type Props = { params: Promise<{ slug: string }> }

type LexNode = { type?: string; tag?: string; text?: string; children?: LexNode[] }
const textOf = (n: LexNode): string => n.text ?? (n.children ?? []).map(textOf).join('')
const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

/** Give every H2 an id so the table of contents can link to it. */
const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  heading: ({ node, nodesToJSX }) => {
    const Tag = (['h2', 'h3', 'h4'].includes(node.tag) ? node.tag : 'h2') as 'h2' | 'h3' | 'h4'
    const id = Tag === 'h2' ? slugify(textOf(node as unknown as LexNode)) : undefined
    return <Tag id={id}>{nodesToJSX({ nodes: node.children })}</Tag>
  },
})

export async function generateStaticParams() {
  try {
    return (await getPosts()).map((p) => ({ slug: p.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = await getPost(slug)
  if (!p) return {}
  const md = await buildMetadata(p.meta, { title: p.title, description: p.excerpt }, `/journal/${p.slug}`)
  return { ...md, openGraph: { ...md.openGraph, type: 'article', publishedTime: p.publishedAt ?? undefined } }
}

const fmt = (d?: string | null) => (d ? new Date(d).toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' }) : '')

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  const [p, s, all, treatments, waPhoto] = await Promise.all([getPost(slug), getSettings(), getPosts(4), getTreatments(), getMediaByFilename('fht-phone.jpg')])
  if (!p) notFound()
  const author = asDoc<Team>(p.author)
  const avatar = asMedia(author?.photo)
  const wa = whatsappHref(s)
  const toc = ((p.content?.root?.children ?? []) as LexNode[])
    .filter((n) => n.type === 'heading' && n.tag === 'h2')
    .map((n) => ({ text: textOf(n), id: slugify(textOf(n)) }))
  const related = all.filter((r) => r.id !== p.id).slice(0, 3)
  const mainTreatment = treatments.docs[0]
  const cover = asMedia(p.cover)

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    headline: p.title,
    description: p.excerpt,
    datePublished: p.publishedAt,
    dateModified: p.updatedAt,
    image: cover?.url ? new URL(cover.url, s.siteUrl || 'http://localhost:3000').toString() : undefined,
    author: author ? { '@type': 'Physician', name: author.name } : undefined,
    reviewedBy: p.medicallyReviewed && author ? { '@type': 'Physician', name: author.name } : undefined,
  }

  return (
    <>
      <JsonLd data={articleLd} />
      <JsonLd data={faqJsonLd(p.faqs)} />
      <article>
        <header className="wrap" style={{ maxWidth: 900, paddingTop: 56, paddingBottom: 32, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <nav aria-label="Breadcrumb" className="crumbs">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/journal">Journal</Link>
            <span>/</span>
            <span aria-current="page">{categoryLabel[p.category ?? ''] ?? 'Article'}</span>
          </nav>
          <span className="tag">{categoryLabel[p.category ?? ''] ?? 'Article'}</span>
          <h1 className="display" style={{ fontSize: 'clamp(38px, 4.6vw, 60px)', lineHeight: 1.08 }}>{p.title}</h1>
          {p.excerpt && <p className="lead" style={{ fontSize: 19 }}>{p.excerpt}</p>}
          <div className="author">
            <div className="avatar">
              {avatar?.url ? <Img media={avatar} sizes="52px" className="flat" /> : (author?.name ?? 'Dr').replace(/[^A-Z]/g, '').slice(0, 2)}
            </div>
            {author && (
              <div className="stack" style={{ gap: 2 }}>
                <strong style={{ fontSize: 15 }}>{author.name}</strong>
                {author.credentials && <span className="small">{author.credentials}</span>}
              </div>
            )}
            {p.medicallyReviewed && <span className="reviewed">◆ Medically reviewed</span>}
            <span className="small">
              {fmt(p.publishedAt)} · {p.readTime}
            </span>
          </div>
        </header>
        <div className="wrap">
          <Img media={p.cover} hint={p.coverHint} className="wide" priority sizes="(max-width: 1240px) 100vw, 1176px" />
        </div>

        <div className="wrap layout-rail" style={{ paddingTop: 56, paddingBottom: 80 }}>
          <div className="content prose">
            <RichText data={p.content} converters={converters} disableContainer />
            {p.ctaText && (
              <div className="callout">
                <p>{p.ctaText}</p>
                <a href={wa} className="btn btn-pink btn-sm" style={{ alignSelf: 'flex-start' }}>
                  <WaIcon /> Send photos on WhatsApp
                </a>
              </div>
            )}
            {!!p.faqs?.length && (
              <>
                <h2 id="faq">Frequently asked questions</h2>
                <Faq items={p.faqs} />
              </>
            )}
            <p className="small" style={{ marginTop: 20 }}>
              This article is for general information and does not replace a consultation. {s.disclaimer}
            </p>
          </div>

          <aside>
            {toc.length > 0 && (
              <nav aria-label="In this article" className="rail-links" style={{ background: '#fff' }}>
                <span className="eyebrow" style={{ border: 0, paddingTop: 0 }}>In this article</span>
                {toc.map((h) => (
                  <a key={h.id} href={`#${h.id}`}>
                    {h.text}
                  </a>
                ))}
              </nav>
            )}
            <div className="panel" style={{ background: 'var(--alt)' }}>
              <Img media={waPhoto} hint="Free hair assessment on WhatsApp" className="flat" sizes="360px" />
              <div className="panel-body">
                <h3>Free hair assessment</h3>
                <p className="muted">Send photos of your parting, hairline and crown. A female team member replies.</p>
                <a href={wa} className="btn btn-primary btn-sm">
                  Start on WhatsApp
                </a>
              </div>
            </div>
            {mainTreatment && (
              <Link href={`/${mainTreatment.slug}`} className="card" style={{ background: 'var(--plum)', color: '#f6ede8', padding: 22, gap: 6, border: 0 }}>
                <span className="eyebrow" style={{ color: '#d9b98a' }}>Treatment</span>
                <span style={{ fontFamily: 'var(--serif)', fontSize: 22 }}>{mainTreatment.title} →</span>
              </Link>
            )}
          </aside>
        </div>
      </article>

      {related.length > 0 && (
        <section className="band-alt">
          <div className="wrap section">
            <SectionHead eyebrow="Keep reading" heading="More from the" accent="journal." />
            <div className="grid swipe" style={{ ['--min' as string]: '300px' }}>
              {related.map((r) => (
                <Link key={r.id} href={`/journal/${r.slug}`} className="card">
                  <Img media={r.cover} hint={r.coverHint} sizes="(max-width: 820px) 100vw, 33vw" />
                  <div className="card-body">
                    <span className="best">
                      {categoryLabel[r.category ?? ''] ?? ''} · {r.readTime}
                    </span>
                    <h3 style={{ lineHeight: 1.3 }}>{r.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
