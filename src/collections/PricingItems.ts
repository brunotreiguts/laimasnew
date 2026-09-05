import type { CollectionConfig } from 'payload'

export const PricingItems: CollectionConfig = {
  slug: 'pricing-items',
  admin: {
    useAsTitle: 'label',
    defaultColumns: ['label', 'price', 'order'],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'label',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'price',
      type: 'number',
      required: true,
    },
    {
      name: 'unitLabel',
      type: 'text',
      localized: true,
      admin: { description: 'e.g. "/ sesija" or "/ session"' },
    },
    {
      name: 'service',
      type: 'relationship',
      relationTo: 'services',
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
