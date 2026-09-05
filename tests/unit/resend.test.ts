import { describe, it, expect, vi, beforeEach } from 'vitest'

const sendMock = vi.fn().mockResolvedValue({ data: { id: 'test-id' }, error: null })

vi.mock('resend', () => ({
  Resend: vi.fn().mockImplementation(function Resend() {
    return { emails: { send: sendMock } }
  }),
}))

import { sendBookingNotificationEmail } from '../../src/lib/resend'

describe('sendBookingNotificationEmail', () => {
  beforeEach(() => {
    sendMock.mockClear()
    process.env.RESEND_API_KEY = 'test-key'
    process.env.BOOKING_NOTIFICATION_EMAIL = 'staff@laimas.lv'
  })

  it('sends an email with the booking details', async () => {
    await sendBookingNotificationEmail({
      name: 'Anna Bērziņa',
      phone: '+371 20000000',
      email: 'anna@example.com',
      message: 'Looking for sand therapy for my son.',
      serviceName: 'Smilšu spēles terapija',
    })

    expect(sendMock).toHaveBeenCalledTimes(1)
    const call = sendMock.mock.calls[0][0]
    expect(call.to).toBe('staff@laimas.lv')
    expect(call.subject).toContain('Anna Bērziņa')
    expect(call.text).toContain('Smilšu spēles terapija')
    expect(call.text).toContain('anna@example.com')
  })

  it('throws if BOOKING_NOTIFICATION_EMAIL is not set', async () => {
    delete process.env.BOOKING_NOTIFICATION_EMAIL

    await expect(
      sendBookingNotificationEmail({
        name: 'Test',
        phone: '123',
        email: 'test@example.com',
      }),
    ).rejects.toThrow('BOOKING_NOTIFICATION_EMAIL')
  })
})
