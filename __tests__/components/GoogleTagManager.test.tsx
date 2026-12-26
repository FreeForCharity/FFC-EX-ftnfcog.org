import React from 'react'
import { renderToString } from 'react-dom/server'

// React suppresses <noscript> children in client-side renders (jsdom).
// We use server-side renderToString to verify the noscript markup.

function renderWith(id: string): string {
  let html = ''
  jest.isolateModules(() => {
    jest.doMock('../../src/lib/analytics.config', () => ({ GTM_ID: id }))
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { GoogleTagManagerNoScript } = require('../../src/components/google-tag-manager')
    html = renderToString(<GoogleTagManagerNoScript />)
  })
  return html
}

describe('GoogleTagManagerNoScript component', () => {
  it('should render nothing while the site has no container', () => {
    expect(renderWith('')).toBe('')
  })

  it('should render a hidden, titled iframe for the configured container', () => {
    const html = renderWith('GTM-EXAMPLE')
    expect(html).toContain('<noscript>')
    expect(html).toContain('googletagmanager.com/ns.html?id=GTM-EXAMPLE')
    expect(html).toContain('height="0"')
    expect(html).toContain('width="0"')
    expect(html).toContain('title="Google Tag Manager"')
  })
})

describe('this site', () => {
  it("never reports into Free For Charity's own container", () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { GTM_ID } = jest.requireActual('../../src/lib/analytics.config')
    expect(GTM_ID).not.toBe('GTM-TQ5H8HPR')
  })
})
