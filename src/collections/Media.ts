import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      localized: true,
      required: true,
    },
  ],
  upload: {
    // Generated alongside (never replacing) the original upload — small
    // consuming views (avatars, gallery strip) fetch a resized copy instead
    // of the full-resolution original. `crop`/`focalPoint` UI comes for free.
    imageSizes: [
      {
        name: 'thumbnail',
        width: 256,
        height: 256,
      },
      {
        name: 'gallery',
        width: 800,
      },
    ],
  },
}
