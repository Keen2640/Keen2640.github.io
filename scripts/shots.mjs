// Screenshots of the built site (dist/) for pull-request previews: every page at phone
// (375 px) and desktop (1280 px) width, the first screen and the full page, so a reviewer
// can see a change without checking out the branch. CI posts them on the PR.
//
//   npm run build && npm run shots          # writes shots/*.png
// Set PW_CHROMIUM=/path/to/chrome to use a specific browser binary.
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { serveDist } from './serve-dist.mjs'

const PAGES = [
  ['home', '/'],
  ['nextrun', '/projects/nextrun/'],
  ['ember-gs', '/projects/ember-gs/'],
]
const SIZES = [
  ['phone', { width: 375, height: 812 }],
  ['desktop', { width: 1280, height: 800 }],
]
const OUT = new URL('../shots/', import.meta.url).pathname

await mkdir(OUT, { recursive: true })
const { base, close } = await serveDist()
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {})
try {
  for (const [name, path] of PAGES) for (const [size, viewport] of SIZES) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1 })
    await page.goto(base + path, { waitUntil: 'networkidle' })
    await page.screenshot({ path: `${OUT}${name}-${size}.png` })
    // pictures further down load as you scroll, so load them all before the full-page shot
    await page.$$eval('img', (imgs) => imgs.forEach((i) => (i.loading = 'eager')))
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(300)
    await page.screenshot({ path: `${OUT}${name}-${size}-full.png`, fullPage: true })
    await page.close()
    console.log(`  ${name} ${size}`)
  }
} finally {
  await browser.close()
  close()
}
