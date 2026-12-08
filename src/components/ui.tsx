import Image from 'next/image'
import type { ReactNode } from 'react'
import { asMedia } from '@/lib/cms'

/** CMS image, or a soft labelled placeholder that tells editors which photo belongs there. */
export function Img({
  media,
  hint,
  className = '',
  sizes = '(max-width: 820px) 100vw, 50vw',
  priority,
  dark,
}: {
  media: unknown
  hint?: string | null
  className?: string
  sizes?: string
  priority?: boolean
  dark?: boolean
}) {
  const m = asMedia(media)
  // Payload returns photos served by this site as absolute URLs; next/image needs them relative to treat them as local.
  const src = m?.url?.replace(/^https?:\/\/[^/]+(?=\/api\/media\/)/, '')
  if (m && src) {
    return (
      <div className={`img ${className}`}>
        <Image
          src={src}
          alt={m.alt || ''}
          fill
          sizes={sizes}
          priority={priority}
          style={{ objectFit: 'cover', objectPosition: `${m.focalX ?? 50}% ${m.focalY ?? 50}%` }}
        />
      </div>
    )
  }
  return (
    <div className={`img placeholder ${dark ? 'dark' : ''} ${className}`} role="img" aria-label={hint || 'Photo coming soon'}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <rect x="3" y="6" width="18" height="14" rx="2" />
        <circle cx="12" cy="13" r="3.5" />
        <path d="M8 6l1.5-2h5L16 6" />
      </svg>
      <span>{hint || 'Photo coming soon'}</span>
    </div>
  )
}

export function SectionHead({
  eyebrow,
  heading,
  accent,
  intro,
  dark,
  as = 'h2',
}: {
  eyebrow?: string | null
  heading?: string | null
  accent?: string | null
  intro?: string | null
  dark?: boolean
  as?: 'h1' | 'h2'
  // Lets a whole CMS section group be spread in; extra fields are ignored.
  [extra: string]: unknown
}) {
  const H = as
  return (
    <div className={`section-head ${dark ? 'on-dark' : ''}`}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      {(heading || accent) && (
        <H className={as === 'h1' ? 'display' : undefined}>
          {heading} {accent && <em>{accent}</em>}
        </H>
      )}
      {intro && <p className="lead">{intro}</p>}
    </div>
  )
}

export function Faq({ items }: { items?: { question: string; answer: string; id?: string | null }[] | null }) {
  if (!items?.length) return null
  return (
    <div className="faq">
      {items.map((f, i) => (
        <details key={f.id ?? i} open={i === 0}>
          <summary>
            <span>{f.question}</span>
            <span className="faq-icon" aria-hidden="true">+</span>
          </summary>
          <p>{f.answer}</p>
        </details>
      ))}
    </div>
  )
}

export function Check({ children }: { children: ReactNode }) {
  return (
    <div className="check">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M5 12l4 4 10-10" />
      </svg>
      <span>{children}</span>
    </div>
  )
}

export function WaIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M21 12a9 9 0 0 1-13.4 7.9L3 21l1.2-4.4A9 9 0 1 1 21 12z" />
    </svg>
  )
}

export function JsonLd({ data }: { data: object | null }) {
  if (!data) return null
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}

/** Closing banner with a dimmed background photo. */
export function CtaBanner({
  heading,
  accent,
  intro,
  image,
  children,
}: {
  heading?: string | null
  accent?: string | null
  intro?: string | null
  image?: unknown
  children: ReactNode
}) {
  const m = asMedia(image)
  return (
    <section className="cta-banner">
      {m?.url && (
        <Image src={m.url.replace(/^https?:\/\/[^/]+(?=\/api\/media\/)/, '')} alt="" fill sizes="100vw" style={{ objectFit: 'cover' }} />
      )}
      <div className="cta-banner__shade" aria-hidden="true" />
      <div className="wrap cta-banner__inner">
        <h2>
          {heading} {accent && <em>{accent}</em>}
        </h2>
        {intro && <p className="lead">{intro}</p>}
        <div className="btn-row" style={{ justifyContent: 'center' }}>
          {children}
        </div>
      </div>
    </section>
  )
}
