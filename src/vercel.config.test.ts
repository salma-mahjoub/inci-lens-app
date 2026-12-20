import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

interface Header {
  key: string
  value: string
}
interface VercelConfig {
  headers: { source: string; headers: Header[] }[]
  rewrites: { source: string; destination: string }[]
}

const config: VercelConfig = JSON.parse(readFileSync('vercel.json', 'utf8'))
const allPages = config.headers.find((entry) => entry.source === '/(.*)')!.headers
const header = (name: string) => allPages.find((h) => h.key === name)?.value ?? ''

describe('vercel.json', () => {
  test('the content security policy only lets the app talk to itself and Hugging Face', () => {
    const csp = header('Content-Security-Policy')
    expect(csp).toContain("default-src 'self'")
    expect(csp).toContain("script-src 'self'")
    expect(csp).toContain("img-src 'self' blob: data:")
    expect(csp).toContain(
      "connect-src 'self' https://*.hf.space https://huggingface.co wss://*.hf.space",
    )
    expect(csp).not.toContain("'unsafe-eval'")
  })

  test('the other security headers are set', () => {
    expect(header('X-Content-Type-Options')).toBe('nosniff')
    expect(header('Referrer-Policy')).toBe('strict-origin-when-cross-origin')
    expect(header('Permissions-Policy')).toContain('camera=(self)')
  })

  test('the service worker is never cached by the browser', () => {
    const entry = config.headers.find((e) => e.source === '/sw.js')!
    expect(entry.headers).toContainEqual({ key: 'Cache-Control', value: 'no-cache' })
  })

  test('unknown pages open the app, files do not', () => {
    const rule = config.rewrites[0]
    expect(rule.destination).toBe('/index.html')
    const pattern = new RegExp(`^${rule.source}$`)
    expect(pattern.test('/some/page')).toBe(true)
    expect(pattern.test('/assets/index-abc.js')).toBe(false)
    expect(pattern.test('/manifest.webmanifest')).toBe(false)
  })
})
