import { describe, it, expect } from 'vitest'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { PricingTable } from '../../src/components/PricingTable'

describe('PricingTable', () => {
  it('prefixes each price with the startingAtLabel', () => {
    const html = renderToStaticMarkup(
      React.createElement(PricingTable, {
        startingAtLabel: 'Sākot no',
        items: [{ id: '1', label: 'Smilšu spēles terapija', price: 40 }],
      }),
    )
    expect(html).toContain('Sākot no')
    expect(html).toContain('40 €')
    expect(html).toContain('Smilšu spēles terapija')
  })

  it('appends the unit label when present, omits it when absent', () => {
    const html = renderToStaticMarkup(
      React.createElement(PricingTable, {
        startingAtLabel: 'Starting at',
        items: [
          { id: '1', label: 'With unit', price: 35, unitLabel: '/ session' },
          { id: '2', label: 'Without unit', price: 20 },
        ],
      }),
    )
    expect(html).toContain('35 € / session')
    expect(html).toContain('20 €<')
    expect(html).not.toContain('20 € /')
  })

  it('renders one list item per pricing item', () => {
    const html = renderToStaticMarkup(
      React.createElement(PricingTable, {
        startingAtLabel: 'Sākot no',
        items: [
          { id: '1', label: 'A', price: 10 },
          { id: '2', label: 'B', price: 20 },
          { id: '3', label: 'C', price: 30 },
        ],
      }),
    )
    expect(html.match(/<li/g)?.length).toBe(3)
  })
})
