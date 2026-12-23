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
    const page = await browser.newPage({ viewport, colorScheme: 'dark', deviceScaleFactor: 1 })
    await page.goto(base + path, { waitUntil: 'networkidle' })
    // let entrance animations and the hero's first frames settle
    await page.waitForTimeout(1500)
    await page.screenshot({ path: `${OUT}${name}-${size}.png` })
    // scroll through once so lazy sections and scroll-driven reveals render, then capture it all
    await page.evaluate(async () => {
      // behavior 'instant': the site sets scroll-behavior: smooth, which would make each step an
      // animation that never gets far in 120 ms, leaving most sections unrevealed (blank) in the shot
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
        scrollTo({ top: y, behavior: 'instant' })
        await new Promise((r) => setTimeout(r, 120))
      }
      scrollTo({ top: 0, behavior: 'instant' })
    })
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(600)
    await page.screenshot({ path: `${OUT}${name}-${size}-full.png`, fullPage: true })
    await page.close()
    console.log(`  ${name} ${size}`)
  }
} finally {
  await browser.close()
  close()
}
