import type { GlobalConfig } from 'payload'
import { image } from '../fields/helpers'
import { revalidateAfterChange } from '../hooks/revalidate'
import { canEditContent, hiddenUnless } from '../access/roles'

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Clinic details',
  admin: { group: 'Settings', hidden: hiddenUnless('admin', 'editor'), description: 'Used everywhere on the website: header, footer, contact page and Google.' },
  access: { read: () => true, update: canEditContent },
  hooks: { afterChange: [revalidateAfterChange] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Brand',
          fields: [
            {
              name: 'logo',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Shown in the website header. Use a PNG with a transparent background, about 1000 px wide.' },
            },
            { name: 'brandName', type: 'text', required: true, defaultValue: '[Brand name]' },
            { name: 'tagline', type: 'text', defaultValue: 'Female Hair Transplant Malaysia' },
            { name: 'siteUrl', type: 'text', defaultValue: 'https://femalehairtransplantmalaysia.com' },
            image('defaultShareImage', 'Image shown when a page is shared on WhatsApp or Facebook'),
          ],
        },
        {
          label: 'Contact',
          fields: [
            { name: 'whatsappNumber', type: 'text', admin: { description: 'Digits only with country code, e.g. 60123456789' } },
            { name: 'whatsappDisplay', type: 'text', admin: { description: 'As shown on the site, e.g. +60 12-345 6789' } },
            { name: 'whatsappMessage', type: 'text', defaultValue: 'Hi, I would like a free hair assessment.' },
            { name: 'phoneNumber', type: 'text', admin: { description: 'For tap-to-call, e.g. +60379321818' } },
            { name: 'phoneDisplay', type: 'text' },
            { name: 'email', type: 'email' },
            { name: 'replyTime', type: 'text', defaultValue: '24 working hours' },
          ],
        },
        {
          label: 'Location',
          fields: [
            { name: 'clinicName', type: 'text', admin: { description: 'Registered name of the licensed clinic' } },
            { name: 'address', type: 'textarea' },
            { name: 'hours', type: 'textarea' },
            { name: 'parking', type: 'text' },
            { name: 'transport', type: 'text' },
            { name: 'googleMapsUrl', type: 'text' },
            { name: 'wazeUrl', type: 'text' },
          ],
        },
        {
          label: 'Compliance',
          fields: [
            { name: 'companyLine', type: 'text', admin: { description: 'e.g. Inder Aesthetic Sdn Bhd (1118837-A)' } },
            { name: 'kkmLicence', type: 'text', label: 'KKM licence / registration no.' },
            { name: 'kkliuNumber', type: 'text', label: 'MAB approval (KKLIU) no.' },
            {
              name: 'disclaimer',
              type: 'textarea',
              defaultValue: 'Results vary by individual. Consultation required. This website does not replace medical advice.',
            },
            { name: 'assessmentPrice', type: 'text', defaultValue: 'RM [—]', admin: { description: 'Price shown on assessment cards' } },
            { name: 'privacyNotice', type: 'richText', admin: { description: 'PDPA privacy notice shown at /privacy' } },
          ],
        },
      ],
    },
  ],
}
