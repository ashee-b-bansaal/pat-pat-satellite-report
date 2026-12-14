import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// The course wants a folder that opens straight from disk (file://), so the build
// inlines all JS, CSS and fonts into index.html. Photos and videos stay in media/.
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile({ removeViteModuleLoader: true })],
  server: { port: 5760, strictPort: true },
  preview: { port: 5761, strictPort: true },
  build: { target: 'es2022', assetsInlineLimit: 100_000_000, chunkSizeWarningLimit: 4000 },
})
