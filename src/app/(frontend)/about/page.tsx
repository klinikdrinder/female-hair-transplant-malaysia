import Link from 'next/link'
import type { Metadata } from 'next'
import { getAbout, getAwards, getSettings, getTeam, whatsappHref } from '@/lib/cms'
import { buildMetadata } from '@/lib/seo'
import { Img, SectionHead, WaIcon } from '@/components/ui'

export async function generateMetadata(): Promise<Metadata> {
  const a = await getAbout()
  return buildMetadata(a.meta, { title: 'About us', description: a.hero?.intro }, '/about')
}

const numerals = ['i.', 'ii.', 'iii.', 'iv.', 'v.', 'vi.', 'vii.', 'viii.']

export default async function AboutPage() {
  const [a, s, team, awards] = await Promise.all([getAbout(), getSettings(), getTeam(), getAwards()])

  return (
    <>
      <section className="wrap section split" style={{ paddingTop: 72 }}>
        <div className="main">
          <SectionHead as="h1" {...a.hero} />
        </div>
        <div className="side" style={{ maxWidth: 440, marginInline: 'auto' }}>
          <Img media={a.hero?.image} hint={a.hero?.imageHint} className="arch" priority sizes="440px" />
        </div>
      </section>

      {!!a.stats?.length && (
        <section className="band-dark">
          <div className="wrap stats">
            {a.stats.map((st) => (
              <div key={st.id}>
                <div className="stat-value" style={{ fontSize: 44 }}>{st.value}</div>
                <div className="stat-label">{st.label}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="wrap section split">
        <div className="side">
          <Img media={a.story?.image} hint={a.story?.imageHint} sizes="(max-width: 820px) 100vw, 40vw" />
        </div>
        <div className="main">
          <SectionHead {...a.story} />
          {a.story?.paragraphs?.map((p) => (
            <p key={p.id} className="muted" style={{ fontSize: 17, lineHeight: 1.75 }}>
              {p.text}
            </p>
          ))}
          {a.story?.quote && (
            <figure style={{ margin: 0 }}>
              <blockquote style={{ margin: 0, fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 24, lineHeight: 1.45 }}>“{a.story.quote}”</blockquote>
              {a.story.quoteBy && <figcaption className="best" style={{ marginTop: 10 }}>— {a.story.quoteBy}</figcaption>}
            </figure>
          )}
        </div>
      </section>

      <section className="band-dark">
        <div className="wrap section split">
          <div className="side" style={{ maxWidth: 380, marginInline: 'auto' }}>
            <Img media={a.founder?.image} hint={a.founder?.imageHint} className="arch" dark sizes="380px" />
          </div>
          <div className="main">
            <SectionHead {...a.founder} dark />
            <div>
              {a.founder?.credentials?.map((c, i) => (
                <div key={c.id} className="ledger-row" style={{ padding: '14px 0', gap: 20 }}>
                  <span className="numeral" style={{ fontSize: 18, minWidth: 36 }}>{numerals[i]}</span>
                  <span>{c.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {!!team.length && (
        <section className="wrap section">
          <SectionHead {...a.team} />
          <div className="grid" style={{ ['--min' as string]: '240px', gap: 24 }}>
            {team.map((m) => (
              <div key={m.id} className="stack">
                <Img media={m.photo} hint={`Portrait of ${m.name}`} className="arch-sm" sizes="(max-width: 820px) 100vw, 25vw" />
                <h3>{m.name}</h3>
                <span className="muted">{m.role}</span>
                {m.credentials && <span className="small">{m.credentials}</span>}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="band-alt">
        <div className="wrap section">
          <SectionHead {...a.values} />
          <div className="grid" style={{ ['--min' as string]: '300px' }}>
            {a.values?.items?.map((v) => (
              <div key={v.id} className="card">
                <Img media={v.image} hint={v.imageHint} sizes="(max-width: 820px) 100vw, 33vw" />
                <div className="card-body">
                  <h3 style={{ fontSize: 24 }}>{v.title}</h3>
                  <p className="muted">{v.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {!!awards.length && (
        <section className="wrap section">
          <SectionHead {...a.awards} />
          <div className="grid" style={{ ['--min' as string]: '220px' }}>
            {awards.map((aw) => (
              <div key={aw.id} className="card" style={{ padding: 16, gap: 12 }}>
                <Img media={aw.image} hint={`Photo of the ${aw.title}`} sizes="(max-width: 820px) 100vw, 25vw" />
                <h3 style={{ fontSize: 19 }}>{aw.title}</h3>
                {aw.year && <span className="best">{aw.year}</span>}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="band-alt">
        <div className="wrap section" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <h2>
            {a.cta?.heading} <em>{a.cta?.accent}</em>
          </h2>
          {a.cta?.intro && <p className="lead">{a.cta.intro}</p>}
          <div className="btn-row" style={{ justifyContent: 'center' }}>
            <a href={whatsappHref(s)} className="btn btn-primary">
              <WaIcon /> Free hair assessment on WhatsApp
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
