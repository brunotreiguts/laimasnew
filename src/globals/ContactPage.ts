import type { GlobalConfig } from 'payload'

export const ContactPage: GlobalConfig = {
  slug: 'contact-page',
  access: {
    read: () => true,
  },
  fields: [
    { name: 'eyebrow', type: 'text', localized: true, required: true },
    { name: 'heading', type: 'text', localized: true, required: true },
    { name: 'introText', type: 'textarea', localized: true, required: true },
    { name: 'pricingPolicyText', type: 'text', localized: true, required: true },
    {
      name: 'directionsText',
      type: 'textarea',
      localized: true,
      required: false,
      admin: { description: '"Pie mums var nokļūt" — public transport lines, parking, etc.' },
    },
  ],
}
