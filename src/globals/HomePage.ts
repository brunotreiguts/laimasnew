import type { GlobalConfig } from 'payload'

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  access: {
    read: () => true,
  },
  fields: [
    { name: 'eyebrow', type: 'text', localized: true, required: true },
    { name: 'heading', type: 'text', localized: true, required: true },
    { name: 'introText', type: 'textarea', localized: true, required: true },
    { name: 'secondaryText', type: 'textarea', localized: true },
    { name: 'primaryCtaLabel', type: 'text', localized: true, required: true },
    { name: 'secondaryCtaLabel', type: 'text', localized: true, required: true },
    {
      name: 'stats',
      type: 'array',
      minRows: 0,
      maxRows: 4,
      fields: [
        { name: 'value', type: 'text', required: true },
        { name: 'label', type: 'text', localized: true, required: true },
      ],
    },
  ],
}
