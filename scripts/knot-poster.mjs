// Saves the 3D scene's starting view as public/projects/splatcore/knot.webp, the picture shown until the
// live scene is ready.   npm run build && node scripts/knot-poster.mjs
import { writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { serveDist } from './serve-dist.mjs'

const { base, close } = await serveDist()
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {})
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 700 } })
  await page.goto(base)
  await page.addStyleTag({ content: '.scene { width: 800px !important; margin: 0 !important }' })
  await page.waitForSelector('.scene.live')
  await page.evaluate(() => dispatchEvent(new Event('resize')))
  await page.waitForTimeout(500)
  const url = await page.evaluate(() => document.querySelector('.scene canvas').toDataURL('image/webp', 0.75))
  writeFileSync(new URL('../public/projects/splatcore/knot.webp', import.meta.url), Buffer.from(url.split(',')[1], 'base64'))
  console.log('wrote public/projects/splatcore/knot.webp')
} finally {
  await browser.close()
  close()
}
