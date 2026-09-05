import type { GlobalConfig } from 'payload'

export const SpecialistsPage: GlobalConfig = {
  slug: 'specialists-page',
  access: {
    read: () => true,
  },
  fields: [
    { name: 'eyebrow', type: 'text', localized: true, required: true },
    { name: 'heading', type: 'text', localized: true, required: true },
    { name: 'introText', type: 'textarea', localized: true, required: true },
  ],
}
