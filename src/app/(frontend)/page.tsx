import Link from 'next/link'
import type { Metadata } from 'next'
import type { Treatment } from '@/payload-types'
import { asDoc, getHome, getSettings, whatsappHref } from '@/lib/cms'
import { buildMetadata, faqJsonLd } from '@/lib/seo'
import { Faq, Img, JsonLd, SectionHead, WaIcon } from '@/components/ui'

export async function generateMetadata(): Promise<Metadata> {
  const home = await getHome()
  return buildMetadata(home.meta, { title: 'Women-only hair restoration in Subang Jaya', description: home.hero?.intro }, '/')
}

export default async function HomePage() {
  const [h, s] = await Promise.all([getHome(), getSettings()])
  const wa = whatsappHref(s)

  const clinicLd = {
    '@context': 'https://schema.org',
    '@type': 'MedicalClinic',
    name: s.brandName,
    url: s.siteUrl,
    telephone: s.phoneNumber || undefined,
    address: s.address ? { '@type': 'PostalAddress', streetAddress: s.address, addressLocality: 'Subang Jaya', addressRegion: 'Selangor', addressCountry: 'MY' } : undefined,
    medicalSpecialty: 'Dermatology',
  }

  return (
    <>
      <JsonLd data={clinicLd} />
      <JsonLd data={faqJsonLd(h.faqs)} />

      <section className="wrap section split" style={{ paddingTop: 72 }}>
        <div className="main">
          <SectionHead as="h1" eyebrow={h.hero?.eyebrow} heading={h.hero?.heading} accent={h.hero?.accent} intro={h.hero?.intro} />
          <div className="btn-row">
            <a href={wa} className="btn btn-primary">
              <WaIcon /> Free hair assessment on WhatsApp
            </a>
            <Link href="/contact#book" className="btn btn-ghost">
              Book a consultation
            </Link>
          </div>
          {!!h.trustPoints?.length && (
            <div className="dot-list">
              {h.trustPoints.map((t) => (
                <span key={t.id}>{t.text}</span>
              ))}
            </div>
          )}
        </div>
        <div className="side" style={{ maxWidth: 460, marginInline: 'auto' }}>
          <Img media={h.hero?.image} hint={h.hero?.imageHint} className="arch" priority sizes="(max-width: 820px) 100vw, 460px" />
        </div>
      </section>

      {!!h.stats?.length && (
        <section className="band-dark">
          <div className="wrap stats">
            {h.stats.map((st) => (
              <div key={st.id}>
                <div className="stat-value">{st.value}</div>
                <div className="stat-label">{st.label}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section id="concerns" className="wrap section">
        <SectionHead {...h.concerns} />
        <div className="grid" style={{ ['--min' as string]: '260px' }}>
          {h.concerns?.items?.map((c) => (
            <div key={c.id} className="card">
              <Img media={c.image} hint={c.imageHint} sizes="(max-width: 820px) 100vw, 33vw" />
              <div className="card-body">
                <h3>{c.title}</h3>
                <p className="muted">{c.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="band-alt">
        <div className="wrap section split" style={{ alignItems: 'flex-start' }}>
          <div className="side" style={{ flexBasis: 340, order: 0 }}>
            <SectionHead {...h.why} />
          </div>
          <div className="main" style={{ gap: 0 }}>
            {h.why?.items?.map((r, i) => (
              <div key={r.id} className="ledger-row">
                <div className="thumb">
                  <Img media={r.image} hint={r.imageHint} className="arch-sm" sizes="200px" />
                </div>
                <div className="stack" style={{ gap: 6 }}>
                  <span className="numeral">{['i.', 'ii.', 'iii.', 'iv.', 'v.', 'vi.'][i] ?? `${i + 1}.`}</span>
                  <h3>{r.title}</h3>
                  <p className="muted">{r.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="treatments" className="wrap section">
        <SectionHead {...h.treatments} />
        <div className="grid" style={{ ['--min' as string]: '300px' }}>
          {h.treatments?.items?.map((t) => {
            const link = asDoc<Treatment>(t.link)
            const inner = (
              <>
                <Img media={t.image} hint={t.imageHint} sizes="(max-width: 820px) 100vw, 33vw" />
                <div className="card-body">
                  {t.tag && <span className="tag">{t.tag}</span>}
                  <h3>{t.title}</h3>
                  <p className="muted">{t.body}</p>
                  {t.bestFor && <p className="best">Best for: {t.bestFor}</p>}
                </div>
              </>
            )
            return link?.slug ? (
              <Link key={t.id} href={`/${link.slug}`} className="card">
                {inner}
              </Link>
            ) : (
              <div key={t.id} className="card">
                {inner}
              </div>
            )
          })}
        </div>
      </section>

      <section id="doctor" className="band-dark">
        <div className="wrap section split">
          <div className="side" style={{ maxWidth: 380, marginInline: 'auto' }}>
            <Img media={h.doctor?.image} hint={h.doctor?.imageHint} className="arch" dark sizes="380px" />
          </div>
          <div className="main">
            <SectionHead {...h.doctor} dark />
            {!!h.doctor?.credentials?.length && (
              <div className="chips">
                {h.doctor.credentials.map((c) => (
                  <span key={c.id} className="chip">
                    {c.text}
                  </span>
                ))}
              </div>
            )}
            <Link href="/about" className="btn btn-pink" style={{ alignSelf: 'flex-start' }}>
              Meet the team
            </Link>
          </div>
        </div>
      </section>

      <section className="wrap section">
        <SectionHead {...h.process} />
        <div className="grid" style={{ ['--min' as string]: '240px', gap: 32 }}>
          {h.process?.steps?.map((st, i) => (
            <div key={st.id} className="step">
              <Img media={st.image} hint={st.imageHint} className="arch-sm" sizes="(max-width: 820px) 100vw, 25vw" />
              <div className="rule">Step {i + 1}</div>
              <h3>{st.title}</h3>
              <p className="muted">{st.body}</p>
            </div>
          ))}
        </div>
        {h.process?.note && <p className="small" style={{ marginTop: 40 }}>{h.process.note}</p>}
      </section>

      <section className="band-alt">
        <div className="wrap section split">
          <div className="main">
            <SectionHead {...h.cost} />
          </div>
          <div className="side panel">
            <Img media={h.cost?.image} hint={h.cost?.imageHint} className="flat" sizes="400px" />
            <div className="panel-body">
              <span className="muted">{h.cost?.cardLabel}</span>
              <span className="price">{s.assessmentPrice}</span>
              <span className="muted">{h.cost?.cardText}</span>
              <Link href="/contact#book" className="btn btn-primary">
                Book my assessment
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="wrap section">
        <SectionHead eyebrow="Questions women ask us" heading="Frequently asked" accent="questions" />
        <Faq items={h.faqs} />
      </section>

      <section className="band-dark">
        <div className="wrap section" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <h2>
            Ready to talk, <em>woman to woman?</em>
          </h2>
          <p className="lead">Send a few photos on WhatsApp for a free first view, or book a private consultation in Subang Jaya.</p>
          <div className="btn-row" style={{ justifyContent: 'center' }}>
            <a href={wa} className="btn btn-pink">
              <WaIcon /> WhatsApp us
            </a>
            <Link href="/contact#book" className="btn btn-ghost">
              Book a consultation
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
