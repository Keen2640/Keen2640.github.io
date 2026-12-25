import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { profile } from '../data'
import { CountUp } from './CountUp'
import { fleetNight } from './fleetNight'

// "The 30-second version": a full-screen, story-style tour for people skimming (recruiters).
// Six five-second slides (30 seconds), then an end card that stays. Tap the right side (or →) for next, the left side (or ←) for back,
// hold (or Space) to pause, Esc to close. Opens from the hero button or from a link to /#tour.
// Every number here is already on the site and traceable to a project's committed results.

const SLIDE_MS = 5000
const ease = [0.22, 1, 0.36, 1] as const
const BASE = import.meta.env.BASE_URL

type Slide = { id: string; tag: string; render: () => ReactNode }

function Big({ v, l }: { v: string; l: string }) {
  return (
    <div className="tr-big">
      <CountUp className="tr-big-v" value={v} />
      <div className="tr-big-l">{l}</div>
    </div>
  )
}

function Small({ items }: { items: [string, string][] }) {
  return (
    <div className="tr-small">
      {items.map(([v, l], i) => (
        <motion.div
          key={l}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease, delay: 0.6 + i * 0.12 }}
        >
          <b>{v}</b>
          <span>{l}</span>
        </motion.div>
      ))}
    </div>
  )
}

// A looping muted clip behind a slide. With reduced motion it doesn't play: the poster shows instead.
function Clip({ src, poster, still, className = '' }: { src: string; poster?: string; still: string; className?: string }) {
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  if (reduced) return <img className={`tour-bg ${className}`} src={`${BASE}${still}`} alt="" />
  return (
    <video
      className={`tour-bg ${className}`}
      src={`${BASE}${src}`}
      poster={poster && `${BASE}${poster}`}
      autoPlay
      muted
      loop
      playsInline
      aria-hidden="true"
    />
  )
}

// The real Aug 12, 2025 fleet curves: a shared 11 pm timer spikes the grid, coordination flattens it
function GridLines() {
  const max = Math.max(...fleetNight[1].gw)
  const path = (gw: number[]) =>
    gw.map((g, i) => `${i ? 'L' : 'M'}${((i / (gw.length - 1)) * 300).toFixed(1)},${(110 - (g / max) * 100).toFixed(1)}`).join(' ')
  const a = fleetNight[1].gw
  const b = fleetNight[3].gw
  return (
    <svg className="tr-viz" viewBox="0 0 300 115" aria-hidden="true">
      <motion.path
        d={path(a)}
        className="tr-line tr-line-a"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2.2, ease }}
      />
      <motion.path
        d={path(b)}
        className="tr-line tr-line-b"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2.2, ease, delay: 0.3 }}
      />
      <text x="146" y="12" className="tr-viz-l">
        everyone on an 11 pm timer
      </text>
      <text x="4" y="104" className="tr-viz-l tr-viz-l-b">
        coordinated
      </text>
    </svg>
  )
}

// 24 transformer layers lighting up in order, as each one is checked against the reference
function Layers() {
  return (
    <div className="tr-layers" aria-hidden="true">
      {Array.from({ length: 24 }, (_, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0.15, scaleY: 0.4 }}
          animate={{ opacity: 1, scaleY: 1 }}
          transition={{ duration: 0.35, ease, delay: 0.2 + i * 0.07 }}
        />
      ))}
    </div>
  )
}

