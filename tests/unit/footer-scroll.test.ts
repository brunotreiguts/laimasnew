import { describe, it, expect, vi, afterEach } from 'vitest'
import React from 'react'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'

// Footer reads the current path via next/navigation's usePathname to decide
// whether its "home" link should scroll to top (already on the home page)
// or navigate normally (on any other page). Mock it per-test so both
// branches are exercised.
const mockUsePathname = vi.fn()
vi.mock('next/navigation', () => ({
  usePathname: () => mockUsePathname(),
}))

import { Footer } from '../../src/components/Footer'
import { getMessages } from '../../src/i18n/getMessages'

const navLabels = {
  home: 'Sākums',
  services: 'Speciālisti',
  psychologists: 'Psihologi',
  sandTherapy: 'Smilšu terapija',
  montessori: 'Montesori skoliņa',
  specialEducation: 'Speciālais pedagogs',
  speechTherapy: 'Logopēds',
  gallery: 'Galerija',
  pricing: 'Cenas',
  contact: 'Kontakti',
}

function renderFooter() {
  return render(
    React.createElement(Footer, {
      navLabels,
      phone: '+371 28356402',
      email: 'info@laimas.lv',
      address: 'Rīga, Latvija',
      messages: getMessages('lv'),
    }),
  )
}

describe('Footer home link', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('scrolls to top instead of navigating when already on the home page', () => {
    mockUsePathname.mockReturnValue('/')
    const scrollTo = vi.fn()
    window.scrollTo = scrollTo

    renderFooter()
    const homeLink = screen.getByText('Sākums')
    const event = fireEvent.click(homeLink)

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
    // preventDefault was called, so the click's default (navigation) was cancelled.
    expect(event).toBe(false)
  })

  it('does not intercept the click when on a different page (lets normal navigation happen)', () => {
    mockUsePathname.mockReturnValue('/cenas')
    const scrollTo = vi.fn()
    window.scrollTo = scrollTo

    renderFooter()
    const homeLink = screen.getByText('Sākums')
    const event = fireEvent.click(homeLink)

    expect(scrollTo).not.toHaveBeenCalled()
    expect(event).toBe(true)
  })

  it('every other footer link still points to its real href', () => {
    mockUsePathname.mockReturnValue('/')
    renderFooter()
    // "Kontakti" also appears as the contacts-column heading, so scope to the link role.
    expect(screen.getByRole('link', { name: 'Cenas' }).getAttribute('href')).toBe('/cenas')
    expect(screen.getByRole('link', { name: 'Kontakti' }).getAttribute('href')).toBe('/#kontakti')
  })
})
