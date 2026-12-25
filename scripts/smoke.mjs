// Smoke test for the built site (dist/). Serves it locally and checks, in Chromium:
//   - every page (the portfolio and each case study) loads with no console errors or uncaught
//     exceptions, and every image on it loads
//   - every in-page nav link (#id) points at an element that exists
//   - nothing is cut off at the viewport edge at phone (375 px) and desktop (1280 px) widths, light and dark
//   - accessibility: no serious or critical axe-core violations (WCAG 2.x A/AA rules), the first
//     Tab press reveals the skip link on screen, and focused links show a visible outline
//   - performance: the first visit downloads no third-party resources and not the MediaPipe
//     bundle; that only loads when "Play with your hand" is pressed
//   - hand tracking failing (CDN unreachable) shows a fallback message announced to screen readers
//   - the resume buttons (hero, contact, end of the tour) download a real PDF under a clear file name
//   - right after an update, a browser holding the previous version of a page recovers by itself
//   - the URLs other systems depend on still resolve: the Tesla Fleet API public key,
//     the OAuth callback page and the old ember-gs page (see README, "Files that must keep their URLs")
//
// Run after `npm run build`:  npm run smoke
// Set PW_CHROMIUM=/path/to/chrome to use a specific browser binary.
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { chromium } from 'playwright'
import { serveDist } from './serve-dist.mjs'

const { base, close: closeServer } = await serveDist()

const AXE_SOURCE = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')

// Every page the build produces; each gets the viewport, link, overflow and accessibility checks.
const PAGES = ['/', '/projects/ember-gs/', '/projects/nextrun/']

const failures = []
const fail = (msg) => failures.push(msg)

