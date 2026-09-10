import { describe, it, expect } from 'vitest'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { TopUtilityBar } from '../../src/components/TopUtilityBar'
import { Nav } from '../../src/components/Nav'
import { Footer } from '../../src/components/Footer'
import { getMessages } from '../../src/i18n/getMessages'

// Runtime smoke test for the shared layout components (TopUtilityBar, Nav,
// Footer). Confirms they render without runtime errors (undefined prop
// access, bad JSX, mismatched message keys) that typecheck alone cannot
// catch.

describe('layout components render without runtime errors', () => {
  const navLabels = {
    home: 'Sākums',
    services: 'Speciālisti',
    psychologists: 'Psihologi',
    sandTherapy: 'Smilšu terapija',
    montessori: 'Montesori skoliņa',
    specialEducation: 'Speciālais pedagogs',
    pricing: 'Cenas',
    contact: 'Kontakti',
  }

  it('renders TopUtilityBar', () => {
    const html = renderToStaticMarkup(
      React.createElement(TopUtilityBar, {
        phone: '+371 20 000 000',
        email: 'info@laimas.lv',
        hoursLabel: 'P.-Pt. 9:00-18:00',
        locationLabel: 'Rīga, Latvija',
        address: 'Meža iela 4, Rīga, LV-1046',
      }),
    )
    expect(html).toContain('tel:+37120000000')
    expect(html).toContain('info@laimas.lv')
    expect(html).toContain('waze.com')
  })

  it('renders Nav for lv locale using real messages', () => {
    const html = renderToStaticMarkup(
      React.createElement(Nav, {
        locale: 'lv',
        navLabels,
        messages: getMessages('lv'),
      }),
    )
    expect(html).toContain('LAIMAS')
    expect(html).toContain('Pieteikt vizīti') // messages.nav.cta from lv.json
  })

  it('does not render a language switcher (English is disabled)', () => {
    const html = renderToStaticMarkup(
      React.createElement(Nav, {
        locale: 'lv',
        navLabels,
        messages: getMessages('lv'),
      }),
    )
    expect(html).not.toContain('>EN<')
  })

  it('renders Footer using real messages', () => {
    const html = renderToStaticMarkup(
      React.createElement(Footer, {
        locale: 'lv',
        navLabels,
        phone: '+371 20 000 000',
        email: 'info@laimas.lv',
        address: 'Rīga, Latvija',
        messages: getMessages('lv'),
      }),
    )
    expect(html).toContain('Sadaļas') // messages.footer.sections from lv.json
    expect(html).toContain('Autortiesības') // messages.footer.copyright from lv.json
  })
})
