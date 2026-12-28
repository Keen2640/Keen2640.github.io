import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const file = (path) => fileURLToPath(new URL(path, import.meta.url))

// Puts src/site.css, and the homepage's scripts, inside the pages. Each page is then one complete file, so somebody holding an old
// copy after an update still sees a working page: there are no other files for it to lose.
const inlineCss = {
  name: 'inline-css',
  transformIndexHtml(html) {
    const css = readFileSync(file('./src/site.css'), 'utf8')
    const out = html.replace('</head>', () => `  <style>\n${css}</style>\n  </head>`)
    if (out === html) throw new Error('inline-css: no </head> found')
    // <!-- scripts: a.js b.js --> becomes one inline script with those files from src/
    return out.replace(/<!-- scripts: (.+?) -->/, (_, names) => {
      const code = names.split(' ').map((n) => readFileSync(file(`./src/${n}`), 'utf8')).join('\n')
      return `<script type="module">\n${code}</script>`
    })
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
