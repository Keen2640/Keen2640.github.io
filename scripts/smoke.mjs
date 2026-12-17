// Smoke test for the built site (dist/). Serves it locally and checks, in Chromium:
//   - the page loads with no console errors or uncaught exceptions
//   - every in-page nav link (#id) points at an element that exists
//   - nothing is cut off at the viewport edge at phone (375 px) and desktop (1280 px) widths, light and dark
//   - the URLs other systems depend on still resolve: the Tesla Fleet API public key,
//     the OAuth callback page and the old ember-gs page (see README, "Files that must keep their URLs")
//
// Run after `npm run build`:  npm run smoke
// Set PW_CHROMIUM=/path/to/chrome to use a specific browser binary.
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { chromium } from 'playwright'

const DIST = new URL('../dist/', import.meta.url).pathname
const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.json': 'application/json', '.wasm': 'application/wasm', '.txt': 'text/plain',
  '.pem': 'application/x-pem-file', '.woff2': 'font/woff2', '.task': 'application/octet-stream',
}

async function resolveFile(urlPath) {
  const safe = normalize(decodeURIComponent(urlPath.split('?')[0])).replace(/^(\.\.[/\\])+/, '')
  let file = join(DIST, safe)
  if (!file.startsWith(DIST)) return null
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html')
    await stat(file)
    return file
  } catch {
    return null
  }
}

const server = createServer(async (req, res) => {
  const file = await resolveFile(req.url ?? '/')
  if (!file) {
    res.writeHead(404).end('not found')
    return
  }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
  res.end(await readFile(file))
})
await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
const base = `http://127.0.0.1:${server.address().port}`

const failures = []
const fail = (msg) => failures.push(msg)

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {})
try {
  // Files that other systems fetch by URL
  for (const [path, mustContain] of [
    ['/.well-known/appspecific/com.tesla.3p.public-key.pem', 'BEGIN PUBLIC KEY'],
    ['/callback/', 'code'],
    ['/ember-gs/', 'ember'],
  ]) {
    const r = await fetch(base + path)
    const body = await r.text()
    if (r.status !== 200) fail(`${path} returned ${r.status}`)
    else if (!body.includes(mustContain)) fail(`${path} does not contain "${mustContain}"`)
  }

  for (const width of [375, 1280]) {
    for (const scheme of ['light', 'dark']) {
      const label = `${width}px ${scheme}`
      const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: scheme })
      page.on('console', (m) => m.type() === 'error' && fail(`${label}: console error: ${m.text()}`))
      page.on('pageerror', (e) => fail(`${label}: uncaught exception: ${e.message}`))
      const resp = await page.goto(base + '/', { waitUntil: 'networkidle' })
      if (resp?.status() !== 200) fail(`${label}: / returned ${resp?.status()}`)

      const missing = await page.$$eval('a[href^="#"]', (links) =>
        links.map((a) => a.getAttribute('href')).filter((h) => h && h.length > 1 && !document.getElementById(h.slice(1))),
      )
      for (const h of new Set(missing)) fail(`${label}: link ${h} has no matching element`)

      // html/body clip horizontal overflow, so the page never scrolls sideways; content that is too
      // wide gets cut off silently instead. Find visible elements that stick out past the viewport,
      // ignoring anything inside a container that crops on purpose (overflow hidden/clip/auto/scroll).
      const cutOff = await page.evaluate(() => {
        const vw = window.innerWidth
        const clipsX = (el) => ['hidden', 'clip', 'auto', 'scroll'].includes(getComputedStyle(el).overflowX)
        const out = []
        for (const el of document.body.querySelectorAll('*')) {
          if (el.closest('[aria-hidden="true"]')) continue
          const r = el.getBoundingClientRect()
          if (r.width === 0 || r.height === 0 || getComputedStyle(el).visibility === 'hidden') continue
          if (r.right <= vw + 1 && r.left >= -1) continue
          if (r.right <= 0 || r.left >= vw) continue // fully off-screen on purpose (e.g. skip link)
          let a = el.parentElement
          let cropped = false
          while (a && a !== document.body && a !== document.documentElement) {
            if (clipsX(a)) { cropped = true; break }
            a = a.parentElement
          }
          if (cropped) continue
          const name = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') +
            (el.classList.length ? '.' + [...el.classList].join('.') : '')
          out.push(`${name} spans ${Math.round(r.left)}..${Math.round(r.right)}px`)
        }
        return out.slice(0, 5)
      })
      for (const c of cutOff) fail(`${label}: cut off at the viewport edge: ${c}`)
      await page.close()
    }
  }
} finally {
  await browser.close()
  server.close()
}

if (failures.length) {
  console.error(`smoke test: ${failures.length} problem(s)`)
  for (const f of failures) console.error('  - ' + f)
  process.exit(1)
}
console.log('smoke test passed: 4 viewports, nav links, Tesla key, /callback/, /ember-gs/')
