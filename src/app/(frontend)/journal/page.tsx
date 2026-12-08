import Link from 'next/link'
import type { Metadata } from 'next'
import { categoryLabel, getJournal, getPosts } from '@/lib/cms'
import { buildMetadata } from '@/lib/seo'
import { Img, SectionHead } from '@/components/ui'

export async function generateMetadata(): Promise<Metadata> {
  const j = await getJournal()
  return buildMetadata(j.meta, { title: 'Journal', description: j.hero?.intro }, '/journal')
}

const fmt = (d?: string | null) => (d ? new Date(d).toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' }) : '')

export default async function JournalPage() {
  const [j, posts] = await Promise.all([getJournal(), getPosts()])
  return (
    <section className="wrap section" style={{ paddingTop: 72 }}>
      <div className="split" style={{ marginBottom: 56 }}>
        <div className="main">
          <SectionHead as="h1" {...j.hero} />
        </div>
        <div className="side" style={{ maxWidth: 420, marginInline: 'auto' }}>
          <Img media={j.hero?.image} hint={j.hero?.imageHint ?? 'Photo: woman with healthy long hair'} className="arch hero-photo" priority sizes="420px" />
        </div>
      </div>
      {posts.length === 0 ? (
        <p className="muted">New articles are coming soon.</p>
      ) : (
        <div className="grid" style={{ ['--min' as string]: '300px' }}>
          {posts.map((p) => (
            <Link key={p.id} href={`/journal/${p.slug}`} className="card">
              <Img media={p.cover} hint={p.coverHint} sizes="(max-width: 820px) 100vw, 33vw" />
              <div className="card-body">
                <span className="best">
                  {categoryLabel[p.category ?? ''] ?? ''} · {p.readTime} {p.publishedAt && `· ${fmt(p.publishedAt)}`}
                </span>
                <h3 style={{ lineHeight: 1.3 }}>{p.title}</h3>
                {p.excerpt && <p className="muted">{p.excerpt}</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
