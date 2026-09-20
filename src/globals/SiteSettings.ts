import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      required: false,
    },
    {
      name: 'phone',
      type: 'text',
      required: true,
    },
    {
      name: 'email',
      type: 'email',
      required: true,
    },
    {
      name: 'address',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'hoursLabel',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'socialLinks',
      type: 'array',
      fields: [
        {
          name: 'platform',
          type: 'text',
          required: true,
        },
        {
          name: 'url',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      name: 'navLabels',
      type: 'group',
      fields: [
        { name: 'home', type: 'text', localized: true, required: true },
        {
          name: 'about',
          type: 'text',
          localized: true,
          required: false,
          admin: { description: 'Unused since About stopped being a standalone page — kept to avoid an ambiguous column rename.' },
        },
        { name: 'services', type: 'text', localized: true, required: true },
        { name: 'psychologists', type: 'text', localized: true, required: false },
        { name: 'sandTherapy', type: 'text', localized: true, required: false },
        { name: 'montessori', type: 'text', localized: true, required: false },
        { name: 'specialEducation', type: 'text', localized: true, required: false },
        { name: 'speechTherapy', type: 'text', localized: true, required: false },
        { name: 'gallery', type: 'text', localized: true, required: false },
        { name: 'pricing', type: 'text', localized: true, required: false },
        { name: 'contact', type: 'text', localized: true, required: true },
      ],
    },
  ],
}
