import { describe, it, expect } from 'vitest'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { SpecialistCard } from '../../src/components/SpecialistCard'

const baseProps = {
  imageAlt: 'Jānis Ābele',
  firstName: 'Jānis',
  lastName: 'Ābele',
  description: 'Psiholoģiskā konsultēšana\nDarbs ar smilšu spēļu terapijas metodi',
}

describe('SpecialistCard', () => {
  it('renders the photo when imageUrl is provided, not the initials placeholder', () => {
    const html = renderToStaticMarkup(
      React.createElement(SpecialistCard, { ...baseProps, imageUrl: '/api/media/file/photo.jpg' }),
    )
    expect(html).toContain('<img')
    // Served through the next/image optimizer, so the path appears URL-encoded.
    expect(html).toContain(encodeURIComponent('/api/media/file/photo.jpg'))
    // Placeholder initials must not also render alongside a real photo.
    expect(html).not.toContain('>JĀ<')
  })

  it('falls back to first-name/last-name initials when there is no imageUrl', () => {
    const html = renderToStaticMarkup(React.createElement(SpecialistCard, baseProps))
    expect(html).not.toContain('<img')
    expect(html).toContain('JĀ')
  })

  it('renders tel:/mailto: links only for the contact fields that are provided', () => {
    const phoneOnly = renderToStaticMarkup(
      React.createElement(SpecialistCard, { ...baseProps, phone: '+371 20 000 000' }),
    )
    expect(phoneOnly).toContain('href="tel:+37120000000"')
    expect(phoneOnly).not.toContain('mailto:')

    const emailOnly = renderToStaticMarkup(
      React.createElement(SpecialistCard, { ...baseProps, email: 'test@example.com' }),
    )
    expect(emailOnly).toContain('href="mailto:test@example.com"')
    expect(emailOnly).not.toContain('tel:')

    const neither = renderToStaticMarkup(React.createElement(SpecialistCard, baseProps))
    expect(neither).not.toContain('tel:')
    expect(neither).not.toContain('mailto:')
  })

  it('splits description into one bullet per non-blank line, stripping existing bullet markers', () => {
    const html = renderToStaticMarkup(
      React.createElement(SpecialistCard, {
        ...baseProps,
        description: '• First point\n\n- Second point\nThird point\n   \n',
      }),
    )
    expect(html.match(/<li/g)?.length).toBe(3)
    expect(html).toContain('First point')
    expect(html).toContain('Second point')
    expect(html).toContain('Third point')
    // Leading "•" / "-" markers from the source text are stripped, not doubled.
    expect(html).not.toContain('• First point')
    expect(html).not.toContain('- Second point')
  })

  it('omits the description list entirely when there are no non-blank lines', () => {
    const html = renderToStaticMarkup(React.createElement(SpecialistCard, { ...baseProps, description: '  \n  ' }))
    expect(html).not.toContain('<ul')
  })
})
