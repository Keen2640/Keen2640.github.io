import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// BASE_PATH is set by the GitHub Pages workflow. For the keen2640.github.io user site (and any custom domain
// added later) it is "/".
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
  build: {
    rollupOptions: {
      // One HTML entry per page: the portfolio and each case study.
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        emberGs: fileURLToPath(new URL('./projects/ember-gs/index.html', import.meta.url)),
        nextrun: fileURLToPath(new URL('./projects/nextrun/index.html', import.meta.url)),
      },
    },
  },
})
