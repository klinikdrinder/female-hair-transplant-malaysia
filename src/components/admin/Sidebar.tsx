import type { ServerProps } from 'payload'
import { Logout } from '@payloadcms/ui'
import { NavHamburger, NavWrapper } from '@payloadcms/next/client'
import { hasRole, roleOf, type Role } from '@/access/roles'
import { AdminIcon } from './Graphics'
import { SidebarLinks, type NavSection } from './SidebarLinks'

const ROLE_LABEL: Record<Role, string> = { admin: 'Admin', editor: 'Marketing editor', frontdesk: 'Front desk' }

/** The CMS sidebar: sections and links depend on the signed-in person's role. */
export async function Sidebar({ payload, user }: ServerProps) {
  if (!user) return null
  const can = (...roles: Role[]) => hasRole(...roles)(user)
  const role = roleOf(user)

  const newBookings = can('admin', 'frontdesk')
    ? (await payload.count({ collection: 'enquiries', where: { status: { equals: 'new' } }, overrideAccess: true })).totalDocs
    : 0

  const sections: NavSection[] = [
    { title: '', links: [{ href: '/admin', label: 'Dashboard', icon: 'home', exact: true }] },
    ...(can('admin', 'frontdesk')
      ? [{ title: 'Patients', links: [{ href: '/admin/collections/enquiries', label: 'Booking requests', icon: 'inbox' as const, badge: newBookings }] }]
      : []),
    ...(can('admin', 'editor')
      ? [
          {
            title: 'Website pages',
            links: [
              { href: '/admin/globals/home', label: 'Home page', icon: 'page' as const },
              { href: '/admin/globals/about', label: 'About page', icon: 'page' as const },
              { href: '/admin/collections/treatments', label: 'Treatments', icon: 'sparkle' as const },
              { href: '/admin/globals/contact', label: 'Contact page', icon: 'page' as const },
            ],
          },
          {
            title: 'Journal',
            links: [
              { href: '/admin/collections/posts', label: 'Articles', icon: 'pen' as const },
              { href: '/admin/globals/journal', label: 'Journal page', icon: 'page' as const },
            ],
          },
          {
            title: 'Clinic',
            links: [
              { href: '/admin/collections/team', label: 'Doctors & team', icon: 'people' as const },
              { href: '/admin/collections/awards', label: 'Awards', icon: 'award' as const },
              { href: '/admin/collections/media', label: 'Photos & media', icon: 'image' as const },
            ],
          },
        ]
      : []),
    {
      title: 'Settings',
      links: [
        ...(can('admin', 'editor') ? [{ href: '/admin/globals/settings', label: 'Clinic details', icon: 'gear' as const }] : []),
        ...(can('admin') ? [{ href: '/admin/collections/users', label: 'Staff access', icon: 'key' as const }] : []),
        { href: '/admin/account', label: 'My account', icon: 'user' as const },
      ],
    },
  ]

  const u = user as { name?: string; email?: string }
  return (
    <NavWrapper baseClass="nav">
      <nav className="nav__wrap clinic-sidebar" aria-label="CMS">
        <div className="clinic-sidebar__brand">
          <AdminIcon />
          <div>
            <strong>Clinic CMS</strong>
            <span>Women&apos;s hair clinic</span>
          </div>
        </div>
        <SidebarLinks sections={sections} />
        <div className="clinic-sidebar__foot">
          <a href={process.env.NEXT_PUBLIC_SERVER_URL || '/'} target="_blank" rel="noopener noreferrer" className="clinic-sidebar__site">
            View website ↗
          </a>
          <div className="clinic-sidebar__user">
            <div className="clinic-sidebar__avatar" aria-hidden="true">
              {(u.name || u.email || '?').slice(0, 1).toUpperCase()}
            </div>
            <div className="clinic-sidebar__who">
              <strong>{u.name || u.email}</strong>
              <span>{role ? ROLE_LABEL[role] : ''}</span>
            </div>
            <Logout />
          </div>
        </div>
      </nav>
      <div className="nav__header">
        <div className="nav__header-content">
          <NavHamburger baseClass="nav" />
        </div>
      </div>
    </NavWrapper>
  )
}
