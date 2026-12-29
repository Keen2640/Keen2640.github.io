// Builds the link-preview image (Open Graph / Twitter card, 1200 x 630) from the built site itself:
// the real hero (name, role and the 3D scene) is rendered in Chromium and screenshotted into
// dist/og-card.png, so the card can never drift from the page.
//
//   npm run build && npm run og          # writes dist/og-card.png (deploy.yml runs this)
// Set PW_CHROMIUM=/path/to/chrome to use a specific browser binary.
import { chromium } from 'playwright'
import { serveDist } from './serve-dist.mjs'

const OUT = new URL('../dist/og-card.png', import.meta.url).pathname
const W = 1200
const H = 630

// Card layout on top of the hero: no navigation or buttons, the name and the 3D scene side by side,
// and the site's address along the bottom.
const CARD_CSS = `
  header, .skip, .hero-actions, .knot-controls, .knot-cap, .hero-strip,
  section:not(.hero), footer { display: none !important; }
  html, body { overflow: hidden !important; }
  .hero { min-height: 0 !important; height: ${H}px !important; padding: 64px 0 0 !important; margin: 0 !important;
          box-sizing: border-box; justify-content: flex-start !important; }
  .hero .wrap { padding-left: 72px !important; padding-right: 72px !important; } /* room for previews that crop the edges */
  .og-url { position: fixed; left: 72px; bottom: 44px; font: 500 22px "JetBrains Mono Variable", monospace;
            letter-spacing: .02em; color: #8fb0ff; }
`

const { base, close } = await serveDist()
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {})
try {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
  await page.goto(base + '/', { waitUntil: 'networkidle' })
  await page.addStyleTag({ content: CARD_CSS })
  await page.evaluate(() => {
    const u = document.createElement('div')
    u.className = 'og-url'
    u.textContent = 'keen2640.github.io'
    document.body.appendChild(u)
  })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForSelector('.scene.live', { timeout: 10000 }).catch(() => {}) // without WebGL the still picture is used
  await page.screenshot({ path: OUT, clip: { x: 0, y: 0, width: W, height: H } })
  console.log(`wrote dist/og-card.png (${W} x ${H})`)
} finally {
  await browser.close()
  close()
}
