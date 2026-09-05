import { Resend } from 'resend'

export type BookingNotification = {
  name: string
  phone: string
  email: string
  message?: string
  serviceName?: string
}

export async function sendBookingNotificationEmail(
  booking: BookingNotification,
): Promise<void> {
  const to = process.env.BOOKING_NOTIFICATION_EMAIL
  if (!to) {
    throw new Error('BOOKING_NOTIFICATION_EMAIL env var is not set')
  }

  const resend = new Resend(process.env.RESEND_API_KEY)

  await resend.emails.send({
    from: 'LAIMAS website <bookings@laimas.lv>',
    to,
    subject: `New booking request from ${booking.name}`,
    text: [
      `Name: ${booking.name}`,
      `Phone: ${booking.phone}`,
      `Email: ${booking.email}`,
      `Service: ${booking.serviceName ?? 'Not specified'}`,
      `Message: ${booking.message ?? '(none)'}`,
    ].join('\n'),
  })
}
