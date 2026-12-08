import type { Field } from 'payload'

/** Eyebrow + heading with an italic accent phrase + optional intro. */
export const sectionHeader = (opts: { intro?: boolean } = {}): Field[] => [
  {
    type: 'row',
    fields: [
      { name: 'eyebrow', type: 'text', admin: { width: '33%', description: 'Small gold label above the heading' } },
      { name: 'heading', type: 'text', admin: { width: '33%' } },
      { name: 'accent', type: 'text', admin: { width: '33%', description: 'Italic coloured words after the heading' } },
    ],
  },
  ...(opts.intro ? [{ name: 'intro', type: 'textarea' } as Field] : []),
]

export const image = (name = 'image', description?: string): Field => ({
  name,
  type: 'upload',
  relationTo: 'media',
  admin: { description: description ?? 'Leave empty to show a labelled placeholder' },
})

/** Cards with a title, text and picture. */
export const cards = (name: string, extra: Field[] = []): Field => ({
  name,
  type: 'array',
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'body', type: 'textarea' },
    ...extra,
    image('image'),
    { name: 'imageHint', type: 'text', admin: { description: 'What photo belongs here (shown while no image is set)' } },
  ],
})

export const faqs = (name = 'faqs'): Field => ({
  name,
  type: 'array',
  labels: { singular: 'Question', plural: 'FAQ' },
  fields: [
    { name: 'question', type: 'text', required: true },
    { name: 'answer', type: 'textarea', required: true },
  ],
})

export const stats = (name = 'stats'): Field => ({
  name,
  type: 'array',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'value', type: 'text', required: true, admin: { width: '40%' } },
        { name: 'label', type: 'text', required: true, admin: { width: '60%' } },
      ],
    },
  ],
})

export const simpleList = (name: string, label = 'text'): Field => ({
  name,
  type: 'array',
  fields: [{ name: label, type: 'text', required: true }],
})

export const slugField = (from = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: { position: 'sidebar', description: 'Web address, e.g. female-hair-transplant' },
  hooks: {
    beforeValidate: [
      ({ value, data }) =>
        value ||
        String(data?.[from] ?? '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, ''),
    ],
  },
})