// A stand-in for the MediaPipe bundle: the same two exports, but its "hand landmarker" returns a
// scripted hand instead of looking at the (fake) camera. Script, by time since the first frame:
//   0-1.2 s   open palm held up (hand seen; held 0.7 s it resets the ball)
//   1.2-2.4 s pinch low in the frame (a pinch calls the ball over: grabbed)
//   2.4-2.9 s flick straight up, letting go at 2.7 s while still moving (a shot)
//   after     open hand off to the side
const FAKE_MEDIAPIPE = `
function hand(curl, thumb) {
  const lm = new Array(21), P = (x, y) => ({ x, y, z: 0 })
  lm[0] = P(0, 0)
  const bases = [[-0.09, -0.2], [-0.03, -0.22], [0.03, -0.21], [0.085, -0.19]], spread = [-0.18, -0.06, 0.06, 0.18]
  bases.forEach(([bx, by], f) => {
    const k = 5 + f * 4; lm[k] = P(bx, by); let x = bx, y = by, a = spread[f]
    for (let j = 0; j < 3; j++) { a += curl[f] * 1.25; x += Math.sin(a) * [0.075, 0.055, 0.045][j]; y -= Math.cos(a) * [0.075, 0.055, 0.045][j]; lm[k + j + 1] = P(x, y) }
  })
  lm[1] = P(-0.06, -0.05); lm[2] = P(-0.11, -0.09)
  if (thumb === 'pinch') { const t = lm[8]; lm[3] = P((lm[2].x + t.x) / 2, (lm[2].y + t.y) / 2); lm[4] = P(t.x + 0.004, t.y + 0.004) }
  else { lm[3] = P(-0.16, -0.12); lm[4] = P(-0.21, -0.14) }
  return lm
}
// move the hand so the pinch point lands on screen fraction (fx, fy) of the court
function place(lm, fx, fy) {
  const cx = 1 - (0.15 + fx * 0.7), cy = 0.12 + fy * 0.66
  const px = (lm[4].x + lm[8].x) / 2, py = (lm[4].y + lm[8].y) / 2
  return lm.map((p) => ({ x: p.x + cx - px, y: p.y + cy - py, z: 0 }))
}
let t0 = null
function frame(ms) {
  if (t0 === null) t0 = ms
  const t = (ms - t0) / 1000
  if (t < 1.2) return place(hand([0, 0, 0, 0], 'out'), 0.5, 0.55)
  if (t < 2.4) return place(hand([0.35, 0, 0, 0], 'pinch'), 0.5, 0.9)
  if (t < 2.9) { const k = (t - 2.4) / 0.5; return place(hand([0.35, 0, 0, 0], t < 2.7 ? 'pinch' : 'out'), 0.5, 0.9 - k * 0.8) }
  return place(hand([0.6, 0.6, 0.6, 0.6], 'out'), 0.8, 0.5)
}
export const FilesetResolver = { forVisionTasks: async () => ({}) }
export const HandLandmarker = {
  createFromOptions: async () => ({ detectForVideo: (_v, ms) => ({ landmarks: [frame(ms)] }), close() {} }),
}
`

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

  for (const path of PAGES) for (const width of [375, 1280]) {
    for (const scheme of ['light', 'dark']) {
      const label = `${path} ${width}px ${scheme}`
      const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: scheme })
      page.on('console', (m) => m.type() === 'error' && fail(`${label}: console error: ${m.text()}`))
      page.on('pageerror', (e) => fail(`${label}: uncaught exception: ${e.message}`))
      const resp = await page.goto(base + path, { waitUntil: 'networkidle' })
      if (resp?.status() !== 200) fail(`${label}: returned ${resp?.status()}`)

      // every image (charts are lazy-loaded) must actually load
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
      await page.waitForLoadState('networkidle')
      const broken = await page.$$eval('img', (imgs) =>
        imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute('src')),
      )
      for (const b of broken) fail(`${label}: image did not load: ${b}`)
      await page.evaluate(() => window.scrollTo(0, 0))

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
  for (const path of PAGES) for (const width of [375, 1280]) {
    const label = `a11y ${path} ${width}px`
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
    await page.goto(base + path, { waitUntil: 'networkidle' })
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

  // Link previews: the card image exists at 1200 x 630 and every page points at it; the homepage
  // carries valid JSON-LD Person markup. (dist/og-card.png comes from `npm run og`.)
  {
    const card = await fetch(base + '/og-card.png')
    if (card.status !== 200) fail(`og-card.png returned ${card.status} (run npm run og after the build)`)
    else {
      const b = Buffer.from(await card.arrayBuffer())
      const w = b.readUInt32BE(16), h = b.readUInt32BE(20) // PNG IHDR
      if (b.toString('ascii', 1, 4) !== 'PNG' || w !== 1200 || h !== 630) fail(`og-card.png is not a 1200x630 PNG (${w}x${h})`)
    }
    for (const path of PAGES) {
      const html = await (await fetch(base + path)).text()
      for (const tag of ['og:image" content="https://keen2640.github.io/og-card.png', 'twitter:card" content="summary_large_image', 'og:image:alt'])
        if (!html.includes(tag)) fail(`${path}: missing ${tag.split('"')[0]}`)
    }
    const home = await (await fetch(base + '/')).text()
    const ld = home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
    try {
      const person = JSON.parse(ld?.[1] ?? '')
      if (person['@type'] !== 'Person' || !person.name || !person.sameAs?.length) fail('JSON-LD is not a Person with a name and sameAs')
    } catch {
      fail('homepage JSON-LD is missing or not valid JSON')
    }
  }

  // "How I measure": three cards, each linking to a page that answers 200.
  {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
    await page.goto(base + '/', { waitUntil: 'networkidle' })
    const links = await page.$$eval('.measure-card a', (as) => as.map((a) => a.getAttribute('href')))
    if (links.length !== 3) fail(`How I measure: ${links.length} cards, want 3`)
    for (const href of links) {
      if (!href || href.startsWith('http')) continue // the GitHub link is checked by hand, not from CI
      const r = await fetch(base + href)
      if (r.status !== 200) fail(`How I measure: ${href} returned ${r.status}`)
    }
    await page.close()
  }

  // NextRun eval explorer: picking an event and a version redraws the 543 clips, and the counts add up.
  {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 } })
    await page.goto(base + '/projects/nextrun/', { waitUntil: 'networkidle' })
    const state = () =>
      page.evaluate(() => ({
        cells: document.querySelectorAll('.ev-waffle span').length,
        tp: document.querySelectorAll('.ev-waffle .is-tp').length,
        legend: [...document.querySelectorAll('.ev-legend .ev-count')].map((e) => Number(e.textContent)),
      }))
    await page.locator('.ev-row', { hasText: 'Offensive rebounds' }).click()
    const now = await state()
    await page.locator('.ev-detail [role="radio"]', { hasText: 'First version' }).click()
    const before = await state()
    const sum = (a) => a.reduce((x, y) => x + y, 0)
    if (now.cells !== 543 || sum(now.legend) !== 543) fail(`eval explorer: ${now.cells} clips drawn, legend sums to ${sum(now.legend)}`)
    if (now.tp !== 54 || before.tp !== 55 || before.legend[2] !== 156) {
      fail(`eval explorer: offensive rebounds show ${before.tp} -> ${now.tp} caught, ${before.legend[2]} false alarms first (want 55 -> 54, 156)`)
    }
    await page.close()
  }

  // ember-gs year chart: switching the measure and reading a night with the keyboard. Aug 12 is the
  // default keyboard start; its coordinated EV peak comes straight from the generated data file.
  {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 } })
    await page.goto(base + '/projects/ember-gs/', { waitUntil: 'networkidle' })
    const svg = page.locator('.yc-svg')
    await svg.focus()
    await page.keyboard.press('ArrowRight')
    const when = await page.textContent('.yc-when')
    if (when !== 'Aug 13') fail(`year chart: ArrowRight from Aug 12 shows "${when}", want "Aug 13"`)
    await page.locator('.yc-metrics [role="radio"]', { hasText: 'Cost' }).click()
    const title = await page.textContent('.yc-title')
    if (!/cost/i.test(title ?? '')) fail(`year chart: picking Cost shows title "${title}"`)
    const legend = await page.locator('.yc .gd-peak').allTextContents()
    if (legend.length !== 4 || !legend.every((t) => /¢\/kWh/.test(t))) fail(`year chart legend after Cost: ${legend.join(' | ')}`)
    await page.close()
  }

  // Hero game by keyboard: Space enters aim mode, Space again shoots from the top of the key.
  {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    await page.goto(base + '/', { waitUntil: 'networkidle' })
    await page.focus('.stage-canvas')
    await page.keyboard.press('Space')
    const hint = await page.textContent('.stage-hint')
    if (!/Space to shoot/.test(hint ?? '')) fail(`hero: Space didn't start keyboard aiming (hint: "${hint}")`)
    await page.waitForTimeout(900)
    await page.keyboard.press('Space')
    await page.waitForTimeout(2200)
    const you = (await page.textContent('.hud-tr')) ?? ''
    if (!/you\s*[01]\/1/i.test(you)) fail(`hero: a keyboard shot wasn't counted (HUD: "${you.replace(/\s+/g, ' ')}")`)
    if (!(await page.locator('.hud-streak').count())) fail('hero: no streak readout after a shot')
    await page.close()
  }

  // Hand control end to end with a scripted hand (FAKE_MEDIAPIPE above): the first-time tutorial
  // shows and ticks off each step, a pinch grabs, a flick shoots, and the shot is counted.
  {
    const ctx = await browser.newContext({ permissions: ['camera'] })
    const page = await ctx.newPage()
    page.on('pageerror', (e) => fail(`scripted hand: uncaught exception: ${e.message}`))
    await page.route(/vision_bundle-[^/]*\.js$/, (r) => r.fulfill({ contentType: 'text/javascript', body: FAKE_MEDIAPIPE }))
    await page.goto(base + '/', { waitUntil: 'networkidle' })
    await page.click('button.hand-btn:has-text("Play with your hand")')
    const tut = page.locator('.tut')
    if (!(await tut.isVisible().catch(() => false))) await tut.waitFor({ timeout: 3000 }).catch(() => fail('scripted hand: no tutorial on first use'))
    const doneSteps = () => page.locator('.tut li.is-done').count()
    await page.waitForFunction(() => document.querySelectorAll('.tut li.is-done').length >= 1, null, { timeout: 4000 })
      .catch(async () => fail(`scripted hand: tutorial didn't tick "hand seen" (done: ${await doneSteps()})`))
    await page.waitForFunction(() => /Nice shot/.test(document.querySelector('.tut')?.textContent ?? ''), null, { timeout: 8000 })
      .catch(async () => fail(`scripted hand: the pinch-and-flick didn't finish the tutorial (steps done: ${await doneSteps()})`))
    const hud = (await page.textContent('.hud-tr')) ?? ''
    if (!/you\s*[01]\/1/i.test(hud)) fail(`scripted hand: the flick wasn't counted as a shot (HUD: "${hud.replace(/\s+/g, ' ')}")`)
    // second time: the tutorial is remembered as done
    await page.click('button.hand-btn:has-text("Stop camera")')
    await page.click('button.hand-btn:has-text("Play with your hand")')
    await page.waitForTimeout(600)
    if (await tut.count()) fail('scripted hand: the tutorial came back after it was finished')
    await ctx.close()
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
  // Resume: click the hero button for real, then check the other places link to the same file
  {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 } })
    await page.goto(base + '/', { waitUntil: 'networkidle' })
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }), page.locator('.hero-actions a[download]').click()])
    if (dl.suggestedFilename() !== 'Aniketh_Sriramoju_Resume.pdf') fail(`resume: downloads as ${dl.suggestedFilename()}`)
    if (!(await readFile(await dl.path())).subarray(0, 5).equals(Buffer.from('%PDF-'))) fail('resume: the download is not a PDF')
    const hero = await page.locator('.hero-actions a[download]').getAttribute('href')
    if ((await page.locator('.contact-links a[download]').getAttribute('href')) !== hero) fail('resume: contact link differs from the hero link')
    await page.goto(base + '/?t#tour', { waitUntil: 'networkidle' })
    for (let k = 0; k < 8; k++) await page.keyboard.press('ArrowRight')
    const end = page.locator('.tour a[download]')
    await end.waitFor({ timeout: 3000 }).catch(() => {}) // the end card animates in after the last key press
    if (!(await end.count()) || (await end.getAttribute('href')) !== hero) fail('resume: no matching link on the tour end card')
    await page.close()
  }

  // The 30-second tour: opens from the hero, advances by key and by itself, passes axe inside
  // the dialog, closes on Escape with focus back on the button, and opens from a /#tour link.
  for (const width of [375, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 860 } })
    page.on('pageerror', (e) => fail(`tour ${width}px: uncaught exception: ${e.message}`))
    await page.goto(base + '/', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'The 30-second version' }).click()
    const step = () => page.locator('.tour-step').textContent()
    await page.waitForTimeout(400)
    if (!(await step())?.startsWith('01')) fail(`tour ${width}px: did not open on slide 1`)
    await page.addScriptTag({ content: AXE_SOURCE })
    const tv = await page.evaluate(async () => {
      const r = await window.axe.run(document.querySelector('.tour'), { resultTypes: ['violations'] })
      return r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)
    })
    if (tv.length) fail(`tour ${width}px: axe violations ${tv.join(', ')}`)
    await page.waitForTimeout(5300)
    if (!(await step())?.startsWith('02')) fail(`tour ${width}px: did not auto-advance (at ${await step()})`)
    await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(700)
    if (!(await step())?.startsWith('03')) fail(`tour ${width}px: ArrowRight did not advance`)
    await page.keyboard.press('Escape')
    await page.waitForTimeout(700)
    if (await page.locator('.tour').count()) fail(`tour ${width}px: Escape did not close it`)
    const focused = await page.evaluate(() => document.activeElement?.textContent ?? '')
    if (!focused.includes('30-second')) fail(`tour ${width}px: focus not returned to the button`)
    await page.close()
  }
  // No slide is cut off, down to a small phone and a short laptop window (both sizes at once)
  await Promise.all(
    [{ width: 375, height: 667 }, { width: 1366, height: 600 }].map(async (viewport) => {
      const label = `tour ${viewport.width}x${viewport.height}`
      const page = await browser.newPage({ viewport })
      await page.goto(base + '/#tour', { waitUntil: 'networkidle' })
      const slides = await page.locator('.tour-bar').count()
      for (let k = 1; k <= slides; k++) {
        await page.locator('.tour-step', { hasText: `0${k} /` }).waitFor({ timeout: 3000 })
        await page.waitForTimeout(1300) // leave + enter animations
        const cut = await page.evaluate(() => {
          const s = document.querySelector('.tour-slide')
          const box = s.getBoundingClientRect()
          return [...s.children]
            .filter((e) => !e.classList.contains('tour-bg'))
            .map((e) => e.getBoundingClientRect())
            .some((r) => r.top < box.top - 1 || r.bottom > box.bottom + 1 || r.right > box.right + 1)
        })
        if (cut) fail(`${label}: slide ${k} is cut off`)
        if (k < slides) await page.keyboard.press('ArrowRight')
      }
      await page.close()
    }),
  )
  {
    const page = await browser.newPage()
    await page.goto(base + '/#tour', { waitUntil: 'networkidle' })
    if (!(await page.locator('.tour').count())) fail('tour: a link to /#tour does not open it')
    await page.close()
  }

  // After an update: a browser still holding the previous HTML must end up on the new version, on every page.
  // If the files are simply unreachable it must not reload in a loop, and must say something.
  await Promise.all(
    PAGES.flatMap((path) => [
      (async () => {
        const page = await browser.newPage()
        const old = (await (await fetch(base + path)).text()).replace(/(\/assets\/)[\w-]+(\.js"><\/script>)/, '$1previous-build$2')
        if (!old.includes('previous-build')) fail(`stale ${path}: could not fake the previous version`)
        await page.route(base + path, (r) => r.fulfill({ contentType: 'text/html', body: old }), { times: 1 })
        await page.goto(base + path)
        if (!(await page.locator('#root h1').first().waitFor({ timeout: 8000 }).then(() => true, () => false)))
          fail(`stale ${path}: a visitor holding the previous version stays on a blank page`)
        await page.close()
      })(),
      (async () => {
        const page = await browser.newPage()
        let loads = 0
        page.on('request', (r) => r.isNavigationRequest() && loads++)
        await page.route(/\/assets\/[^/]*\.js$/, (r) => r.fulfill({ status: 404, body: 'not found' }))
        await page.goto(base + path)
        await page.waitForTimeout(2500)
        if (loads !== 1) fail(`unreachable files ${path}: loaded the page ${loads} times instead of once`)
        if (!/refresh/.test(await page.locator('#root').innerText())) fail(`unreachable files ${path}: the page is blank`)
        await page.close()
      })(),
    ]),
  )
  // The same for a tab left open across an update: hand tracking, which loads on demand, is gone by then
  {
    const page = await browser.newPage()
    let loads = 0
    page.on('request', (r) => r.isNavigationRequest() && loads++)
    await page.goto(base + '/', { waitUntil: 'networkidle' })
    const newer = (await (await fetch(base + '/')).text()).replace(/(\/assets\/)[\w-]+(\.js"><\/script>)/, '$1next-build$2')
    await page.route(/vision_bundle-[^/]*\.js$/, (r) => r.fulfill({ status: 404, body: 'not found' }))
    await page.route(base + '/', (r) => r.fulfill({ contentType: 'text/html', body: newer }), { times: 1 })
    await page.getByRole('button', { name: /play with your hand/i }).click()
    await page.waitForTimeout(3000)
    if (loads !== 2 || !(await page.locator('#root h1').count())) fail(`tab open across an update: page loads ${loads}, expected one reload`)
    await page.close()
  }
} finally {
  await browser.close()
  closeServer()
}

if (failures.length) {
  console.error(`smoke test: ${failures.length} problem(s)`)
  for (const f of failures) console.error('  - ' + f)
  process.exit(1)
}
console.log(`smoke test passed: ${PAGES.length} pages x 4 viewports, images, nav links, accessibility (axe + keyboard), lazy MediaPipe, hand-tracking fallback, scripted hand (tutorial, pinch, flick), hero keyboard play, NextRun eval explorer, ember-gs year chart, 30-second tour, resume download, link-preview card + JSON-LD, How I measure, stale-page recovery, Tesla key, /callback/, /ember-gs/`)
