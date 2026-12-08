import Link from 'next/link'
import type { AdminViewServerProps, Payload, ServerProps, TypedUser } from 'payload'
import { hasRole, roleOf } from '@/access/roles'

/** Counts "[...]" placeholders left in a CMS document so the team can see what is still unfinished. */
function countPlaceholders(value: unknown): number {
  if (typeof value === 'string') return (value.match(/\[[^\]\n]{1,80}\]/g) ?? []).length
  if (Array.isArray(value)) return value.reduce<number>((n, v) => n + countPlaceholders(v), 0)
  if (value && typeof value === 'object') return Object.values(value).reduce<number>((n, v) => n + countPlaceholders(v), 0)
  return 0
}

const fmt = (d: string) => new Date(d).toLocaleString('en-MY', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const ROLE_LABEL = { admin: 'Admin', editor: 'Marketing editor', frontdesk: 'Front desk' } as const
const STATUS_STYLE: Record<string, string> = { new: 'is-new', contacted: 'is-contacted', booked: 'is-booked', closed: 'is-closed' }

function Stat({ value, label, href, tone }: { value: number | string; label: string; href?: string; tone?: 'rose' | 'warn' }) {
  const body = (
    <>
      <span className="cms-stat__value">{value}</span>
      <span className="cms-stat__label">{label}</span>
    </>
  )
  const cls = `cms-stat${tone ? ` cms-stat--${tone}` : ''}`
  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  )
}

async function bookings(payload: Payload) {
  const count = (status: string) =>
    payload.count({ collection: 'enquiries', where: { status: { equals: status } }, overrideAccess: true }).then((r) => r.totalDocs)
  const monthStart = new Date()
  monthStart.setDate(1)
  monthStart.setHours(0, 0, 0, 0)
  const [n, c, b, month, latest] = await Promise.all([
    count('new'),
    count('contacted'),
    count('booked'),
    payload
      .count({ collection: 'enquiries', where: { createdAt: { greater_than_equal: monthStart.toISOString() } }, overrideAccess: true })
      .then((r) => r.totalDocs),
    payload.find({ collection: 'enquiries', sort: '-createdAt', limit: 8, depth: 0, overrideAccess: true }),
  ])
  return { n, c, b, month, latest: latest.docs }
}

async function website(payload: Payload) {
  const [settings, home, about, contact, treatments, posts, drafts, photos] = await Promise.all([
    payload.findGlobal({ slug: 'settings', depth: 0 }),
    payload.findGlobal({ slug: 'home', depth: 0 }),
    payload.findGlobal({ slug: 'about', depth: 0 }),
    payload.findGlobal({ slug: 'contact', depth: 0 }),
    payload.find({ collection: 'treatments', depth: 0, limit: 100 }),
    payload.count({ collection: 'posts', where: { _status: { equals: 'published' } } }),
    payload.count({ collection: 'posts', where: { _status: { equals: 'draft' } } }),
    payload.count({ collection: 'media' }),
  ])
  const todo = [
    { label: 'Clinic details', href: '/admin/globals/settings', n: countPlaceholders(settings) },
    { label: 'Home page', href: '/admin/globals/home', n: countPlaceholders(home) },
    { label: 'About page', href: '/admin/globals/about', n: countPlaceholders(about) },
    { label: 'Contact page', href: '/admin/globals/contact', n: countPlaceholders(contact) },
    ...treatments.docs.map((t) => ({ label: t.title, href: `/admin/collections/treatments/${t.id}`, n: countPlaceholders(t) })),
  ].filter((t) => t.n > 0)
  const recent = [
    { label: 'Home page', href: '/admin/globals/home', at: home.updatedAt },
    { label: 'About page', href: '/admin/globals/about', at: about.updatedAt },
    { label: 'Contact page', href: '/admin/globals/contact', at: contact.updatedAt },
    { label: 'Clinic details', href: '/admin/globals/settings', at: settings.updatedAt },
    ...treatments.docs.map((t) => ({ label: t.title, href: `/admin/collections/treatments/${t.id}`, at: t.updatedAt })),
  ]
    .filter((r): r is { label: string; href: string; at: string } => Boolean(r.at))
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 5)
  return { todo, recent, treatments: treatments.totalDocs, posts: posts.totalDocs, drafts: drafts.totalDocs, photos: photos.totalDocs }
}

