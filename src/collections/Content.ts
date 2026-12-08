import type { CollectionConfig } from 'payload'
import { isAdmin } from './Users'
import { cards, faqs, image, sectionHeader, simpleList, slugField, stats } from '../fields/helpers'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

const publicRead = { read: () => true }
const hooks = { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] }

export const Treatments: CollectionConfig = {
  slug: 'treatments',
  admin: { useAsTitle: 'title', group: 'Content', defaultColumns: ['title', 'slug', 'updatedAt'] },
  access: publicRead,
  hooks,
  fields: [
    { name: 'title', type: 'text', required: true, admin: { description: 'Short name, e.g. Female hair transplant' } },
    slugField(),
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero',
          fields: [
            { name: 'pill', type: 'text', defaultValue: 'Free first assessment on WhatsApp' },
            ...sectionHeader({ intro: true }),
            image('heroImage'),
            { name: 'heroImageHint', type: 'text' },
            stats('stats'),
          ],
        },
        { label: 'Who it is for', fields: [{ name: 'fits', type: 'group', fields: [...sectionHeader(), cards('items'), { name: 'note', type: 'textarea' }] }] },
        { label: 'Steps', fields: [{ name: 'steps', type: 'group', fields: [...sectionHeader(), cards('items')] }] },
        { label: 'Aftercare', fields: [{ name: 'aftercare', type: 'group', fields: [...sectionHeader(), simpleList('items')] }] },
        { label: 'FAQ', fields: [faqs()] },
        {
          label: 'Side panel',
          fields: [
            image('cardImage'),
            { name: 'cardLabel', type: 'text', defaultValue: "Women's hair assessment" },
            { name: 'cardText', type: 'textarea' },
            { name: 'related', type: 'relationship', relationTo: 'treatments', hasMany: true },
            { name: 'relatedPost', type: 'relationship', relationTo: 'posts' },
          ],
        },
      ],
    },
  ],
}

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Article', plural: 'Journal articles' },
  admin: { useAsTitle: 'title', group: 'Content', defaultColumns: ['title', 'category', 'publishedAt', '_status'] },
  access: {
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
  },
  versions: { drafts: true },
  hooks,
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    { name: 'excerpt', type: 'textarea', admin: { description: 'One or two sentences under the title' } },
    {
      type: 'row',
      fields: [
        { name: 'category', type: 'select', defaultValue: 'hair-loss', options: [
          { label: 'Hair loss in women', value: 'hair-loss' },
          { label: 'Hormones', value: 'hormones' },
          { label: 'Hair care', value: 'hair-care' },
          { label: 'Treatments', value: 'treatments' },
          { label: 'Clinic news', value: 'news' },
        ] },
        { name: 'readTime', type: 'text', defaultValue: '5 min read' },
        { name: 'publishedAt', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
      ],
    },
    image('cover', 'Wide 16:9 photo'),
    { name: 'coverHint', type: 'text' },
    { name: 'author', type: 'relationship', relationTo: 'team' },
    { name: 'medicallyReviewed', type: 'checkbox', defaultValue: true },
    { name: 'content', type: 'richText', required: true },
    faqs(),
    { name: 'ctaText', type: 'text', defaultValue: 'Not sure what type of hair loss you have? Send us three photos and our team will give you a free first view.' },
  ],
}

export const Team: CollectionConfig = {
  slug: 'team',
  labels: { singular: 'Team member', plural: 'Team' },
  admin: { useAsTitle: 'name', group: 'Clinic', defaultColumns: ['name', 'role', 'order'] },
  access: publicRead,
  hooks,
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'role', type: 'text' },
    { name: 'credentials', type: 'text', admin: { description: 'e.g. MBBS · ABHRS Diplomate · LCP' } },
    image('photo'),
    { name: 'showOnAbout', type: 'checkbox', defaultValue: true },
    { name: 'order', type: 'number', defaultValue: 0 },
  ],
}

export const Awards: CollectionConfig = {
  slug: 'awards',
  admin: { useAsTitle: 'title', group: 'Clinic', defaultColumns: ['title', 'year', 'order'] },
  access: publicRead,
  hooks,
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'year', type: 'text' },
    image('image'),
    { name: 'order', type: 'number', defaultValue: 0 },
  ],
}

export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  admin: { useAsTitle: 'name', group: 'Clinic', defaultColumns: ['name', 'phone', 'concern', 'status', 'createdAt'] },
  access: {
    create: () => true, // the website booking form
    // Patient details: admins only (see Team logins).
    read: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 120 },
    { name: 'phone', type: 'text', required: true, maxLength: 40 },
    { name: 'email', type: 'email' },
    { name: 'concern', type: 'text', maxLength: 120 },
    { name: 'preferredDay', type: 'text', maxLength: 40 },
    { name: 'preferredTime', type: 'text', maxLength: 40 },
    { name: 'message', type: 'textarea', maxLength: 2000 },
    { name: 'consent', type: 'checkbox', required: true },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: ['new', 'contacted', 'booked', 'closed'],
      admin: { position: 'sidebar' },
      access: { create: () => false },
    },
  ],
  timestamps: true,
}
