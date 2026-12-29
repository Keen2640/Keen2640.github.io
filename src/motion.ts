// The homepage's movement. All of it follows the scrollbar, so nothing here runs on its own:
//   - the big name shrinks into the top bar
//   - the three large project panels stack: each one holds still while the next slides over it
//   - the line next to the jobs fills in as you read down
// With "reduce motion" on, none of this starts and the page is an ordinary page.

const NAV = 84 // the top bar plus a little air
const clamp = (x: number) => Math.min(1, Math.max(0, x))
const smooth = (x: number) => x * x * (3 - 2 * x)

type Word = { hero: HTMLElement; bar: HTMLElement; rail: HTMLElement; copy: HTMLElement; range: number; dx: number; scale: number }

export function startMotion() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}
  const html = document.documentElement
  const all = (s: string) => [...document.querySelectorAll<HTMLElement>(s)]
  html.classList.add('moves')

  // Each word of the name travels in a "rail": a strip that starts at the word and runs to the end of the
  // page. The copy inside is position: sticky, so the browser itself carries it up to the bar in step with
  // the scroll, and this code only has to shrink it and move it sideways.
  const bars = all('.brand-word')
  const words: Word[] = all('.hero-name .line-in').map((hero, i) => {
    const rail = document.createElement('div')
    rail.className = 'name-rail'
    rail.setAttribute('aria-hidden', 'true')
    const copy = document.createElement('span')
    copy.className = hero.className
    copy.textContent = hero.textContent
    rail.append(copy)
    document.getElementById('root')!.append(rail)
    return { hero, bar: bars[i], rail, copy, range: 1, dx: 0, scale: 1 }
  })

  const deck = all('.deck-item')
  const cards = deck.map((d) => d.firstElementChild as HTMLElement)
  let starts: number[] = [] // where each panel begins on the page when nothing is held
  const timeline = document.querySelector<HTMLElement>('.timeline')
  const jobs = all('.tl-item')
  let vh = 0
  let vw = 0

  function measure() {
    // A phone's address bar sliding away changes the height a little; ignore that, or panels would jump
    if (innerWidth !== vw || Math.abs(innerHeight - vh) > 130) {
      vw = innerWidth
      vh = innerHeight
    }
    for (const w of words) {
      const from = w.hero.getBoundingClientRect()
      const to = w.bar.getBoundingClientRect()
      const top = from.top + scrollY
      w.rail.style.top = `${top}px`
      w.rail.style.left = `${from.left}px`
      w.copy.style.top = `${to.top}px`
      w.copy.style.fontSize = getComputedStyle(w.hero).fontSize
      w.range = Math.max(1, top - to.top)
      w.dx = to.left - from.left
      w.scale = to.width / from.width
    }
    // A panel holds once its end is 60% of the way down the screen, so its links stay readable first
    let y = 0
    if (deck.length) y = deck[0].parentElement!.getBoundingClientRect().top + scrollY
    starts = deck.map((d) => {
      const at = y
      d.style.top = `${Math.min(NAV, vh * 0.6 - d.offsetHeight)}px`
      y += d.offsetHeight + parseFloat(getComputedStyle(d).marginBottom)
      return at
    })
    draw()
  }

  function draw() {
    for (const w of words) {
      const p = clamp(scrollY / w.range)
      // It shrinks along the left edge first, then steps aside to land next to the "AS" mark
      const aside = smooth(clamp((p - 0.35) / 0.5))
      w.copy.style.transform = p ? `translateX(${w.dx * aside}px) scale(${1 + (w.scale - 1) * smooth(p)})` : ''
      // One copy is visible at a time: the heading, then the traveling one, then the one in the bar
      w.hero.style.opacity = p > 0 ? '0' : ''
      w.copy.style.opacity = p > 0 && p < 1 ? '1' : '0'
      w.bar.style.opacity = p < 1 ? '0' : '1'
    }

    const tops = deck.map((d) => d.getBoundingClientRect().top)
    cards.forEach((card, i) => {
      if (i === cards.length - 1) return
      const p = clamp((vh * 0.6 - tops[i + 1]) / (vh * 0.6 - NAV))
      card.style.transformOrigin = `50% ${vh * 0.4 - tops[i]}px`
      card.style.transform = p ? `scale(${1 - 0.06 * p})` : ''
      card.style.opacity = p > 0.35 ? String(1 - (p - 0.35) / 0.65) : ''
    })

    if (timeline) {
      const r = timeline.getBoundingClientRect()
      const read = innerHeight * 0.6
      timeline.style.setProperty('--read', String(clamp((read - r.top) / r.height)))
      for (const j of jobs) j.classList.toggle('is-read', j.getBoundingClientRect().top + 46 < read)
    }
  }

  // Tabbing back into a panel that another one covers: bring it out again
  function onFocus(e: FocusEvent) {
    const i = deck.findIndex((d) => d.contains(e.target as Node))
    if (i < 0 || i === deck.length - 1) return
    const r = (e.target as HTMLElement).getBoundingClientRect()
    if (deck[i + 1].getBoundingClientRect().top >= r.bottom) return
    scrollTo({ top: starts[i] + r.top - deck[i].getBoundingClientRect().top - vh * 0.3, behavior: 'instant' })
  }

  let frame = 0
  const onScroll = () => {
    frame ||= requestAnimationFrame(() => {
      frame = 0
      draw()
    })
  }
  const ro = new ResizeObserver(measure)
  ro.observe(document.body)
  measure()
  document.fonts.ready.then(measure)
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('resize', measure)
  document.addEventListener('focusin', onFocus)

  return () => {
    cancelAnimationFrame(frame)
    ro.disconnect()
    removeEventListener('scroll', onScroll)
    removeEventListener('resize', measure)
    document.removeEventListener('focusin', onFocus)
    html.classList.remove('moves')
    for (const w of words) {
      w.rail.remove()
      w.hero.style.opacity = w.bar.style.opacity = ''
    }
    for (const c of cards) c.removeAttribute('style')
  }
}
