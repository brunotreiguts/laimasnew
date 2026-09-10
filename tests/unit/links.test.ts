import { describe, it, expect } from 'vitest'

import { whatsappLink, mapsLink, wazeLink } from '../../src/lib/links'

describe('whatsappLink', () => {
  it('strips spaces and the leading + from a phone number', () => {
    expect(whatsappLink('+371 28356402')).toBe('https://wa.me/37128356402')
  })

  it('strips all non-digit characters (dashes, parens)', () => {
    expect(whatsappLink('+1 (555) 123-4567')).toBe('https://wa.me/15551234567')
  })

  it('leaves an already-clean number unchanged', () => {
    expect(whatsappLink('37128356402')).toBe('https://wa.me/37128356402')
  })
})

describe('mapsLink', () => {
  it('URL-encodes the address into a Google Maps search link', () => {
    expect(mapsLink('Meža iela 4, Rīga, LV-1046')).toBe(
      'https://www.google.com/maps/search/?api=1&query=Me%C5%BEa%20iela%204%2C%20R%C4%ABga%2C%20LV-1046',
    )
  })

  it('encodes special characters like & and #', () => {
    expect(mapsLink('A & B #4')).toBe('https://www.google.com/maps/search/?api=1&query=A%20%26%20B%20%234')
  })
})

describe('wazeLink', () => {
  it('URL-encodes the address into a Waze navigation link', () => {
    expect(wazeLink('Meža iela 4, Rīga, LV-1046')).toBe(
      'https://waze.com/ul?q=Me%C5%BEa%20iela%204%2C%20R%C4%ABga%2C%20LV-1046&navigate=yes',
    )
  })
})
