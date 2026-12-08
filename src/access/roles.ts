import type { Access, FieldAccess } from 'payload'

/**
 * Staff roles
 * - admin:     everything, including staff logins and clinic settings
 * - editor:    marketing — website pages, treatments, journal, photos, SEO
 * - frontdesk: booking requests only (patient enquiries)
 */
export type Role = 'admin' | 'editor' | 'frontdesk'

export const ROLE_OPTIONS = [
  { label: 'Admin — everything, including staff access', value: 'admin' },
  { label: 'Marketing editor — website content, photos and SEO', value: 'editor' },
  { label: 'Front desk — booking requests only', value: 'frontdesk' },
] as const

/** A blocked (inactive) login has no role, so every permission check fails at once, even mid-session. */
export const roleOf = (user: unknown): Role | undefined => {
  const u = user as { role?: Role; active?: boolean } | null
  return u && u.active !== false ? u.role : undefined
}

export const hasRole =
  (...roles: Role[]) =>
  (user: unknown) =>
    roles.includes(roleOf(user) as Role)

const accessFor =
  (...roles: Role[]): Access =>
  ({ req }) =>
    hasRole(...roles)(req.user)

export const isAdmin = accessFor('admin')
export const canEditContent = accessFor('admin', 'editor')
export const canHandleEnquiries = accessFor('admin', 'frontdesk')

export const isAdminField: FieldAccess = ({ req }) => roleOf(req.user) === 'admin'

/** Hide a menu item from staff who can't use it. */
export const hiddenUnless =
  (...roles: Role[]) =>
  ({ user }: { user: unknown }) =>
    !hasRole(...roles)(user)
