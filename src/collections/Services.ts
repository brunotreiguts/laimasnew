import type { CollectionConfig } from 'payload'

export const Services: CollectionConfig = {
  slug: 'services',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'order'],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      required: true,
    },
    {
      name: 'formatLabel',
      type: 'text',
      localized: true,
      admin: { description: 'e.g. "Individuālas sesijas" / "Individual sessions"' },
    },
    {
      name: 'durationLabel',
      type: 'text',
      localized: true,
      admin: { description: 'e.g. "45-60 min"' },
    },
    {
      name: 'pageContent',
      type: 'textarea',
      localized: true,
      required: false,
      admin: { description: 'Longer body text for this service\'s own detail page, if it has one.' },
    },
    {
      name: 'icon',
      type: 'select',
      required: true,
      options: [
        { label: 'Sand therapy', value: 'sand' },
        { label: 'Montessori', value: 'montessori' },
        { label: 'Psychology', value: 'psychology' },
        { label: 'Special education', value: 'special-ed' },
        { label: 'Speech therapy', value: 'speech-therapy' },
        { label: 'Parent groups', value: 'parent-groups' },
        { label: 'Consultation', value: 'consultation' },
      ],
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      required: false,
    },
    {
      name: 'order',
      type: 'number',
      required: true,
      defaultValue: 0,
    },
  ],
  defaultSort: 'order',
}