const SLIDES: Slide[] = [
  {
    id: 'hi',
    tag: 'Hi',
    render: () => (
      <>
        <p className="tr-kicker">CS @ UT Dallas · class of 2028</p>
        <h2 className="tr-h">
          I'm Aniketh. I build ML systems and <em>measure whether they work.</em>
        </h2>
        <p className="tr-p">Looking for software and machine-learning internships for Summer 2027. Here's the 30-second version.</p>
      </>
    ),
  },
  {
    id: 'splatcore',
    tag: 'splatcore',
    render: () => (
      <>
        {/* The live viewer's own training replay (keen2640.github.io/splatcore), recorded frame by frame and sped up */}
        <Clip src="projects/splatcore/splatcore-training.mp4" still="projects/splatcore/splatcore-poster.webp" className="tour-bg-scene" />
        <p className="tr-kicker">splatcore · C++20, from scratch</p>
        <h2 className="tr-h">48 images in, a 3D scene out.</h2>
        <Big v="98.2%" l="of pixels within 5% of the true depth, on unseen views of a synthetic scene" />
        <Small
          items={[
            ['30.3 dB', 'image quality on those views, up from 11.6 at the start'],
            ['14 ms', 'per training step on 8 CPU threads'],
          ]}
        />
      </>
    ),
  },
  {
    id: 'nextrun',
    tag: 'NextRun',
    render: () => (
      <>
        <Clip
          src="projects/nextrun/nextrun-game.mp4"
          poster="projects/nextrun/nextrun-game-poster.jpg"
          still="projects/nextrun/nextrun-game-poster.jpg"
        />
        <p className="tr-kicker">NextRun · team project, UT Dallas</p>
        <h2 className="tr-h">A phone camera that keeps the box score.</h2>
        <Big v="95%" l="of shots caught by our team's pipeline on 543 labelled NBA clips, with zero false shots" />
        <Small
          items={[
            ['My part', 'live detection on the phone, and connecting the models to the app'],
            ['0.3 ft', "median error of the team's court mapping"],
          ]}
        />
      </>
    ),
  },
  {
    id: 'llm',
    tag: 'llm-engine',
    render: () => (
      <>
        <p className="tr-kicker">llm-engine · C++17, no ML frameworks</p>
        <h2 className="tr-h">An LLM inference engine, written from scratch.</h2>
        <Layers />
        <Big v="3.4x" l="faster decoding from my AVX2 matmul (1.4 → 4.8 tokens/s)" />
        <Small
          items={[
            ['24/24', 'layers match an independent reference on real Qwen2.5 weights'],
            ['2,671', 'texts tokenized exactly like Hugging Face'],
          ]}
        />
      </>
    ),
  },
  {
    id: 'ember',
    tag: 'ember-gs',
    render: () => (
      <>
        <p className="tr-kicker">ember-gs · real Tesla, real Texas grid prices</p>
        <h2 className="tr-h">When should a million EVs charge?</h2>
        <GridLines />
        <Big v="8.5%" l="cheaper than off-peak charging for one real car" />
        <Small
          items={[
            ['9.2 → 5.2 GW', 'peak load from a million EVs: shared timer vs coordinated'],
            ['364', 'nights of 2025 backtested'],
          ]}
        />
      </>
    ),
  },
  {
    id: 'jobfit',
    tag: 'JobFit',
    render: () => (
      <>
        <p className="tr-kicker">JobFit · classifier + PostgreSQL</p>
        <h2 className="tr-h">40,914 job postings, sorted into 16 kinds.</h2>
        <Big v="24.4→7.2 ms" l="for the key query, after one well-chosen index" />
        <Small
          items={[
            ['87%', 'accuracy with XGBoost (baseline: 86%)'],
            ['123,842', 'postings in the database'],
          ]}
        />
      </>
    ),
  },
  {
    id: 'end',
    tag: 'Talk',
    render: () => (
      <>
        <p className="tr-kicker">That's the 30-second version</p>
        <h2 className="tr-h">
          Want the long one? <em>Let's talk.</em>
        </h2>
        <div className="tr-ctas">
          <a className="btn btn-primary" href={profile.linkedin} target="_blank" rel="noreferrer">
            Message me on LinkedIn
          </a>
          <a className="btn" href={profile.github} target="_blank" rel="noreferrer">
            See my GitHub
          </a>
          <a className="btn" href={profile.resume} download>
            Download my resume
          </a>
        </div>
      </>
    ),
  },
]

export function Tour({ open, onClose }: { open: boolean; onClose: () => void }) {
  return <AnimatePresence>{open && <TourBody onClose={onClose} />}</AnimatePresence>
}

