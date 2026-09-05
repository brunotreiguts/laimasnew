'use client'

import { useState, type FormEvent } from 'react'
import type { Messages } from '../i18n/getMessages'

type Service = { id: number; title: string }

type Props = {
  services: Service[]
  messages: Messages['bookingForm']
}

export function BookingForm({ services, messages }: Props) {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('submitting')

    const form = event.currentTarget
    const data = new FormData(form)
    const serviceValue = data.get('service')

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name'),
          phone: data.get('phone'),
          email: data.get('email'),
          service: serviceValue ? Number(serviceValue) : undefined,
          message: data.get('message') || undefined,
        }),
      })

      if (!response.ok) throw new Error('Request failed')

      setStatus('success')
      form.reset()
    } catch {
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <p role="status" className="text-sm font-semibold text-pine-800">
        {messages.success}
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-xl font-serif font-bold text-pine-900 mb-2">{messages.title}</h3>
      <p className="text-xs text-charcoal/70 mb-6">{messages.subtitle}</p>
      <div>
        <label className="block text-xs font-semibold text-charcoal/80 mb-1" htmlFor="name">{messages.name}</label>
        <input id="name" name="name" type="text" required className="w-full text-sm rounded-xl border border-linen-300 py-2.5 px-3.5" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-charcoal/80 mb-1" htmlFor="phone">{messages.phone}</label>
          <input id="phone" name="phone" type="tel" required className="w-full text-sm rounded-xl border border-linen-300 py-2.5 px-3.5" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-charcoal/80 mb-1" htmlFor="email">{messages.email}</label>
          <input id="email" name="email" type="email" required className="w-full text-sm rounded-xl border border-linen-300 py-2.5 px-3.5" />
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold text-charcoal/80 mb-1" htmlFor="service">{messages.service}</label>
        <select id="service" name="service" className="w-full text-sm rounded-xl border border-linen-300 py-2.5 px-3.5 text-charcoal/80">
          <option value="">—</option>
          {services.map((service) => (
            <option key={service.id} value={service.id}>{service.title}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-semibold text-charcoal/80 mb-1" htmlFor="message">{messages.message}</label>
        <textarea id="message" name="message" rows={3} className="w-full text-sm rounded-xl border border-linen-300 py-2.5 px-3.5" />
      </div>
      <button
        type="submit"
        disabled={status === 'submitting'}
        className="w-full py-3.5 px-4 rounded-xl bg-pine-800 hover:bg-pine-700 text-white font-semibold text-sm shadow-md transition duration-200 disabled:opacity-60"
      >
        {messages.submit}
      </button>
      {status === 'error' && (
        <p role="alert" className="text-red-600 text-sm">{messages.error}</p>
      )}
    </form>
  )
}
