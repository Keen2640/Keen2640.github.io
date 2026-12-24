import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { CourtSim, loadBest, type AimMode, type SimStats } from './sim'
import { HAND_CONNECTIONS, HandTracker, type HandFrame } from './handTracker'
import { PalmHold } from './gestures'

// First-time hand tutorial: three steps that tick off as you do them. Once finished or dismissed it
// doesn't come back (remembered in localStorage).
const TUTORIAL_KEY = 'court-hand-tutorial-done'
const TUTORIAL_STEPS = ['Hold one hand up to the camera', 'Pinch thumb and index finger to grab the ball', 'Flick up at the rim and let go']
function tutorialDone() {
  try {
    return localStorage.getItem(TUTORIAL_KEY) === '1'
  } catch {
    return false
  }
}

type HandState = 'off' | 'starting' | 'on' | 'error'

const COLORS = {
  line: 'rgba(170, 190, 240, 0.40)',
  accent: '#f97316', // the ball and rim stay basketball orange
  teamA: '#5b8cff',
  teamB: '#22d3ee',
  text: '#e8edf7',
}

export function CourtStage() {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const camCanvas = useRef<HTMLCanvasElement>(null)
  const simRef = useRef<CourtSim | null>(null)
  const tracker = useRef<HandTracker | null>(null)
  // the best streak is remembered in localStorage (nothing else is stored)
  const [stats, setStats] = useState<SimStats>(() => ({ shots: 0, points: 0, youMade: 0, youShots: 0, streak: 0, best: loadBest() }))
  const [aim, setAim] = useState<AimMode>(null)
  const [tiltNote, setTiltNote] = useState('')
  const tiltOff = useRef<(() => void) | null>(null)
  // tilt needs a phone or tablet with a motion sensor; desktops get the arrow keys instead
  const [canTilt] = useState(
    () => typeof window !== 'undefined' && 'DeviceOrientationEvent' in window && window.matchMedia('(pointer: coarse)').matches,
  )
  const [hand, setHand] = useState<HandState>('off')
  const [handSeen, setHandSeen] = useState(false)
  const [error, setError] = useState('')
  const [grabbing, setGrabbing] = useState(false)
  // tutorial: null = hidden; 0..2 = the step you're on; 3 = finished (shows the reset tip briefly)
  const [tut, setTut] = useState<number | null>(null)
  const tutRef = useRef<number | null>(null)
  const advanceTut = (step: number) => {
    if (tutRef.current === null || step <= tutRef.current) return
    tutRef.current = step
    setTut(step)
    if (step === 3) {
      try {
        localStorage.setItem(TUTORIAL_KEY, '1')
      } catch {
        /* private mode */
      }
      window.setTimeout(() => {
        if (tutRef.current === 3) closeTut()
      }, 3500)
    }
  }
  const closeTut = () => {
    tutRef.current = null
    setTut(null)
  }
  const dismissTut = () => {
    try {
      localStorage.setItem(TUTORIAL_KEY, '1')
    } catch {
      /* private mode */
    }
    closeTut()
  }

  // simulation + render loop
  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d')!
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const sim = new CourtSim(calm)
    simRef.current = sim
    sim.onStats = setStats

    const fit = () => {
      const r = el.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      el.width = Math.round(r.width * dpr)
      el.height = Math.round(r.height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      sim.resize(r.width, r.height)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)

    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 })
    io.observe(el)

    let raf = 0
    let last = performance.now()
    // a short head start so the first frame already has players in motion with trails
    for (let i = 0; i < 90; i++) sim.update(1 / 60)
    sim.draw(ctx, COLORS) // paint right away so the frame is never empty while the first animation frame is pending
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min((now - last) / 1000, 1 / 20)
      last = now
      if (!visible || document.hidden) return
      sim.update(dt)
      sim.draw(ctx, COLORS)
      setGrabbing((g) => (g === sim.isGrabbed() ? g : sim.isGrabbed()))
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [])

  // mouse + touch
  useEffect(() => {
    const el = canvas.current!
    const local = (e: { clientX: number; clientY: number }) => {
      const r = el.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const onDown = (e: PointerEvent) => {
      if (tracker.current) return // the hand is in charge
      const sim = simRef.current!
      if (sim.aimMode) {
        sim.aimShoot() // aim mode: a tap anywhere shoots
        return
      }
      const p = local(e)
      const source = e.pointerType === 'mouse' || e.pointerType === 'pen' ? 'mouse' : 'touch'
      sim.pointer = { ...p, down: true, source }
      if (sim.isGrabbed() || source === 'mouse' || sim.nearBall(p.x, p.y)) el.setPointerCapture(e.pointerId)
    }
    const onMove = (e: PointerEvent) => {
      const sim = simRef.current!
      if (tracker.current || !sim.pointer) return
      sim.pointer = { ...sim.pointer, ...local(e) }
    }
    const onUp = (e: PointerEvent) => {
      const sim = simRef.current!
      if (tracker.current || !sim.pointer) return
      sim.pointer = { ...sim.pointer, ...local(e), down: false }
    }
    const onCancel = () => !tracker.current && simRef.current?.cancel()
    // Block page scrolling only for touches that start on the ball.
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0]
      if (t && !tracker.current && simRef.current?.nearBall(local(t).x, local(t).y)) e.preventDefault()
    }
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onCancel)
    el.addEventListener('touchstart', onTouchStart, { passive: false })
    return () => {
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onCancel)
      el.removeEventListener('touchstart', onTouchStart)
    }
  }, [])

  useEffect(
    () => () => {
      tracker.current?.stop()
      tiltOff.current?.()
    },
    [],
  )

  const setAimMode = (mode: AimMode) => {
    simRef.current?.setAimMode(mode)
    setAim(mode)
  }

  const stopTilt = () => {
    tiltOff.current?.()
    tiltOff.current = null
    setAimMode(null)
  }

  const toggleTilt = async () => {
    if (aim === 'tilt') return stopTilt()
    setTiltNote('')
    // iOS asks for motion permission, and only from a tap
    const DOE = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }
    if (typeof DOE.requestPermission === 'function') {
      try {
        if ((await DOE.requestPermission()) !== 'granted') {
          setTiltNote('Motion access was declined. You can still flick the ball.')
          return
        }
      } catch {
        setTiltNote('Motion access is not available here. You can still flick the ball.')
        return
      }
    }
    let seen = false
    const onTilt = (e: DeviceOrientationEvent) => {
      const sim = simRef.current
      if (!sim || e.gamma === null) return
      seen = true
      // left-right tilt; in landscape the phone's beta axis is the left-right one
      const angle = screen.orientation?.angle ?? 0
      const lr = angle === 90 ? e.beta! : angle === 270 || angle === -90 ? -e.beta! : e.gamma
      sim.aim = Math.max(-1, Math.min(1, lr / 25))
    }
    window.addEventListener('deviceorientation', onTilt)
    const check = window.setTimeout(() => {
      if (!seen) {
        stopTilt()
        setTiltNote('No motion sensor found. You can still flick the ball.')
      }
    }, 1500)
    tiltOff.current = () => {
      window.removeEventListener('deviceorientation', onTilt)
      window.clearTimeout(check)
    }
    setAimMode('tilt')
  }

  // keyboard play: arrow keys aim, Space or Enter shoots, Escape stops
  const onKey = (e: KeyboardEvent) => {
    const sim = simRef.current
    if (!sim || tracker.current) return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      if (!sim.aimMode) setAimMode('keys')
      if (sim.aimMode === 'keys') sim.aim = Math.max(-1, Math.min(1, sim.aim + (e.key === 'ArrowLeft' ? -0.06 : 0.06)))
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      if (!sim.aimMode) setAimMode('keys')
      else sim.aimShoot()
    } else if (e.key === 'Escape' && sim.aimMode === 'keys') {
      setAimMode(null)
    }
  }

  const drawCam = (f: HandFrame, video: HTMLVideoElement) => {
    const c = camCanvas.current
    if (!c) return
    const ctx = c.getContext('2d')!
    const w = c.width
    const h = c.height
    ctx.save()
    ctx.translate(w, 0)
    ctx.scale(-1, 1) // mirror, like a selfie camera
    ctx.drawImage(video, 0, 0, w, h)
    ctx.fillStyle = 'rgba(10,11,13,0.35)'
    ctx.fillRect(0, 0, w, h)
    if (f.landmarks) {
      const lm = f.landmarks
      ctx.strokeStyle = f.pinch ? COLORS.accent : COLORS.teamA
      ctx.lineWidth = 2
      for (const [a, b] of HAND_CONNECTIONS) {
        ctx.beginPath()
        ctx.moveTo(lm[a].x * w, lm[a].y * h)
        ctx.lineTo(lm[b].x * w, lm[b].y * h)
        ctx.stroke()
      }
      ctx.fillStyle = '#fff'
      for (const p of lm) {
        ctx.beginPath()
        ctx.arc(p.x * w, p.y * h, 2, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    ctx.restore()
  }

  const toggleHand = async () => {
    if (tracker.current) {
      tracker.current.stop()
      tracker.current = null
      simRef.current?.cancel()
      setHand('off')
      setHandSeen(false)
      closeTut()
      return
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setHand('error')
      setError('This browser has no camera access.')
      return
    }
    setHand('starting')
    setError('')
    if (!tutorialDone()) {
      tutRef.current = 0
      setTut(0)
    }
    const palm = new PalmHold(700)
    const shotsAtStart = simRef.current?.stats.youShots ?? 0
    const t = new HandTracker((f) => {
      const sim = simRef.current
      if (!sim || tracker.current !== t) return
      drawCam(f, t.video)
      setHandSeen((s) => (s === f.present ? s : f.present))
      if (!f.present) {
        palm.update(false, performance.now())
        if (sim.pointer) sim.pointer = { ...sim.pointer, down: false, palm: 0 }
        return
      }
      // an open palm held for 0.7 s puts the ball back in play (not while holding it)
      const hold = palm.update(f.openPalm && !sim.isGrabbed(), performance.now())
      if (hold.fire) sim.resetBall()
      sim.pointer = { x: f.x * sim.W, y: f.y * sim.H, down: f.pinch, source: 'hand', pinch: f.pinchAmount, palm: hold.progress }
      advanceTut(1)
      if (sim.isGrabbed()) advanceTut(2)
      if (sim.stats.youShots > shotsAtStart) advanceTut(3)
    })
    tracker.current = t
    try {
      await t.start()
      if (tracker.current === t) setHand('on')
    } catch (e) {
      t.stop()
      tracker.current = null
      closeTut()
      setHand('error')
      const name = (e as Error)?.name
      setError(
        name === 'NotAllowedError'
          ? 'Camera permission was blocked. You can still play with your mouse or finger.'
          : name === 'NotFoundError'
            ? 'No camera found. You can still play with your mouse or finger.'
            : 'Hand tracking could not start here. You can still play with your mouse or finger.',
      )
    }
  }

  const youLine = stats.youShots ? `${stats.youMade}/${stats.youShots}` : '—'

  return (
    <div className="stage" ref={wrap}>
      <div className="stage-frame">
        <canvas
          ref={canvas}
          className={`stage-canvas ${grabbing ? 'is-grabbing' : ''} ${aim ? 'is-aiming' : ''}`}
          aria-label="Interactive basketball court drawn like a computer-vision overlay. Grab the ball and flick it at the rim, or use the left and right arrow keys to aim and Space to shoot."
          role="img"
          tabIndex={0}
          onKeyDown={onKey}
          onBlur={() => aim === 'keys' && setAimMode(null)}
        />
        <div className="hud hud-tl">
          <span className="live-dot" aria-hidden /> live
          <span className="hud-sep">/</span>
          <span className="hud-dim">players · ball · rim · court</span>
        </div>
        <div className="hud hud-tr" aria-live="polite">
          <span>
            <span className="hud-dim">pts</span> {stats.points}
          </span>
          <span>
            <span className="hud-dim">you</span> {youLine}
          </span>
        </div>
        {(stats.youShots > 0 || stats.best > 0) && (
          <div className={`hud hud-streak ${stats.streak >= 3 ? 'hud-hot' : ''}`}>
            <span className="hud-dim">streak</span> {stats.streak}
            {stats.best > 0 && <span className="hud-dim">· best {stats.best}</span>}
          </div>
        )}
        {tut !== null && (
          <div className="tut" role="region" aria-label="How to play with your hand" aria-live="polite">
            {tut < 3 ? (
              <ol>
                {TUTORIAL_STEPS.map((label, i) => (
                  <li key={label} className={i < tut ? 'is-done' : i === tut ? 'is-now' : ''}>
                    <span className="tut-n" aria-hidden>
                      {i < tut ? '✓' : i + 1}
                    </span>
                    {label}
                    {i < tut && <span className="sr-only"> (done)</span>}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="tut-done">Nice shot. Hold your hand open to reset the ball.</p>
            )}
            {tut < 3 && (
              <button className="tut-skip" onClick={dismissTut}>
                Skip
              </button>
            )}
          </div>
        )}
        <span className="corner c1" />
        <span className="corner c2" />
        <span className="corner c3" />
        <span className="corner c4" />
        {hand !== 'off' && hand !== 'error' && (
          <div className="cam">
            <canvas ref={camCanvas} width={192} height={144} />
            <div className="cam-label">
              {hand === 'starting' ? 'loading hand model…' : handSeen ? 'pinch: grab · palm: reset' : 'show your hand'}
            </div>
          </div>
        )}
      </div>
      <div className="stage-bar">
        <p className="stage-hint">
          {hand === 'on'
            ? 'Pinch to grab the ball, flick up toward the rim, and let go.'
            : aim === 'tilt'
              ? 'Tilt your phone to line the circle up with the rim, then tap.'
              : aim === 'keys'
                ? '← → to aim, Space to shoot, Esc to stop.'
                : 'Grab the ball and flick it at the rim.'}
        </p>
        {canTilt && hand !== 'on' && (
          <button className={`hand-btn ${aim === 'tilt' ? 'is-on' : ''}`} onClick={toggleTilt} aria-pressed={aim === 'tilt'}>
            <TiltIcon />
            {aim === 'tilt' ? 'Stop tilt' : 'Tilt to aim'}
          </button>
        )}
        <button
          className={`hand-btn ${hand === 'on' ? 'is-on' : ''}`}
          onClick={() => {
            if (aim) stopTilt()
            toggleHand()
          }}
          disabled={hand === 'starting'}
        >
          <HandIcon />
          {hand === 'on' ? 'Stop camera' : hand === 'starting' ? 'Starting…' : 'Play with your hand'}
        </button>
      </div>
      {tiltNote && (
        <p className="stage-error" role="alert">
          {tiltNote}
        </p>
      )}
      {hand === 'error' && (
        <p className="stage-error" role="alert">
          {error}
        </p>
      )}
      {hand !== 'on' && hand !== 'error' && (
        <p className="stage-note">Hand tracking runs in your browser; no video leaves your device.</p>
      )}
    </div>
  )
}

function TiltIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="7" y="3" width="10" height="18" rx="2" transform="rotate(-15 12 12)" />
      <path d="M3 8a10 10 0 0 0 0 8M21 8a10 10 0 0 1 0 8" />
    </svg>
  )
}

function HandIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M18 11V6a2 2 0 0 0-4 0v5" />
      <path d="M14 10V4a2 2 0 0 0-4 0v6" />
      <path d="M10 10.5V6a2 2 0 0 0-4 0v8" />
      <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
    </svg>
  )
}
