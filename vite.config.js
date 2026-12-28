import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const file = (path) => fileURLToPath(new URL(path, import.meta.url))

// Puts src/site.css inside every page. Each page is then one complete file, so somebody holding an old
// copy after an update still sees a working page: there are no other files for it to lose.
const inlineCss = {
  name: 'inline-css',
  transformIndexHtml(html) {
    const css = readFileSync(file('./src/site.css'), 'utf8')
    const out = html.replace('</head>', () => `  <style>\n${css}</style>\n  </head>`)
    if (out === html) throw new Error('inline-css: no </head> found')
    return out
  },
}

// BASE_PATH is set by the GitHub Pages workflow. For keen2640.github.io it is "/".
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [inlineCss],
  build: {
    rollupOptions: {
      input: {
        main: file('./index.html'),
        emberGs: file('./projects/ember-gs/index.html'),
        nextrun: file('./projects/nextrun/index.html'),
      },
    },
  },
})
