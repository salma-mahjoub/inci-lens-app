import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

const html = readFileSync('index.html', 'utf8')

describe('launch screen', () => {
  test('the page itself shows the logo and name before any script runs', () => {
    const start = html.indexOf('<div id="splash"')
    expect(start).toBeGreaterThan(-1)
    expect(start).toBeLessThan(html.indexOf('<div id="root">'))
    const splash = html.slice(start, html.indexOf('<div id="root">'))
    expect(splash).toContain('class="splash"')
    expect(splash).toContain('<svg')
    expect(splash).toContain('inci-lens')
    expect(splash).toContain('aria-hidden="true"')
  })

  test('the splash is styled in the page, in the brand colour', () => {
    expect(html).toMatch(/<style>[\s\S]*\.splash[\s\S]*#5e1941[\s\S]*<\/style>/)
  })

  test('the splash respects reduced motion', () => {
    expect(html).toContain('prefers-reduced-motion')
  })

  test('iPhones get a launch image per screen size, and every file exists', () => {
    const links = [...html.matchAll(/rel="apple-touch-startup-image"[^>]*href="([^"]+)"/g)]
    expect(links.length).toBeGreaterThanOrEqual(10)
    for (const [, href] of links) expect(existsSync(`public${href}`), href).toBe(true)
  })

  test('the app is allowed to run as a web app on iPhone', () => {
    expect(html).toContain('apple-mobile-web-app-capable')
  })
})