// Mounted only while open, so every opening starts at slide 1, unpaused
function TourBody({ onClose }: { onClose: () => void }) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const bar = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const last = SLIDES.length - 1
  const hold = paused || reduced || i === last

  const go = useCallback((d: number) => setI((x) => Math.min(last, Math.max(0, x + d))), [last])

  // Lock page scroll; return focus to whatever opened the tour
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'
    closeBtn.current?.focus()
    return () => {
      document.body.style.overflow = ''
      back?.focus()
    }
  }, [])

  // Drive the active progress bar straight from rAF (no re-render per frame); advance when it fills
  useEffect(() => {
    const el = bar.current
    if (!el) return
    if (hold) return
    let t0 = performance.now() - parseFloat(el.dataset.p || '0') * SLIDE_MS
    let raf = 0
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / SLIDE_MS)
      el.dataset.p = String(p)
      el.style.transform = `scaleX(${p})`
      if (p >= 1) {
        el.dataset.p = '0'
        t0 = t
        go(1)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [hold, i, go])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        // keep focus inside the dialog
        const f = [...document.querySelectorAll<HTMLElement>('.tour a, .tour button:not(:disabled)')]
        if (!f.length) return
        const at = f.indexOf(document.activeElement as HTMLElement)
        const next = e.shiftKey ? (at <= 0 ? f.length - 1 : at - 1) : at === f.length - 1 ? 0 : at + 1
        e.preventDefault()
        f[next].focus()
      } else if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === ' ' && (e.target as HTMLElement).tagName !== 'BUTTON' && (e.target as HTMLElement).tagName !== 'A') {
        e.preventDefault()
        setPaused((p) => !p)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, onClose])

  const slide = SLIDES[i]
  return (
    <motion.div
      className="tour"
      role="dialog"
      aria-modal="true"
      aria-label="The 30-second version"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        className="tour-frame"
        initial={{ scale: 0.94, y: 24 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, y: 12 }}
        transition={{ duration: 0.5, ease }}
      >
        <div className="tour-bars" aria-hidden="true">
          {SLIDES.map((s, k) => (
            <span key={s.id} className="tour-bar">
              <span
                key={k < i ? 'done' : k === i ? 'now' : 'todo'}
                ref={k === i ? bar : undefined}
                data-p="0"
                className="tour-fill"
                style={{
                  transform: `scaleX(${k < i || (k === i && reduced) ? 1 : 0})`,
                }}
              />
            </span>
          ))}
        </div>
        <div className="tour-top">
          <span className="tour-step">
            {String(i + 1).padStart(2, '0')} / {String(SLIDES.length).padStart(2, '0')} · {slide.tag}
          </span>
          <span className="tour-btns">
            <button
              className="tour-icon"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Play' : 'Pause'}
              disabled={reduced || i === last}
            >
              {paused ? '▶' : '❚❚'}
            </button>
            <button ref={closeBtn} className="tour-icon" onClick={onClose} aria-label="Close the tour">
              ✕
            </button>
          </span>
        </div>
        {/* tap zones: left = back, right = next; holding anywhere pauses */}
        <div
          className="tour-stage"
          onPointerDown={() => setPaused(true)}
          onPointerUp={(e) => {
            setPaused(false)
            if ((e.target as HTMLElement).closest('a,button')) return
            const r = e.currentTarget.getBoundingClientRect()
            go(e.clientX - r.left < r.width / 3 ? -1 : 1)
          }}
          onPointerCancel={() => setPaused(false)}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              className={`tour-slide tour-${slide.id}`}
              aria-live="polite"
              initial={{ opacity: 0, x: 40, filter: 'blur(8px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: -40, filter: 'blur(8px)' }}
              transition={{ duration: 0.45, ease }}
            >
              {slide.render()}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="tour-nav">
          <button className="tour-icon" onClick={() => go(-1)} disabled={i === 0} aria-label="Previous">
            ←
          </button>
          <span className="tour-hint">Tap or use ← → · hold to pause</span>
          <button className="tour-icon" onClick={() => go(1)} disabled={i === last} aria-label="Next">
            →
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
