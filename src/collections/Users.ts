import { APIError, type Access, type CollectionConfig } from 'payload'
import { isAdmin, isAdminField, ROLE_OPTIONS, roleOf } from '../access/roles'

export { isAdmin }

/** Admins see everyone; other staff only see and edit their own account. */
const adminOrSelf: Access = ({ req }) => (roleOf(req.user) === 'admin' ? true : roleOf(req.user) ? { id: { equals: req.user!.id } } : false)

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Staff member', plural: 'Staff access' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role', 'active', 'updatedAt'],
    group: 'Settings',
    description:
      'Give each person their own login. Admin: everything. Marketing editor: website content, photos and SEO. Front desk: booking requests only. Untick "Active" to remove someone\'s access straight away.',
  },
  auth: {
    tokenExpiration: 60 * 60 * 8, // 8-hour sessions
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
  },
  access: {
    // The very first login (made on the welcome screen) is allowed; after that only admins add staff.
    create: async ({ req }) => {
      if (roleOf(req.user) === 'admin') return true
      const { totalDocs } = await req.payload.count({ collection: 'users' })
      return totalDocs === 0
    },
    read: adminOrSelf,
    update: adminOrSelf,
    delete: isAdmin,
    // Deactivated staff cannot open the dashboard at all.
    admin: ({ req }) => Boolean(req.user) && (req.user as { active?: boolean }).active !== false,
  },
  hooks: {
    beforeValidate: [
      async ({ data, operation, req }) => {
        // Whoever creates the first login becomes an admin.
        if (operation === 'create' && data) {
          const { totalDocs } = await req.payload.count({ collection: 'users' })
          if (totalDocs === 0) {
            data.role = 'admin'
            data.active = true
          }
        }
        return data
      },
    ],
    beforeLogin: [
      ({ user }) => {
        if ((user as { active?: boolean }).active === false) throw new APIError('This login has been blocked. Please ask a clinic admin.', 403, null, true)
        return user
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      options: ROLE_OPTIONS.map((o) => ({ ...o })),
      access: { update: isAdminField },
      admin: { position: 'sidebar', description: 'Only admins can change roles.' },
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      access: { update: isAdminField },
      admin: { position: 'sidebar', description: 'Untick to block this login.' },
    },
    { name: 'phone', type: 'text', admin: { description: 'Optional, for the team directory' } },
  ],
}
