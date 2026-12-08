import type { Metadata } from 'next'
import { getContact, getSettings, whatsappHref } from '@/lib/cms'
import { buildMetadata } from '@/lib/seo'
import { Check, Img, SectionHead } from '@/components/ui'
import { BookingForm } from './BookingForm'

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContact()
  return buildMetadata(c.meta, { title: 'Contact & booking', description: c.hero?.intro }, '/contact')
}

export default async function ContactPage() {
  const [c, s] = await Promise.all([getContact(), getSettings()])
  const wa = whatsappHref(s)
  const concerns = c.booking?.concernOptions?.map((o) => o.label) ?? ['Not sure yet']

  const actions = [
    { href: wa, kicker: 'Fastest reply', title: 'WhatsApp us', text: `${s.whatsappDisplay ?? ''} · Send photos for a free first view`, image: c.cards?.whatsappImage, hint: 'Photo: woman typing on her phone, face not shown', primary: true },
    { href: s.phoneNumber ? `tel:${s.phoneNumber}` : '#visit', kicker: 'Speak to us', title: 'Call the clinic', text: s.phoneDisplay ?? '', image: c.cards?.callImage, hint: 'Photo: front desk' },
    { href: '#visit', kicker: 'In person', title: 'Visit us', text: 'Subang Jaya, Selangor · By appointment', image: c.cards?.visitImage, hint: 'Photo: clinic entrance' },
  ]

  return (
    <>
      <section className="wrap section split" style={{ paddingTop: 72, paddingBottom: 56 }}>
        <div className="main">
          <SectionHead as="h1" {...c.hero} />
        </div>
        <div className="side" style={{ maxWidth: 420, marginInline: 'auto' }}>
          <Img media={c.hero?.image} hint={c.hero?.imageHint ?? 'Photo: calm moment at home'} className="arch hero-photo" priority sizes="420px" />
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 90 }}>
        <div className="grid swipe" style={{ ['--min' as string]: '300px' }}>
          {actions.map((a) => (
            <a key={a.title} href={a.href} className="card" style={a.primary ? { background: 'var(--rose)', color: '#fff', border: 0 } : undefined}>
              <Img media={a.image} hint={a.hint} sizes="(max-width: 820px) 100vw, 33vw" />
              <div className="card-body">
                <span className="eyebrow" style={a.primary ? { color: '#f6d7df' } : undefined}>{a.kicker}</span>
                <span style={{ fontFamily: 'var(--serif)', fontSize: 28 }}>{a.title}</span>
                <span style={{ fontSize: 15, opacity: 0.9 }}>{a.text}</span>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section id="visit" className="band-dark">
        <div className="wrap section split" style={{ alignItems: 'stretch' }}>
          <div className="main" style={{ gap: 0 }}>
            <SectionHead {...c.visit} dark />
            <div style={{ marginTop: 24 }}>
              {[
                ['Address', [s.clinicName, s.address].filter(Boolean).join('\n')],
                ['Hours', s.hours],
                ['Parking', s.parking],
                ['Transport', s.transport],
              ]
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k} className="info-row">
                    <span>{k}</span>
                    <span className="pre">{v}</span>
                  </div>
                ))}
            </div>
            <div className="btn-row" style={{ marginTop: 24 }}>
              {s.googleMapsUrl && (
                <a href={s.googleMapsUrl} className="btn btn-pink btn-sm" target="_blank" rel="noopener noreferrer">
                  Open in Google Maps
                </a>
              )}
              {s.wazeUrl && (
                <a href={s.wazeUrl} className="btn btn-ghost btn-sm" target="_blank" rel="noopener noreferrer">
                  Open in Waze
                </a>
              )}
            </div>
          </div>
          <div className="side">
            <Img media={c.visit?.image} hint={c.visit?.imageHint} dark sizes="(max-width: 820px) 100vw, 40vw" />
          </div>
        </div>
      </section>

      <section id="book" className="wrap section layout-rail" style={{ scrollMarginTop: 24 }}>
        <div className="content stack" style={{ gap: 18 }}>
          <SectionHead {...c.booking} />
          <BookingForm concerns={concerns} replyTime={s.replyTime} />
        </div>
        <aside className="panel" style={{ background: 'var(--alt)', position: 'static' }}>
          <Img media={c.booking?.asideImage} hint="Photo: private consultation room" className="flat" sizes="360px" />
          <div className="panel-body" style={{ gap: 14 }}>
            <h3 style={{ fontSize: 24 }}>Good to know</h3>
            {c.booking?.goodToKnow?.map((n) => <Check key={n.id}>{n.text}</Check>)}
            {s.email && (
              <p className="muted">
                Email: <a href={`mailto:${s.email}`}>{s.email}</a>
              </p>
            )}
          </div>
        </aside>
      </section>
    </>
  )
}
