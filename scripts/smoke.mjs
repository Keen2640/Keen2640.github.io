// Smoke test for the built site (dist/). Serves it locally and checks, in Chromium:
//   - the page loads with no console errors or uncaught exceptions
//   - every in-page nav link (#id) points at an element that exists
//   - nothing is cut off at the viewport edge at phone (375 px) and desktop (1280 px) widths, light and dark
//   - accessibility: no serious or critical axe-core violations (WCAG 2.x A/AA rules), the first
//     Tab press reveals the skip link on screen, and focused links show a visible outline
//   - performance: the first visit downloads no third-party resources and not the MediaPipe
//     bundle; that only loads when "Play with your hand" is pressed
//   - hand tracking failing (CDN unreachable) shows a fallback message announced to screen readers
//   - the URLs other systems depend on still resolve: the Tesla Fleet API public key,
//     the OAuth callback page and the old ember-gs page (see README, "Files that must keep their URLs")
//
// Run after `npm run build`:  npm run smoke
// Set PW_CHROMIUM=/path/to/chrome to use a specific browser binary.
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { createRequire } from 'node:module'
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

const AXE_SOURCE = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')

const failures = []
const fail = (msg) => failures.push(msg)

// Fake camera so the hand-tracking path can run headless
const browser = await chromium.launch({
  ...(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}),
  args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
})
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

  // Accessibility. Reduced motion so axe sees settled colors, not mid-fade frames
  // (the site honours prefers-reduced-motion), after scrolling so lazy sections render.
  for (const width of [375, 1280]) {
    const label = `a11y ${width}px`
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
    await page.goto(base + '/', { waitUntil: 'networkidle' })
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForTimeout(500)
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(300)
    await page.addScriptTag({ content: AXE_SOURCE })
    const violations = await page.evaluate(async () => {
      const r = await window.axe.run(document, { resultTypes: ['violations'] })
      return r.violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => ({ id: v.id, impact: v.impact, help: v.help, targets: v.nodes.slice(0, 3).map((n) => n.target.join(' ')) }))
    })
    for (const v of violations) fail(`${label}: [${v.impact}] ${v.id}: ${v.help} (e.g. ${v.targets.join(', ')})`)

    // Keyboard: the first Tab lands on the skip link and moves it on screen
    // (the :focus style lands on the next frame, so wait for it instead of reading instantly)
    await page.keyboard.press('Tab')
    const onScreen = () => {
      const r = document.activeElement?.getBoundingClientRect()
      return !!r && r.left >= 0 && r.right <= window.innerWidth && r.top >= 0
    }
    const visible = await page.waitForFunction(onScreen, null, { timeout: 1000 }).then(() => true, () => false)
    const skip = { cls: await page.evaluate(() => String(document.activeElement?.className ?? '')), onScreen: visible }
    if (!String(skip.cls).includes('skip')) fail(`${label}: first Tab focuses "${skip.cls}", not the skip link`)
    else if (!skip.onScreen) fail(`${label}: skip link is focused but not visible on screen`)

    // Keyboard: a focused link shows a visible focus outline
    await page.keyboard.press('Tab')
    await page.waitForTimeout(100)
    const outline = await page.evaluate(() => {
      const cs = getComputedStyle(document.activeElement)
      return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth) || 0, shadow: cs.boxShadow }
    })
    if ((outline.style === 'none' || outline.width === 0) && outline.shadow === 'none') {
      fail(`${label}: the second focusable element shows no focus outline`)
    }
    await page.close()
  }

  // Performance guard: a normal visit must not fetch the MediaPipe bundle (~150 kB) or anything off-site.
  {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
    const urls = []
    page.on('request', (r) => urls.push(r.url()))
    await page.goto(base + '/', { waitUntil: 'networkidle' })
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForTimeout(500)
    for (const u of urls) {
      if (!u.startsWith(base)) fail(`first visit requested a third-party resource: ${u}`)
      else if (/vision_bundle/.test(u)) fail('first visit downloaded the MediaPipe bundle; it should load only on demand')
    }
    await page.close()
  }

  // Hand tracking with the model CDN unreachable: the page must say so, in an announced alert,
  // and the ball game must keep working with mouse/touch.
  {
    const ctx = await browser.newContext({ permissions: ['camera'] })
    const page = await ctx.newPage()
    page.on('pageerror', (e) => fail(`hand tracking fallback: uncaught exception: ${e.message}`))
    await page.route((u) => !u.href.startsWith(base), (r) => r.abort())
    await page.goto(base + '/', { waitUntil: 'networkidle' })
    const lazyLoaded = page.waitForRequest((r) => /vision_bundle/.test(r.url()), { timeout: 5000 }).then(
      () => true,
      () => false,
    )
    await page.click('button.hand-btn')
    if (!(await lazyLoaded)) fail('pressing "Play with your hand" did not load the MediaPipe bundle')
    const alert = await page.waitForSelector('.stage-error[role="alert"]', { timeout: 8000 }).catch(() => null)
    if (!alert) fail('hand tracking failed without an announced (role="alert") message')
    await ctx.close()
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
console.log('smoke test passed: 4 viewports, nav links, accessibility (axe + keyboard), lazy MediaPipe, hand-tracking fallback, Tesla key, /callback/, /ember-gs/')
