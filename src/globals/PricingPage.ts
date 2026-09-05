import type { GlobalConfig } from 'payload'

export const PricingPage: GlobalConfig = {
  slug: 'pricing-page',
  access: {
    read: () => true,
  },
  fields: [
    { name: 'eyebrow', type: 'text', localized: true, required: true },
    { name: 'heading', type: 'text', localized: true, required: true },
    { name: 'introText', type: 'textarea', localized: true, required: true },
  ],
}
