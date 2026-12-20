import { combinePresetAndAppleSplashScreens, defineConfig } from '@vite-pwa/assets-generator/config'

const background = '#5e1941'
const splash = { fit: 'contain' as const, background }

// White mark on the brand colour, from `assets/icon-source.svg` (it carries its own margin).
// The same source gives the app icons and the iPhone launch images (one per screen size).
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: combinePresetAndAppleSplashScreens(
    {
      transparent: {
        sizes: [64, 192, 512],
        favicons: [[48, 'favicon.ico']],
        padding: 0,
        resizeOptions: { background },
      },
      maskable: { sizes: [512], padding: 0, resizeOptions: { background } },
      apple: { sizes: [180], padding: 0, resizeOptions: { background } },
    },
    {
      padding: 0.45,
      resizeOptions: splash,
      linkMediaOptions: { log: false, addMediaScreen: true, basePath: '/', xhtml: false },
      png: { compressionLevel: 9, quality: 60 },
      name: (landscape, size, dark) =>
        `apple-splash-${landscape ? 'landscape' : 'portrait'}-${dark ? 'dark' : 'light'}-${size.width}x${size.height}.png`,
    },
  ),
  images: ['assets/icon-source.svg'],
})