/** The CMS home screen. What each person sees depends on their role. */
export async function AdminDashboard(props: Partial<ServerProps & AdminViewServerProps>) {
  const payload = props.payload ?? props.initPageResult?.req.payload
  const user = (props.user ?? props.initPageResult?.req.user) as (TypedUser & { name?: string; email?: string }) | null | undefined
  if (!payload || !user) return null

  const role = roleOf(user)
  const can = (...r: Parameters<typeof hasRole>) => hasRole(...r)(user)
  const [bk, web, staff] = await Promise.all([
    can('admin', 'frontdesk') ? bookings(payload) : null,
    can('admin', 'editor') ? website(payload) : null,
    can('admin') ? payload.find({ collection: 'users', depth: 0, limit: 50, sort: 'name', overrideAccess: true }) : null,
  ])
  const first = user.name?.split(' ')[0] || user.email?.split('@')[0]
  const today = new Date().toLocaleDateString('en-MY', { weekday: 'long', day: 'numeric', month: 'long' })
  const totalTodo = web?.todo.reduce((n, t) => n + t.n, 0) ?? 0

  return (
    <div className="cms-dash gutter--left gutter--right">
      <header className="cms-dash__head">
        <div>
          <span className="cms-dash__date">{today}</span>
          <h1>Hello{first ? `, ${first}` : ''}</h1>
          <p>
            Signed in as <strong>{role ? ROLE_LABEL[role] : 'staff'}</strong>.{' '}
            {role === 'frontdesk' ? 'New booking requests from the website appear here.' : 'Changes you save go live on the website straight away.'}
          </p>
        </div>
        <div className="cms-dash__actions">
          {can('admin', 'editor') && (
            <Link href="/admin/collections/posts/create" className="btn btn--style-secondary btn--size-medium">
              New article
            </Link>
          )}
          <a href={process.env.NEXT_PUBLIC_SERVER_URL || '/'} target="_blank" rel="noopener noreferrer" className="btn btn--style-primary btn--size-medium">
            View website ↗
          </a>
        </div>
      </header>

      {bk && (
        <section className="cms-panel">
          <div className="cms-panel__head">
            <h2>Booking requests</h2>
            <Link href="/admin/collections/enquiries">See all →</Link>
          </div>
          <div className="cms-stats">
            <Stat value={bk.n} label="New — reply today" href="/admin/collections/enquiries?where[status][equals]=new" tone={bk.n ? 'rose' : undefined} />
            <Stat value={bk.c} label="Contacted" href="/admin/collections/enquiries?where[status][equals]=contacted" />
            <Stat value={bk.b} label="Booked" href="/admin/collections/enquiries?where[status][equals]=booked" />
            <Stat value={bk.month} label="This month" />
          </div>
          {bk.latest.length ? (
            <div className="cms-table">
              {bk.latest.map((e) => (
                <div key={e.id} className="cms-table__row">
                  <Link href={`/admin/collections/enquiries/${e.id}`} className="cms-table__name">
                    {e.name}
                  </Link>
                  <span className="cms-table__muted">{e.concern || '—'}</span>
                  <span className="cms-table__muted">{fmt(e.createdAt)}</span>
                  <span className={`cms-pill ${STATUS_STYLE[e.status ?? 'new'] ?? ''}`}>{e.status}</span>
                  <a href={`https://wa.me/${e.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="cms-table__wa">
                    WhatsApp ↗
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <p className="cms-empty">No booking requests yet. They arrive here from the website&apos;s booking form.</p>
          )}
        </section>
      )}

      {web && (
        <div className="cms-grid">
          <section className="cms-panel">
            <div className="cms-panel__head">
              <h2>Website</h2>
            </div>
            <div className="cms-stats">
              <Stat value={web.treatments} label="Treatment pages" href="/admin/collections/treatments" />
              <Stat value={web.posts} label={`Articles${web.drafts ? ` · ${web.drafts} draft` : ''}`} href="/admin/collections/posts" />
              <Stat value={web.photos} label="Photos" href="/admin/collections/media" />
              <Stat value={totalTodo} label="[Placeholders] left" tone={totalTodo ? 'warn' : undefined} />
            </div>
            {web.todo.length > 0 && (
              <>
                <h3>Before launch: replace the [bracketed] text</h3>
                <div className="cms-chips">
                  {web.todo.map((t) => (
                    <Link key={t.href} href={t.href} className="cms-chip">
                      {t.label} <strong>{t.n}</strong>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </section>

          <section className="cms-panel">
            <div className="cms-panel__head">
              <h2>Recently edited</h2>
            </div>
            <div className="cms-list">
              {web.recent.map((r) => (
                <Link key={r.href} href={r.href} className="cms-list__row">
                  <span>{r.label}</span>
                  <span className="cms-table__muted">{fmt(r.at)}</span>
                </Link>
              ))}
            </div>
            <h3>Quick edits</h3>
            <div className="cms-list">
              {[
                ['Phone, WhatsApp & address', '/admin/globals/settings'],
                ['Google titles: Home page → SEO tab', '/admin/globals/home'],
                ['Upload photos', '/admin/collections/media/create'],
              ].map(([label, href]) => (
                <Link key={href} href={href} className="cms-list__row">
                  <span>{label}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      )}

      {staff && (
        <section className="cms-panel">
          <div className="cms-panel__head">
            <h2>Staff access</h2>
            <Link href="/admin/collections/users/create" className="btn btn--style-primary btn--size-small" style={{ margin: 0 }}>
              + Add staff member
            </Link>
          </div>
          <div className="cms-table">
            {staff.docs.map((s) => (
              <Link key={s.id} href={`/admin/collections/users/${s.id}`} className="cms-table__row">
                <span className="cms-table__name">{s.name}</span>
                <span className="cms-table__muted">{s.email}</span>
                <span className="cms-table__muted" />
                <span className="cms-pill">{ROLE_LABEL[s.role as keyof typeof ROLE_LABEL]}</span>
                <span className={`cms-pill ${s.active === false ? 'is-closed' : 'is-booked'}`}>{s.active === false ? 'Blocked' : 'Active'}</span>
              </Link>
            ))}
          </div>
          <p className="cms-empty">
            Each person gets their own login. Front desk only sees booking requests; marketing editors only see website content.
          </p>
        </section>
      )}
    </div>
  )
}
