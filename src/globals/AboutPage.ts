import type { GlobalConfig } from 'payload'

export const AboutPage: GlobalConfig = {
  slug: 'about-page',
  access: {
    read: () => true,
  },
  fields: [
    { name: 'heading', type: 'text', localized: true, required: true },
    { name: 'introText', type: 'textarea', localized: true, required: true },
    { name: 'philosophyEyebrow', type: 'text', localized: true, required: true },
    { name: 'philosophyQuote', type: 'text', localized: true, required: true },
    { name: 'philosophyIntro', type: 'textarea', localized: true, required: true },
    {
      name: 'philosophySymbols',
      type: 'array',
      minRows: 0,
      maxRows: 6,
      fields: [
        { name: 'name', type: 'text', localized: true, required: true },
        { name: 'subtitle', type: 'text', localized: true, required: true },
        { name: 'description', type: 'textarea', localized: true, required: true },
      ],
    },
  ],
}
