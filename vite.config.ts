import { defineConfig } from 'vite'

// relative, so the same build works in any folder on GitHub Pages and on localhost
export default defineConfig({ base: './', build: { target: 'es2022', chunkSizeWarningLimit: 900 } })
