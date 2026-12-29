import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// Puts src/stale-page.js at the top of every page, so a visitor holding the previous version gets the new one
// instead of a blank page. Inline on purpose: a separate file could go missing in the same way.
const stalePage = (): Plugin => ({
  name: 'stale-page',
  transformIndexHtml(html) {
    const code = readFileSync(new URL('./src/stale-page.js', import.meta.url), 'utf8').replace(/^\s*\/\/.*\n/gm, '')
    // After the charset, which has to be within the first 1024 bytes, and before every other resource
    const out = html.replace(/<meta charset="UTF-8" \/>/i, (m) => `${m}\n    <script>\n${code}    </script>`)
    if (out === html) throw new Error('stale-page: no <meta charset="UTF-8" /> to insert after')
    return out
  },
})

// Hold the first frame until the page's script has run (it draws the whole page), so a page that slides in
// during a page transition is never an empty one.
const scriptBeforePaint = (): Plugin => ({
  name: 'script-before-paint',
  transformIndexHtml: {
    order: 'post',
    handler: (html) => html.replace(/<script type="module"(?=[^>]*src=)/g, '<script type="module" blocking="render"'),
  },
})

// BASE_PATH is set by the GitHub Pages workflow. For the keen2640.github.io user site (and any custom domain
// added later) it is "/".
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react(), stalePage(), scriptBeforePaint()],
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
