import type { CollectionConfig } from 'payload'

export const Specialists: CollectionConfig = {
  slug: 'specialists',
  admin: {
    useAsTitle: 'firstName',
    defaultColumns: ['firstName', 'lastName', 'order'],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      required: false,
    },
    {
      name: 'firstName',
      type: 'text',
      required: true,
    },
    {
      name: 'lastName',
      type: 'text',
      required: true,
    },
    {
      name: 'phone',
      type: 'text',
      required: false,
    },
    {
      name: 'email',
      type: 'email',
      required: false,
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      required: true,
      admin: { description: 'One item per line — rendered as a bullet list.' },
    },
    {
      name: 'order',
      type: 'number',
      required: true,
      defaultValue: 0,
    },
    {
      name: 'sections',
      type: 'select',
      hasMany: true,
      options: [
        { label: 'Psihologi', value: 'psychology' },
        { label: 'Smilšu terapija', value: 'sand' },
        { label: 'Montesori skoliņa', value: 'montessori' },
        { label: 'Speciālais pedagogs', value: 'special-ed' },
        { label: 'Logopēds', value: 'speech-therapy' },
      ],
      admin: {
        description: 'Show this specialist at the bottom of the checked service pages.',
      },
    },
  ],
  defaultSort: 'order',
}
