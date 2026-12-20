import { defineConfig } from '@vite-pwa/assets-generator/config'

const background = '#5e1941'

// White mark on the brand colour, from `assets/icon-source.svg` (it carries its own margin).
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    transparent: {
      sizes: [64, 192, 512],
      favicons: [[48, 'favicon.ico']],
      padding: 0,
      resizeOptions: { background },
    },
    maskable: { sizes: [512], padding: 0, resizeOptions: { background } },
    apple: { sizes: [180], padding: 0, resizeOptions: { background } },
  },
  images: ['assets/icon-source.svg'],
})
