import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import legacy from '@vitejs/plugin-legacy'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Old browsers (e.g. Firefox 68 on Android 4.4) choke on `?.` / `??`:
    // transpile the modern bundle down and inject the needed polyfills.
    legacy({
      modernTargets: ['firefox >= 68', 'chrome >= 64', 'safari >= 12', 'edge >= 79'],
      modernPolyfills: true,
      renderLegacyChunks: false,
    }),
  ],
})
