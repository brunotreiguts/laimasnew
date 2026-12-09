// @vitest-environment node
import { createRequire } from 'node:module'
import { describe, expect, it } from 'vitest'
import { withDOM } from '@lexical/headless/dom'

const require = createRequire(import.meta.url)

describe('@lexical/headless DOM (happy-dom)', () => {
  it('uses a happy-dom version patched for GHSA-834v-8h66-3h79 / GHSA-c8p4-j97h-3vg8', () => {
    const headlessPkg = require.resolve('@lexical/headless')
    const happyPkg = createRequire(headlessPkg)('happy-dom/package.json') as { version: string }
    const [major, minor, patch] = happyPkg.version.split('.').map(Number)
    expect(major * 1e6 + minor * 1e3 + patch).toBeGreaterThanOrEqual(21_000_004)
  })

  it('still parses HTML through withDOM', () => {
    expect(globalThis.window).toBeUndefined() // proves withDOM really uses happy-dom
    const text = withDOM((win) => {
      const doc = new win.DOMParser().parseFromString('<p>Laimas <b>ok</b></p>', 'text/html')
      return doc.body.textContent
    })
    expect(text).toBe('Laimas ok')
    expect(globalThis.window).toBeUndefined() // globals restored
  })
})
