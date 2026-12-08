'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

type IconName = 'home' | 'inbox' | 'page' | 'sparkle' | 'pen' | 'people' | 'award' | 'image' | 'gear' | 'key' | 'user'
export type NavLink = { href: string; label: string; icon: IconName; badge?: number; exact?: boolean }
export type NavSection = { title: string; links: NavLink[] }

const paths: Record<IconName, string> = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  inbox: 'M3 13l3-8h12l3 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM3 13h5l1 3h6l1-3h5',
  page: 'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7',
  sparkle: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
  pen: 'M4 20l4-1 11-11-3-3L5 16zM14 6l3 3',
  people: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 11a3 3 0 1 0 0-6M22 21a6 6 0 0 0-4-5.6',
  award: 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 14L7 22l5-3 5 3-1.5-8',
  image: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15.5 9.5a1.5 1.5 0 1 0 0-.1',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7 7 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z',
  key: 'M15 7a4 4 0 1 1-3.5 6L4 20.5V17h3v-3h3l1.5-1.5A4 4 0 0 1 15 7z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
}

function Icon({ name }: { name: IconName }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}

export function SidebarLinks({ sections }: { sections: NavSection[] }) {
  const pathname = usePathname() || ''
  const isActive = (l: NavLink) => (l.exact ? pathname === l.href : pathname === l.href || pathname.startsWith(`${l.href}/`))

  return (
    <div className="clinic-sidebar__sections">
      {sections.map((s) => (
        <div key={s.title || 'top'} className="clinic-sidebar__section">
          {s.title && <span className="clinic-sidebar__title">{s.title}</span>}
          {s.links.map((l) => {
            const active = isActive(l)
            return (
              <Link key={l.href} href={l.href} className={`clinic-sidebar__link${active ? ' is-active' : ''}`} aria-current={active ? 'page' : undefined}>
                <Icon name={l.icon} />
                <span>{l.label}</span>
                {!!l.badge && <span className="clinic-sidebar__badge" aria-label={`${l.badge} new`}>{l.badge}</span>}
              </Link>
            )
          })}
        </div>
      ))}
    </div>
  )
}
