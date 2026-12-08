import Link from 'next/link'
import type { ServerProps } from 'payload'

/** Counts "[...]" placeholders left in a CMS document so the team can see what is still unfinished. */
function countPlaceholders(value: unknown): number {
  if (typeof value === 'string') return (value.match(/\[[^\]\n]{1,80}\]/g) ?? []).length
  if (Array.isArray(value)) return value.reduce<number>((n, v) => n + countPlaceholders(v), 0)
  if (value && typeof value === 'object') return Object.values(value).reduce<number>((n, v) => n + countPlaceholders(v), 0)
  return 0
}

const card: React.CSSProperties = {
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: 14,
  padding: 20,
  background: 'var(--theme-elevation-0)',
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  textDecoration: 'none',
  color: 'var(--theme-text)',
}

const fmt = (d: string) => new Date(d).toLocaleString('en-MY', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export async function AdminDashboard({ payload, user }: ServerProps) {
  if (!user) return null

  const [newEnquiries, latest, settings, home, about, contact, treatments, posts, drafts] = await Promise.all([
    payload.count({ collection: 'enquiries', where: { status: { equals: 'new' } } }),
    payload.find({ collection: 'enquiries', sort: '-createdAt', limit: 5, depth: 0 }),
    payload.findGlobal({ slug: 'settings', depth: 0 }),
    payload.findGlobal({ slug: 'home', depth: 0 }),
    payload.findGlobal({ slug: 'about', depth: 0 }),
    payload.findGlobal({ slug: 'contact', depth: 0 }),
    payload.find({ collection: 'treatments', depth: 0, limit: 100 }),
    payload.count({ collection: 'posts', where: { _status: { equals: 'published' } } }),
    payload.count({ collection: 'posts', where: { _status: { equals: 'draft' } } }),
  ])

  const todo = [
    { label: 'Clinic details', href: '/admin/globals/settings', n: countPlaceholders(settings) },
    { label: 'Home page', href: '/admin/globals/home', n: countPlaceholders(home) },
    { label: 'About page', href: '/admin/globals/about', n: countPlaceholders(about) },
    { label: 'Contact page', href: '/admin/globals/contact', n: countPlaceholders(contact) },
    ...treatments.docs.map((t) => ({ label: t.title, href: `/admin/collections/treatments/${t.id}`, n: countPlaceholders(t) })),
  ].filter((t) => t.n > 0)
  const totalTodo = todo.reduce((n, t) => n + t.n, 0)
  const siteUrl = process.env.NEXT_PUBLIC_SERVER_URL || '/'
  const u = user as { name?: string; email?: string }
  const name = u.name?.split(' ')[0] || u.email?.split('@')[0]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28, marginBottom: 40 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontFamily: 'Georgia, serif', fontWeight: 400 }}>Hello{name ? `, ${name}` : ''}</h1>
          <p style={{ margin: '6px 0 0', color: 'var(--theme-elevation-500)' }}>Change any text, photo or Google title here. Changes go live on the website straight away.</p>
        </div>
        <a href={siteUrl} target="_blank" rel="noopener noreferrer" className="btn btn--style-secondary btn--size-medium" style={{ margin: 0 }}>
          View website ↗
        </a>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        <Link href="/admin/collections/enquiries?where[status][equals]=new" style={{ ...card, background: newEnquiries.totalDocs ? '#9C3D54' : card.background, color: newEnquiries.totalDocs ? '#fff' : card.color, border: 0 }}>
          <span style={{ fontSize: 40, fontFamily: 'Georgia, serif' }}>{newEnquiries.totalDocs}</span>
          <span>New booking {newEnquiries.totalDocs === 1 ? 'request' : 'requests'}</span>
        </Link>
        <Link href="/admin/collections/posts" style={card}>
          <span style={{ fontSize: 40, fontFamily: 'Georgia, serif' }}>{posts.totalDocs}</span>
          <span>Published articles{drafts.totalDocs ? ` · ${drafts.totalDocs} draft` : ''}</span>
        </Link>
        <Link href="/admin/collections/treatments" style={card}>
          <span style={{ fontSize: 40, fontFamily: 'Georgia, serif' }}>{treatments.totalDocs}</span>
          <span>Treatment {treatments.totalDocs === 1 ? 'page' : 'pages'}</span>
        </Link>
        <div style={{ ...card, background: totalTodo ? 'var(--theme-warning-100)' : card.background }}>
          <span style={{ fontSize: 40, fontFamily: 'Georgia, serif' }}>{totalTodo}</span>
          <span>[Placeholders] still to fill in</span>
        </div>
      </div>

      {latest.docs.length > 0 && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h3 style={{ margin: 0 }}>Latest booking requests</h3>
          <div style={{ border: '1px solid var(--theme-elevation-150)', borderRadius: 14, overflow: 'hidden' }}>
            {latest.docs.map((e, i) => (
              <div key={e.id} style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', padding: '14px 18px', borderTop: i ? '1px solid var(--theme-elevation-100)' : 0 }}>
                <Link href={`/admin/collections/enquiries/${e.id}`} style={{ fontWeight: 600, minWidth: 160, color: 'var(--theme-text)' }}>
                  {e.name}
                </Link>
                <span style={{ minWidth: 200, color: 'var(--theme-elevation-600)' }}>{e.concern}</span>
                <span style={{ color: 'var(--theme-elevation-500)' }}>{fmt(e.createdAt)}</span>
                <span style={{ marginLeft: 'auto', display: 'flex', gap: 12, alignItems: 'center' }}>
                  <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 100, background: e.status === 'new' ? '#F3EAE3' : 'var(--theme-elevation-100)', color: e.status === 'new' ? '#6E2438' : 'inherit' }}>{e.status}</span>
                  <a href={`https://wa.me/${e.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" style={{ color: '#9C3D54' }}>
                    WhatsApp ↗
                  </a>
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {todo.length > 0 && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h3 style={{ margin: 0 }}>Before launch: replace the [bracketed] text</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {todo.map((t) => (
              <Link key={t.href} href={t.href} style={{ ...card, flexDirection: 'row', padding: '10px 16px', borderRadius: 100 }}>
                {t.label} <strong style={{ color: '#9C3D54' }}>{t.n}</strong>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h3 style={{ margin: 0 }}>Quick edits</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          {[
            ['Phone, WhatsApp & address', '/admin/globals/settings', 'Shown in the header, footer and contact page'],
            ['Home page', '/admin/globals/home', 'Headlines, cards, photos, FAQ, Google title'],
            ['Add a journal article', '/admin/collections/posts/create', 'Write, save as draft, publish when ready'],
            ['Upload photos', '/admin/collections/media', 'Always add a short description'],
          ].map(([label, href, hint]) => (
            <Link key={href} href={href} style={card}>
              <strong>{label} →</strong>
              <span style={{ fontSize: 13, color: 'var(--theme-elevation-500)' }}>{hint}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

export function ViewSiteLink() {
  return (
    <a href={process.env.NEXT_PUBLIC_SERVER_URL || '/'} target="_blank" rel="noopener noreferrer" style={{ display: 'block', padding: '8px 0', color: '#9C3D54', fontWeight: 600 }}>
      View website ↗
    </a>
  )
}
