// Browser test for the built site (dist/). Checks, in Chromium:
//   - every page loads with no console errors, and every picture on it loads
//   - links inside the site (#sections, other pages, the resume) lead somewhere
//   - nothing is cut off at phone (375 px) and desktop (1280 px) widths
//   - accessibility: no serious or critical axe-core problems, a working skip link, visible keyboard focus
//   - nothing moves by itself: no CSS animations, no autoplaying video
//   - the page answers scrolling (name into the bar, panels stack), Back returns to the same spot, reduced motion turns it off
//   - the homepage's 3D scene draws, turns and trains, and the ember-gs chart switches
//   - somebody holding the previous version after an update gets the new page, not a blank one
//   - the resume downloads as a real PDF under a clear file name, and the video plays when asked to
//   - link previews: the share image and the tags that point at it
//   - the addresses other systems depend on still work: the Tesla public key, /callback/ and /ember-gs/
//
//   npm run build && npm run og && npm run smoke
// Set PW_CHROMIUM=/path/to/chrome to use a specific browser.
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

  for (const path of PAGES) for (const width of [375, 1280]) {
    const label = `${path} ${width}px`
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    page.on('console', (m) => m.type() === 'error' && fail(`${label}: console error: ${m.text()}`))
    page.on('pageerror', (e) => fail(`${label}: uncaught exception: ${e.message}`))
    const resp = await page.goto(base + path, { waitUntil: 'networkidle' })
    if (resp?.status() !== 200) fail(`${label}: returned ${resp?.status()}`)

    // every picture must load, including the ones further down that wait until you scroll to them
    await page.$$eval('img', (imgs) => Promise.all(imgs.map((i) => ((i.loading = 'eager'), i.decode().catch(() => {})))))
    const broken = await page.$$eval('img', (imgs) =>
      imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute('src')),
    )
    for (const b of broken) fail(`${label}: image did not load: ${b}`)
    await page.evaluate(() => window.scrollTo(0, 0))

    const missing = await page.$$eval('a[href^="#"]', (links) =>
      links.map((a) => a.getAttribute('href')).filter((h) => h && h.length > 1 && !document.getElementById(h.slice(1))),
    )
    for (const h of new Set(missing)) fail(`${label}: link ${h} has no matching element`)

    // links to other pages and files of the site, including their #section
    const inside = await page.$$eval('a[href^="/"]', (links) => [...new Set(links.map((a) => a.getAttribute('href')))])
    for (const href of inside) {
      const [target, id] = href.split('#')
      const r = await fetch(base + target)
      if (r.status !== 200) fail(`${label}: link ${href} returned ${r.status}`)
      else if (id && !(await r.text()).includes(`id="${id}"`)) fail(`${label}: link ${href} has no matching element`)
    }

    // nothing moves by itself, and no script is a separate file
    const lively = await page.evaluate(() => {
      const out = []
      for (const el of document.querySelectorAll('*')) {
        const cs = getComputedStyle(el)
        if (cs.animationName && cs.animationName !== 'none') out.push(`${el.tagName} is animated`)
      }
      for (const v of document.querySelectorAll('video')) if (v.autoplay || v.loop || !v.paused || !v.controls) out.push('video plays by itself or has no controls')
      if (document.querySelector('iframe')) out.push('there is an embedded page')
      return [...new Set(out)]
    })
    for (const l of lively) fail(`${label}: ${l}`)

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

  // Accessibility. Reduced motion so axe sees settled colors, not mid-fade frames
  // (the site honours prefers-reduced-motion), after scrolling so lazy sections render.
  await Promise.all(PAGES.flatMap((path) => [375, 1280].map(async (width) => {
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
  })))

  // A visit loads nothing from other sites, and not the video until someone presses play.
  {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
    const urls = []
    page.on('request', (r) => urls.push(r.url()))
    await page.goto(base + '/', { waitUntil: 'networkidle' })
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForTimeout(500)
    for (const u of urls) {
      if (!u.startsWith(base)) fail(`first visit requested a third-party resource: ${u}`)
      else if (/\.mp4/.test(u)) fail('first visit downloaded the video; it should load only when played')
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

  // Resume: every link downloads the same real PDF
  {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 } })
    await page.goto(base + '/', { waitUntil: 'networkidle' })
    const links = page.locator('a[download]:visible')
    const n = await links.count()
    if (n < 2) fail(`resume: ${n} download links, want one at the top and one at the bottom`)
    for (let i = 0; i < n; i++) {
      const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }), links.nth(i).click()])
      if (dl.suggestedFilename() !== 'Aniketh_Sriramoju_Resume.pdf') fail(`resume: downloads as ${dl.suggestedFilename()}`)
      if (!(await readFile(await dl.path())).subarray(0, 5).equals(Buffer.from('%PDF-'))) fail('resume: the download is not a PDF')
    }
    await page.close()
  }

  // The 3D scene and the chart: still until used, then they respond
  for (const width of [375, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 800 } })
    await page.goto(base + '/', { waitUntil: 'networkidle' })
    if (!(await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2')))) { await page.close(); continue }
    await page.waitForSelector('.scene.live', { timeout: 10000 }).catch(() => fail(`scene ${width}px: never drew`))
    const shot = () => page.evaluate(() => document.querySelector('.scene canvas').toDataURL())
    const first = await shot()
    await page.waitForTimeout(500)
    if ((await shot()) !== first) fail(`scene ${width}px: moves by itself`)
    const box = await page.locator('.scene').boundingBox()
    const at = [Math.min(width - 60, box.x + box.width * 0.7), box.y + box.height * 0.6]
    await page.mouse.move(...at); await page.mouse.down(); await page.mouse.move(at[0] - 90, at[1], { steps: 4 }); await page.mouse.up()
    await page.waitForTimeout(400)
    const turned = await shot()
    if (turned === first) fail(`scene ${width}px: dragging does not turn it`)
    await page.locator('#train').focus()
    for (let i = 0; i < 3; i++) await page.keyboard.press('PageDown')
    await page.waitForTimeout(1500)
    if ((await shot()) === turned) fail(`scene ${width}px: the training slider changes nothing`)
    const night = page.locator('.grid-demo')
    await night.scrollIntoViewIfNeeded()
    if (!/9\.2/.test(await night.locator('.gd-read').innerText())) fail(`chart ${width}px: does not start on the 11 pm timer`)
    await night.getByRole('radio', { name: /Coordinated/ }).click({ timeout: 5000 })
    if (!/5\.2/.test(await night.locator('.gd-read').innerText())) fail(`chart ${width}px: picking Coordinated does not show its 5.2 GW peak`)
    await page.close()
  }

  // Movement: it follows the scrollbar, and with reduced motion the page is an ordinary one
  await Promise.all([375, 1280].flatMap((width) => ['no-preference', 'reduce'].map(async (reducedMotion) => {
    const label = `movement ${width}px ${reducedMotion}`
    const still = reducedMotion === 'reduce'
    const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion })
    await page.goto(base + '/', { waitUntil: 'networkidle' })
    const to = async (y) => {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y)
      await page.waitForTimeout(150)
    }
    const shown = () => page.evaluate(() => ['.hero-name .line-in', '.name-rail .line-in', '.brand-word'].map((s) => {
      const all = [...document.querySelectorAll(s)]
      return all.length > 0 && all.every((e) => getComputedStyle(e).opacity === '1')
    }).join())
    const top = await shown()
    await to(60)
    const between = await shown()
    await to(700)
    const past = await shown()
    const want = still ? ['true,false,true', 'true,false,true', 'true,false,true'] : ['true,false,false', 'false,true,false', 'false,false,true']
    if ([top, between, past].join(' ') !== want.join(' ')) fail(`${label}: the name shows as ${[top, between, past].join(' ')}, want ${want.join(' ')}`)

    // 200 px before the second panel reaches the bar: the first one is held, so it overlaps
    const second = await page.evaluate(() => {
      const a = document.querySelector('.deck-item')
      return a.parentElement.getBoundingClientRect().top + window.scrollY + a.offsetHeight + parseFloat(getComputedStyle(a).marginBottom)
    })
    await to(second - 284)
    const overlap = await page.evaluate(() => {
      const [a, b] = document.querySelectorAll('.deck-item')
      return a.getBoundingClientRect().bottom - b.getBoundingClientRect().top
    })
    if (still ? overlap > 0 : overlap < 100) fail(`${label}: panels overlap by ${Math.round(overlap)}px`)

    // Into a project and back: the same spot on the homepage
    await to(second - 640) // the first panel's links in view, and the page at rest
    const link = page.locator('.featured .p-links a').first()
    await page.evaluate(() => addEventListener('pagehide', () => sessionStorage.setItem('left-at', String(window.scrollY))))
    await link.click()
    await page.waitForURL('**/projects/nextrun/')
    await page.locator('.cs-back').click()
    await page.waitForURL(base + '/')
    await page.waitForTimeout(900)
    const [before, after] = await page.evaluate(() => [Number(sessionStorage.getItem('left-at')), window.scrollY])
    if (before < 1000) fail(`${label}: did not record where the homepage was left (${before}px)`)
    if (Math.abs(after - before) > 5) fail(`${label}: Back lands at ${after}px instead of ${before}px`)
    await page.close()
  })))

  // The NextRun video plays when asked to (H.264 is missing from some Chromium builds: skip it there)
  for (const path of ['/', '/projects/nextrun/']) {
    const page = await browser.newPage()
    await page.goto(base + path, { waitUntil: 'networkidle' })
    const result = await page.evaluate(async () => {
      const v = document.querySelector('video')
      if (!v.canPlayType('video/mp4; codecs="avc1.42E01E"')) return 'skipped'
      await v.play()
      await new Promise((r) => setTimeout(r, 800))
      return v.currentTime > 0 ? 'plays' : 'stuck'
    }).catch((e) => e.message)
    if (result !== 'plays' && result !== 'skipped') fail(`${path}: video: ${result}`)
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
} finally {
  await browser.close()
  closeServer()
}

if (failures.length) {
  console.error(`smoke test: ${failures.length} problem(s)`)
  for (const f of failures) console.error('  - ' + f)
  process.exit(1)
}
console.log(`smoke test passed: ${PAGES.length} pages at 2 widths, pictures, links, accessibility, nothing moving by itself, movement on scroll, 3D scene, chart, old-copy recovery, resume, video, link previews, Tesla key, /callback/, /ember-gs/`)
