// Makes dist/og-card.png (1200 x 630), the picture LinkedIn and iMessage show for a link to the site:
// name and school, over the 3D knot from the homepage.
//   npm run build && npm run og
// Set PW_CHROMIUM=/path/to/chrome to use a specific browser.
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'

const dist = new URL('../dist/', import.meta.url)
const data = (path) => readFileSync(new URL(path, dist)).toString('base64')
const html = `<!doctype html><style>
  @font-face { font-family: Archivo; src: url(data:font/woff2;base64,${data('fonts/archivo.woff2')}); font-weight: 100 900; font-stretch: 62% 125%; }
  body { margin: 0; width: 1200px; height: 630px; overflow: hidden; position: relative; background: #05050d; color: #fff; font: 500 34px/1.35 Archivo; }
  img { position: absolute; width: 800px; right: -70px; top: -85px; }
  div { position: absolute; left: 60px; top: 175px; }
  h1 { font-size: 104px; font-weight: 800; font-stretch: 125%; line-height: .9; letter-spacing: -.035em; margin: 0 0 34px; }
</style><img src="data:image/webp;base64,${data('projects/splatcore/knot.webp')}"><div><h1>Aniketh<br>Sriramoju</h1>Computer science<br>at UT Dallas</div>`

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {})
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.setContent(html, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: new URL('og-card.png', dist).pathname })
  console.log('wrote dist/og-card.png')
} finally {
  await browser.close()
}
