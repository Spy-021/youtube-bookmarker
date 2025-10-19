import { defineConfig } from 'vite'
import webExtension from 'vite-plugin-web-extension'
import { copyFileSync, mkdirSync, readdirSync } from 'fs'
import { join } from 'path'

export default defineConfig({
  plugins: [
    webExtension({
      manifest: './manifest.json',
      disableAutoLaunch: true
    }),
    {
      name: 'copy-assets',
      closeBundle () {
        const assetsDir = 'assets'
        const distAssetsDir = 'dist/assets'

        mkdirSync(distAssetsDir, { recursive: true })

        const files = readdirSync(assetsDir)
        files.forEach(file => {
          copyFileSync(join(assetsDir, file), join(distAssetsDir, file))
        })
      }
    }
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
})
