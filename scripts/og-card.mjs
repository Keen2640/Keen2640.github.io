// Makes dist/og-card.png (1200 x 630), the picture LinkedIn and iMessage show for a link to the site:
// name and school on the left, a frame from NextRun on the right.
//   npm run build && npm run og
// Set PW_CHROMIUM=/path/to/chrome to use a specific browser.
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'

const dist = new URL('../dist/', import.meta.url)
const photo = readFileSync(new URL('projects/nextrun/nextrun-game-poster.jpg', dist)).toString('base64')
const html = `<!doctype html><style>
  body { margin: 0; width: 1200px; height: 630px; display: flex; background: #fff; color: #1c1c1c;
         font: 30px/1.4 'Helvetica Neue', Helvetica, Arial, sans-serif; }
  div { width: 500px; box-sizing: border-box; padding: 0 40px 0 64px; display: flex; flex-direction: column; justify-content: center; }
  h1 { font-size: 66px; line-height: 1.08; letter-spacing: -.01em; margin: 0 0 22px; }
  p { margin: 0; color: #595959; }
  img { width: 700px; height: 630px; object-fit: cover; object-position: 68% 50%; }
</style><div><h1>Aniketh Sriramoju</h1><p>Computer science<br>at UT Dallas</p></div><img src="data:image/jpeg;base64,${photo}">`

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {})
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.setContent(html, { waitUntil: 'load' })
  await page.screenshot({ path: new URL('og-card.png', dist).pathname })
  console.log('wrote dist/og-card.png')
} finally {
  await browser.close()
}
