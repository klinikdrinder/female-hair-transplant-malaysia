import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { Post, Treatment } from '@/payload-types'
import { asDoc, getSettings, getTreatment, getTreatments, whatsappHref } from '@/lib/cms'
import { buildMetadata, faqJsonLd } from '@/lib/seo'
import { Check, Faq, Img, JsonLd, SectionHead, WaIcon } from '@/components/ui'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  try {
    const t = await getTreatments()
    return t.docs.map((d) => ({ slug: d.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const t = await getTreatment(slug)
  if (!t) return {}
  return buildMetadata(t.meta, { title: t.title, description: t.intro }, `/${t.slug}`)
}

const numerals = ['i.', 'ii.', 'iii.', 'iv.', 'v.', 'vi.', 'vii.', 'viii.']

export default async function TreatmentPage({ params }: Props) {
  const { slug } = await params
  const [t, s] = await Promise.all([getTreatment(slug), getSettings()])
  if (!t) notFound()
  const wa = whatsappHref(s)
  const related = (t.related ?? []).map((r) => asDoc<Treatment>(r)).filter((r): r is Treatment => !!r && r.id !== t.id)
  const post = asDoc<Post>(t.relatedPost)

  return (
    <>
      <JsonLd data={faqJsonLd(t.faqs)} />
      <section className="wrap section split" style={{ paddingTop: 56 }}>
        <div className="main">
          <nav aria-label="Breadcrumb" className="crumbs">
            <Link href="/">Home</Link>
            <span>/</span>
            <span aria-current="page">{t.title}</span>
          </nav>
          {t.pill && <span className="pill">{t.pill}</span>}
          <SectionHead as="h1" eyebrow={t.eyebrow} heading={t.heading} accent={t.accent} intro={t.intro} />
          <div className="btn-row">
            <a href={wa} className="btn btn-primary">
              <WaIcon /> Send photos on WhatsApp
            </a>
            <Link href="/contact#book" className="btn btn-ghost">
              Book a consultation
            </Link>
          </div>
        </div>
        <div className="side" style={{ maxWidth: 440, marginInline: 'auto' }}>
          <Img media={t.heroImage} hint={t.heroImageHint} className="arch" priority sizes="440px" />
        </div>
      </section>

      {!!t.stats?.length && (
        <section className="band-dark">
          <div className="wrap stats">
            {t.stats.map((st) => (
              <div key={st.id}>
                <div className="stat-value">{st.value}</div>
                <div className="stat-label">{st.label}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="wrap layout-rail">
        <div className="content">
          <section style={{ paddingTop: 90, paddingBottom: 40 }}>
            <SectionHead {...t.fits} />
            <div className="grid swipe" style={{ ['--min' as string]: '240px' }}>
              {t.fits?.items?.map((f) => (
                <div key={f.id} className="card">
                  <Img media={f.image} hint={f.imageHint} sizes="(max-width: 820px) 100vw, 25vw" />
                  <div className="card-body" style={{ padding: '20px 22px 24px' }}>
                    <h3>{f.title}</h3>
                    <p className="muted">{f.body}</p>
                  </div>
                </div>
              ))}
            </div>
            {t.fits?.note && <p className="note">{t.fits.note}</p>}
          </section>

          <section style={{ paddingTop: 50, paddingBottom: 50 }}>
            <SectionHead {...t.steps} />
            {t.steps?.items?.map((st, i) => (
              <div key={st.id} className="ledger-row">
                <div className="thumb" style={{ width: 200 }}>
                  <Img media={st.image} hint={st.imageHint} sizes="200px" />
                </div>
                <div className="stack" style={{ gap: 6 }}>
                  <span className="numeral">{numerals[i]}</span>
                  <h3>{st.title}</h3>
                  <p className="muted">{st.body}</p>
                </div>
              </div>
            ))}
          </section>

          {!!t.aftercare?.items?.length && (
            <section style={{ paddingTop: 50, paddingBottom: 50 }}>
              <SectionHead {...t.aftercare} />
              <Img media={t.aftercare.image} hint="Photo: relaxed recovery at home" className="wide section-photo" sizes="(max-width: 820px) 100vw, 760px" />
              <div className="grid" style={{ ['--min' as string]: '260px', gap: 16 }}>
                {t.aftercare.items.map((c) => (
                  <div key={c.id} className="check-card">
                    <Check>{c.text}</Check>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section style={{ paddingTop: 50, paddingBottom: 100 }}>
            <SectionHead eyebrow="Questions" heading={t.title} accent="FAQ" />
            <Img media={t.faqImage} hint="Photo: scalp examination" className="wide section-photo" sizes="(max-width: 820px) 100vw, 760px" />
            <Faq items={t.faqs} />
            <p className="small" style={{ marginTop: 24 }}>{s.disclaimer}</p>
          </section>
        </div>

        <aside style={{ paddingTop: 90, paddingBottom: 60 }}>
          <div className="panel">
            <Img media={t.cardImage} hint="Photo: procedure room" className="flat" sizes="360px" />
            <div className="panel-body">
              <span className="muted">{t.cardLabel}</span>
              <span className="price">{s.assessmentPrice}</span>
              {t.cardText && <span className="muted">{t.cardText}</span>}
              <Link href="/contact#book" className="btn btn-primary">
                Book my assessment
              </Link>
              <a href={wa} className="btn btn-ghost">
                WhatsApp us
              </a>
            </div>
          </div>
          {(related.length > 0 || post) && (
            <nav aria-label="Related" className="rail-links">
              <span className="eyebrow" style={{ border: 0, paddingTop: 0 }}>Related</span>
              <span className="current">● {t.title}</span>
              {related.map((r) => (
                <Link key={r.id} href={`/${r.slug}`}>
                  {r.title} →
                </Link>
              ))}
              {post && <Link href={`/journal/${post.slug}`}>Read: {post.title} →</Link>}
            </nav>
          )}
        </aside>
      </div>
    </>
  )
}
