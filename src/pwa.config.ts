import type { ManifestOptions, VitePWAOptions } from 'vite-plugin-pwa'

export const pwaManifest = {
  name: 'inci-lens',
  short_name: 'inci-lens',
  description: 'Understand what is in your hair product from a photo of its label.',
  display: 'standalone',
  start_url: '/',
  scope: '/',
  theme_color: '#5e1941',
  background_color: '#5e1941',
  icons: [
    { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
} satisfies Partial<ManifestOptions>

/**
 * The service worker only keeps the app shell (its own files) for the installed app and for
 * speed. The analysis calls go to another origin and are never cached.
 */
export const pwaOptions: Partial<VitePWAOptions> = {
  registerType: 'autoUpdate',
  includeAssets: ['logo.svg', 'favicon.ico', 'apple-touch-icon-180x180.png'],
  manifest: pwaManifest,
  workbox: {
    globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
    // iPhone fetches its launch images from the server itself; they must not weigh on the install.
    globIgnores: ['**/apple-splash-*'],
    navigateFallback: '/index.html',
  },
}
