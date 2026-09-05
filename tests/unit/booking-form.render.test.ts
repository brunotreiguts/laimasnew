import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import React from 'react'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'

import { BookingForm } from '../../src/components/BookingForm'
import { getMessages } from '../../src/i18n/getMessages'

// Throwaway runtime test for Task 19. BookingForm is not wired into any
// route until Task 20, so this exercises the component in isolation:
// renders the real form fields, drives a real submit through
// react-dom/testing-library (not just a static render), mocks global
// fetch, and asserts the exact request Task 20's live page (and Payload's
// POST /api/bookings endpoint from Task 7) will receive, plus the
// status-state transitions (idle -> submitting -> success/error) that
// drive the role="status" / role="alert" elements Task 20's Playwright
// test targets.

const services = [
  { id: 'svc-1', title: 'Individual consultation' },
  { id: 'svc-2', title: 'Group session' },
]

const messages = getMessages('en').bookingForm

function fillForm() {
  fireEvent.change(screen.getByLabelText(messages.name), { target: { value: 'Jane Doe' } })
  fireEvent.change(screen.getByLabelText(messages.phone), { target: { value: '+371 20000000' } })
  fireEvent.change(screen.getByLabelText(messages.email), { target: { value: 'jane@example.com' } })
  fireEvent.change(screen.getByLabelText(messages.service), { target: { value: 'svc-2' } })
  fireEvent.change(screen.getByLabelText(messages.message), { target: { value: 'Looking forward to it' } })
}

describe('Task 19 BookingForm', () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    global.fetch = vi.fn()
  })

  afterEach(() => {
    global.fetch = originalFetch
    cleanup()
    vi.restoreAllMocks()
  })

  it('renders all fields from messages and service options', () => {
    render(React.createElement(BookingForm, { services, messages }))

    expect(screen.getByText(messages.title)).toBeTruthy()
    expect(screen.getByText(messages.subtitle)).toBeTruthy()
    expect(screen.getByLabelText(messages.name)).toBeTruthy()
    expect(screen.getByLabelText(messages.phone)).toBeTruthy()
    expect(screen.getByLabelText(messages.email)).toBeTruthy()
    expect(screen.getByLabelText(messages.service)).toBeTruthy()
    expect(screen.getByLabelText(messages.message)).toBeTruthy()
    expect(screen.getByText('Individual consultation')).toBeTruthy()
    expect(screen.getByText('Group session')).toBeTruthy()
    expect(screen.getByText(messages.submit)).toBeTruthy()

    // Field types/required-ness a real user (and Task 20's Playwright test) depends on.
    const phoneInput = screen.getByLabelText(messages.phone) as HTMLInputElement
    const emailInput = screen.getByLabelText(messages.email) as HTMLInputElement
    const nameInput = screen.getByLabelText(messages.name) as HTMLInputElement
    const messageInput = screen.getByLabelText(messages.message) as HTMLTextAreaElement
    expect(phoneInput.type).toBe('tel')
    expect(emailInput.type).toBe('email')
    expect(nameInput.type).toBe('text')
    expect(nameInput.required).toBe(true)
    expect(phoneInput.required).toBe(true)
    expect(emailInput.required).toBe(true)
    expect(messageInput.required).toBe(false)
  })

  it('posts the exact JSON body shape to /api/bookings and shows success on 200', async () => {
    const fetchMock = global.fetch as unknown as ReturnType<typeof vi.fn>
    fetchMock.mockResolvedValueOnce({ ok: true } as Response)

    render(React.createElement(BookingForm, { services, messages }))
    fillForm()
    fireEvent.click(screen.getByText(messages.submit))

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/bookings')
    expect(init.method).toBe('POST')
    expect(init.headers).toEqual({ 'Content-Type': 'application/json' })
    expect(JSON.parse(init.body)).toEqual({
      name: 'Jane Doe',
      phone: '+371 20000000',
      email: 'jane@example.com',
      service: 'svc-2',
      message: 'Looking forward to it',
    })

    await waitFor(() => expect(screen.getByRole('status')).toBeTruthy())
    expect(screen.getByRole('status').textContent).toBe(messages.success)
    // Success replaces the whole form.
    expect(screen.queryByLabelText(messages.name)).toBeNull()
  })

  it('omits service/message when left blank (undefined, not empty string)', async () => {
    const fetchMock = global.fetch as unknown as ReturnType<typeof vi.fn>
    fetchMock.mockResolvedValueOnce({ ok: true } as Response)

    render(React.createElement(BookingForm, { services, messages }))
    fireEvent.change(screen.getByLabelText(messages.name), { target: { value: 'Jane Doe' } })
    fireEvent.change(screen.getByLabelText(messages.phone), { target: { value: '+371 20000000' } })
    fireEvent.change(screen.getByLabelText(messages.email), { target: { value: 'jane@example.com' } })
    fireEvent.click(screen.getByText(messages.submit))

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    const body = JSON.parse(fetchMock.mock.calls[0][1].body)
    // JSON.stringify drops keys whose value is undefined, so this proves
    // the `|| undefined` fallback actually kicks in for blank fields.
    expect('service' in body).toBe(false)
    expect('message' in body).toBe(false)
  })

  it('shows role="alert" and resets to a fresh submittable form when the request fails', async () => {
    const fetchMock = global.fetch as unknown as ReturnType<typeof vi.fn>
    fetchMock.mockResolvedValueOnce({ ok: false } as Response)

    render(React.createElement(BookingForm, { services, messages }))
    fillForm()
    fireEvent.click(screen.getByText(messages.submit))

    await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy())
    expect(screen.getByRole('alert').textContent).toBe(messages.error)
    // Form is still present (not replaced, unlike success) so the user can retry.
    expect(screen.getByLabelText(messages.name)).toBeTruthy()
    const submitButton = screen.getByText(messages.submit) as HTMLButtonElement
    expect(submitButton.disabled).toBe(false)
  })

  it('shows role="alert" when fetch itself rejects (network error)', async () => {
    const fetchMock = global.fetch as unknown as ReturnType<typeof vi.fn>
    fetchMock.mockRejectedValueOnce(new Error('network down'))

    render(React.createElement(BookingForm, { services, messages }))
    fillForm()
    fireEvent.click(screen.getByText(messages.submit))

    await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy())
    expect(screen.getByRole('alert').textContent).toBe(messages.error)
  })

  it('disables the submit button while the request is in flight', async () => {
    let resolveFetch: (value: unknown) => void = () => {}
    const fetchMock = global.fetch as unknown as ReturnType<typeof vi.fn>
    fetchMock.mockReturnValueOnce(new Promise((resolve) => { resolveFetch = resolve }))

    render(React.createElement(BookingForm, { services, messages }))
    fillForm()
    fireEvent.click(screen.getByText(messages.submit))

    await waitFor(() => {
      const button = screen.getByText(messages.submit) as HTMLButtonElement
      expect(button.disabled).toBe(true)
    })

    resolveFetch({ ok: true })
    await waitFor(() => expect(screen.getByRole('status')).toBeTruthy())
  })
})
