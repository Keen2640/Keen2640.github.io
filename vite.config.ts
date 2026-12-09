import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// BASE_PATH is set by the GitHub Pages workflow. For the keen2640.github.io user site (and any custom domain
// added later) it is "/".
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
})
