import type { CollectionConfig } from 'payload'
import { sendBookingNotificationEmail } from '../lib/resend'

export const Bookings: CollectionConfig = {
  slug: 'bookings',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'service', 'createdAt'],
  },
  access: {
    create: () => true,
    read: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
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
      name: 'service',
      type: 'relationship',
      relationTo: 'services',
      required: false,
    },
    {
      name: 'message',
      type: 'textarea',
      required: false,
    },
  ],
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== 'create') return

        try {
          let serviceName: string | undefined
          if (doc.service) {
            const serviceId = typeof doc.service === 'object' ? doc.service.id : doc.service
            const service = await req.payload.findByID({
              collection: 'services',
              id: serviceId,
            })
            serviceName = service?.title
          }

          await sendBookingNotificationEmail({
            name: doc.name,
            phone: doc.phone,
            email: doc.email,
            message: doc.message,
            serviceName,
          })
        } catch (err) {
          req.payload.logger.error(
            { err },
            'Failed to send booking notification email; booking was still created successfully',
          )
        }
      },
    ],
  },
}
