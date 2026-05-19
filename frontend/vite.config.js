import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png'],
      // we provide public/manifest.json ourselves
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        runtimeCaching: [
          {
            // never cache RPC calls — stale verify results would be a security issue
            urlPattern: /^https:\/\/.+\.(infura|alchemy|ankr)\.io\/.*/i,
            handler: 'NetworkOnly',
          }
        ]
      }
    })
  ],
  optimizeDeps: {
    // html5-qrcode is CJS, Vite needs to pre-bundle it
    include: ['html5-qrcode']
  }
})
