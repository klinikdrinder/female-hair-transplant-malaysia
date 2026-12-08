import type { CollectionConfig } from 'payload'
import { revalidateAfterChange } from '../hooks/revalidate'
import { canEditContent, hiddenUnless } from '../access/roles'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Photo', plural: 'Photos & media' },
  admin: { group: 'Website', hidden: hiddenUnless('admin', 'editor') },
  access: {
    read: () => true,
    create: canEditContent,
    update: canEditContent,
    delete: canEditContent,
  },
  hooks: { afterChange: [revalidateAfterChange] },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      admin: { description: 'Describe the photo for screen readers and Google, e.g. "Consultation room at the Subang Jaya clinic"' },
    },
  ],
  upload: {
    mimeTypes: ['image/*'],
    focalPoint: true,
    imageSizes: [
      { name: 'card', width: 800, height: 600, position: 'centre' },
      { name: 'large', width: 1600 },
    ],
  },
}
