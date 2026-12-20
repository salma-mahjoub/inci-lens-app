import { expect, test } from 'vitest'
import { pwaManifest, pwaOptions } from './pwa.config'

test('the manifest makes the app installable', () => {
  expect(pwaManifest.name).toBe('inci-lens')
  expect(pwaManifest.short_name).toBe('inci-lens')
  expect(pwaManifest.display).toBe('standalone')
  expect(pwaManifest.theme_color).toBe('#5e1941')
  expect(pwaManifest.background_color).toBe('#5e1941')
  expect(pwaManifest.start_url).toBe('/')
})

test('the manifest has 192 and 512 icons and one maskable icon', () => {
  const icons = pwaManifest.icons
  const sizes = icons.map((icon) => icon.sizes)
  expect(sizes).toContain('192x192')
  expect(sizes).toContain('512x512')
  expect(icons.filter((icon) => icon.purpose === 'maskable')).toHaveLength(1)
})

test('the service worker does not precache the iPhone launch images', () => {
  expect(pwaOptions.workbox?.globIgnores).toContain('**/apple-splash-*')
})
