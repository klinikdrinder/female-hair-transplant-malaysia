import type { GlobalConfig } from 'payload'
import { cards, faqs, image, sectionHeader, simpleList, stats } from '../fields/helpers'
import { revalidateAfterChange } from '../hooks/revalidate'
import { canEditContent, hiddenUnless } from '../access/roles'

const base = (slug: string, label: string): Omit<GlobalConfig, 'fields'> => ({
  slug,
  label,
  admin: { group: 'Pages', hidden: hiddenUnless('admin', 'editor') },
  access: { read: () => true, update: canEditContent },
  hooks: { afterChange: [revalidateAfterChange] },
})

const hero = (withImage = true) => ({
  name: 'hero',
  type: 'group' as const,
  fields: [...sectionHeader({ intro: true }), ...(withImage ? [image('image'), { name: 'imageHint', type: 'text' as const }] : [])],
})

export const HomePage: GlobalConfig = {
  ...base('home', 'Home page'),
  fields: [
    {
      type: 'tabs',
      tabs: [
        { label: 'Hero', fields: [hero(), simpleList('trustPoints'), stats('stats')] },
        {
          label: 'Concerns',
          fields: [{ name: 'concerns', type: 'group', fields: [...sectionHeader({ intro: true }), cards('items')] }],
        },
        {
          label: 'Why women-only',
          fields: [{ name: 'why', type: 'group', fields: [...sectionHeader({ intro: true }), cards('items')] }],
        },
        {
          label: 'Treatments',
          fields: [
            {
              name: 'treatments',
              type: 'group',
              fields: [
                ...sectionHeader(),
                cards('items', [
                  { name: 'tag', type: 'text' },
                  { name: 'bestFor', type: 'text' },
                  { name: 'link', type: 'relationship', relationTo: 'treatments', admin: { description: 'Optional page this card opens' } },
                ]),
              ],
            },
          ],
        },
        {
          label: 'Doctor',
          fields: [
            {
              name: 'doctor',
              type: 'group',
              fields: [...sectionHeader({ intro: true }), simpleList('credentials'), image('image'), { name: 'imageHint', type: 'text' }],
            },
          ],
        },
        {
          label: 'Process',
          fields: [{ name: 'process', type: 'group', fields: [...sectionHeader(), cards('steps'), { name: 'note', type: 'text' }] }],
        },
        {
          label: 'Cost',
          fields: [{ name: 'cost', type: 'group', fields: [...sectionHeader({ intro: true }), { name: 'cardLabel', type: 'text' }, { name: 'cardText', type: 'textarea' }, image('image'), { name: 'imageHint', type: 'text' }] }],
        },
        { label: 'FAQ', fields: [image('faqImage', 'Photo beside the questions'), faqs()] },
        {
          label: 'Closing banner',
          fields: [
            {
              name: 'cta',
              type: 'group',
              fields: [
                { name: 'heading', type: 'text', defaultValue: 'Ready to talk,' },
                { name: 'accent', type: 'text', defaultValue: 'woman to woman?' },
                { name: 'intro', type: 'textarea', defaultValue: 'Send a few photos on WhatsApp for a free first view, or book a private consultation in Subang Jaya.' },
                image('image', 'Background photo (shown dimmed behind the text)'),
              ],
            },
          ],
        },
      ],
    },
  ],
}

export const AboutPage: GlobalConfig = {
  ...base('about', 'About page'),
  fields: [
    {
      type: 'tabs',
      tabs: [
        { label: 'Hero', fields: [hero(), stats('stats')] },
        {
          label: 'Story',
          fields: [
            {
              name: 'story',
              type: 'group',
              fields: [
                ...sectionHeader(),
                simpleList('paragraphs', 'text'),
                { name: 'quote', type: 'textarea' },
                { name: 'quoteBy', type: 'text' },
                image('image'),
                { name: 'imageHint', type: 'text' },
              ],
            },
          ],
        },
        {
          label: 'Founder',
          fields: [
            {
              name: 'founder',
              type: 'group',
              fields: [...sectionHeader({ intro: true }), simpleList('credentials'), image('image'), { name: 'imageHint', type: 'text' }],
            },
          ],
        },
        { label: 'Team', fields: [{ name: 'team', type: 'group', fields: sectionHeader() }] },
        { label: 'Values', fields: [{ name: 'values', type: 'group', fields: [...sectionHeader(), cards('items')] }] },
        { label: 'Awards', fields: [{ name: 'awards', type: 'group', fields: sectionHeader() }] },
        { label: 'Call to action', fields: [{ name: 'cta', type: 'group', fields: [...sectionHeader({ intro: true }), image('image', 'Background photo (shown dimmed behind the text)')] }] },
      ],
    },
  ],
}

export const ContactPage: GlobalConfig = {
  ...base('contact', 'Contact page'),
  fields: [
    {
      type: 'tabs',
      tabs: [
        { label: 'Hero', fields: [hero()] },
        {
          label: 'Contact cards',
          fields: [
            {
              name: 'cards',
              type: 'group',
              fields: [
                { name: 'whatsappImage', type: 'upload', relationTo: 'media' },
                { name: 'callImage', type: 'upload', relationTo: 'media' },
                { name: 'visitImage', type: 'upload', relationTo: 'media' },
              ],
            },
          ],
        },
        { label: 'Clinic', fields: [{ name: 'visit', type: 'group', fields: [...sectionHeader(), image('image'), { name: 'imageHint', type: 'text' }] }] },
        {
          label: 'Booking',
          fields: [
            {
              name: 'booking',
              type: 'group',
              fields: [
                ...sectionHeader(),
                simpleList('concernOptions', 'label'),
                simpleList('goodToKnow'),
                image('asideImage'),
              ],
            },
          ],
        },
      ],
    },
  ],
}

export const JournalPage: GlobalConfig = {
  ...base('journal', 'Journal page'),
  fields: [hero()],
}
