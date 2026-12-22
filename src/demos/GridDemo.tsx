import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { fleetNight, START_HOUR, STEP_MIN } from './fleetNight'

// One real night (Aug 12, 2025) from ember-gs: a million simulated EVs on real ERCOT demand and prices,
// charged four different ways. The night plays out as you watch; drag across the chart to scrub.

const COLORS: Record<string, string> = {
  'Charge on plug-in': '#7cc4ff',
  'Shared 11 pm timer': '#ff7a3d',
  'Each car optimizes alone': '#f2c14e',
  Coordinated: '#c6f36b',
}
const BLURB: Record<string, string> = {
  'Charge on plug-in': 'Every car starts charging when it gets home, right into the evening peak.',
  'Shared 11 pm timer': 'Everyone uses the same off-peak timer, so a million cars switch on in the same minute.',
  'Each car optimizes alone': 'Each car chases the cheapest hours on its own. They all pick the same hours.',
  Coordinated: 'The decentralized algorithm spreads cars across cheap hours, so no new spike forms.',
}

const W = 720
const H = 300
const PAD = { l: 34, r: 12, t: 14, b: 26 }
const N = fleetNight[0].gw.length
const MAX_GW = 10
const x = (i: number) => PAD.l + (i / (N - 1)) * (W - PAD.l - PAD.r)
const y = (gw: number) => H - PAD.b - (gw / MAX_GW) * (H - PAD.t - PAD.b)

function clock(i: number) {
  const mins = START_HOUR * 60 + i * STEP_MIN
  const h24 = Math.floor(mins / 60) % 24
  const m = mins % 60
  const h = h24 % 12 || 12
  return `${h}:${String(m).padStart(2, '0')} ${h24 < 12 ? 'am' : 'pm'}`
}

function pathFor(gw: number[]) {
  return gw.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('')
}

export function GridDemo() {
  const [selected, setSelected] = useState('Shared 11 pm timer')
  const [t, setT] = useState(N - 1) // playhead position in samples (fractional while playing, for smooth motion)
  const [live, setLive] = useState(false)
  const [playing, setPlaying] = useState(false)
  const svgRef = useRef<SVGSVGElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const raf = useRef(0)
  const started = useRef(false)

  const paths = useMemo(() => fleetNight.map((s) => ({ ...s, d: pathFor(s.gw), peak: Math.max(...s.gw) })), [])

  const play = () => {
    cancelAnimationFrame(raf.current)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setT(N - 1)
      return
    }
    setPlaying(true)
    const t0 = performance.now()
    const dur = 5200
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur)
      const e = 1 - Math.pow(1 - k, 1.6) // ease out a little toward morning
      setT(e * (N - 1))
      if (k < 1) raf.current = requestAnimationFrame(step)
      else setPlaying(false)
    }
    raf.current = requestAnimationFrame(step)
  }

  // play the night once, the first time the chart scrolls into view
  useEffect(() => {
    const el = wrapRef.current!
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true
          setLive(true)
          setT(0)
          play()
        }
      },
      { threshold: 0.45 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf.current)
    }
  }, [])

  const scrub = (clientX: number) => {
    const r = svgRef.current!.getBoundingClientRect()
    const sx = ((clientX - r.left) / r.width) * W
    const i = ((sx - PAD.l) / (W - PAD.l - PAD.r)) * (N - 1)
    cancelAnimationFrame(raf.current)
    setPlaying(false)
    setT(Math.max(0, Math.min(N - 1, i)))
  }

  const sel = paths.find((p) => p.name === selected)!
  const i0 = Math.min(N - 2, Math.floor(t))
  const frac = t - i0
  const now = sel.gw[i0] + (sel.gw[i0 + 1] - sel.gw[i0]) * frac
  const peakSoFar = Math.max(now, ...sel.gw.slice(0, i0 + 1))
  const peakIdx = sel.gw.indexOf(sel.peak)
  const xt = PAD.l + (t / (N - 1)) * (W - PAD.l - PAD.r)
  const clipW = xt - PAD.l

  return (
    <div className={`grid-demo ${live ? 'is-live' : ''}`} ref={wrapRef}>
      <div className="gd-head">
        <div>
          <div className="gd-k">EV load on the Texas grid</div>
          <div className="gd-time" aria-live="off">
            {clock(Math.round(t))}
            <span className="gd-date"> Aug 12, 2025</span>
          </div>
        </div>
        <div className="gd-read">
          <div>
            <span className="gd-v" style={{ color: COLORS[selected] }}>
              {now.toFixed(1)}
            </span>
            <span className="gd-u">GW now</span>
          </div>
          <div>
            <span className="gd-v">{peakSoFar.toFixed(1)}</span>
            <span className="gd-u">GW peak</span>
          </div>
        </div>
      </div>

      <svg
        ref={svgRef}
        className="gd-svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`EV fleet load for one million cars on Aug 12, 2025. Peaks: ${paths.map((p) => `${p.name} ${p.peak.toFixed(1)} GW`).join(', ')}.`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          scrub(e.clientX)
        }}
        onPointerMove={(e) => {
          if (e.buttons || e.pointerType === 'mouse') scrub(e.clientX)
        }}
      >
        <defs>
          <clipPath id="gd-clip">
            <rect x={PAD.l} y={0} width={Math.max(0, clipW) + 1} height={H} />
          </clipPath>
          <linearGradient id="gd-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" className="gd-stop" style={{ stopColor: COLORS[selected], stopOpacity: 0.34 }} />
            <stop offset="1" className="gd-stop" style={{ stopColor: COLORS[selected], stopOpacity: 0 }} />
          </linearGradient>
        </defs>
        {[0, 2, 4, 6, 8, 10].map((g) => (
          <g key={g}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(g)} y2={y(g)} className="gd-grid" />
            <text x={PAD.l - 8} y={y(g) + 4} className="gd-axis" textAnchor="end">
              {g}
            </text>
          </g>
        ))}
        {[0, 16, 32, 48, 64, 76].map((i) => (
          <text key={i} x={x(i)} y={H - 6} className="gd-axis" textAnchor="middle">
            {clock(i).replace(':00', '')}
          </text>
        ))}
        <g clipPath="url(#gd-clip)">
          <path d={`${sel.d}L${x(N - 1)},${y(0)}L${x(0)},${y(0)}Z`} fill="url(#gd-fill)" />
          {paths.map((p) => (
            <path
              key={p.name}
              d={p.d}
              fill="none"
              stroke={COLORS[p.name]}
              strokeLinejoin="round"
              className={`gd-line ${p.name === selected ? 'is-sel' : ''}`}
              style={{ '--c': COLORS[p.name] } as CSSProperties}
            />
          ))}
        </g>
        <line x1={xt} x2={xt} y1={PAD.t} y2={H - PAD.b} className="gd-head-line" />
        {t >= peakIdx && (
          <g key={selected} className="gd-peakmark" style={{ '--c': COLORS[selected] } as CSSProperties}>
            <circle cx={x(peakIdx)} cy={y(sel.peak)} r={9} className="gd-peakring" />
            <text
              x={Math.min(x(peakIdx) + 12, W - PAD.r - 4)}
              y={y(sel.peak) - 10}
              textAnchor={x(peakIdx) > W - 170 ? 'end' : 'start'}
              className="gd-peaklabel"
            >
              peak {sel.peak.toFixed(1)} GW at {clock(peakIdx)}
            </text>
          </g>
        )}
        <circle cx={xt} cy={y(now)} r={11} fill={COLORS[selected]} className="gd-pulse" />
        <circle cx={xt} cy={y(now)} r={5} fill={COLORS[selected]} className="gd-dot" />
      </svg>

      <div className="gd-legend" role="radiogroup" aria-label="Charging strategy">
        {paths.map((p) => (
          <button
            key={p.name}
            role="radio"
            aria-checked={p.name === selected}
            className={`gd-opt ${p.name === selected ? 'is-on' : ''}`}
            style={{ '--c': COLORS[p.name] } as CSSProperties}
            onClick={() => {
              setSelected(p.name)
              if (!playing && t === N - 1) {
                setT(0)
                play()
              }
            }}
          >
            <span className="gd-swatch" />
            <span className="gd-name">{p.name}</span>
            <span className="gd-peak">{p.peak.toFixed(1)} GW peak</span>
            <span className="gd-bar" aria-hidden>
              <span style={{ transform: `scaleX(${live ? p.peak / MAX_GW : 0})` }} />
            </span>
          </button>
        ))}
      </div>
      <p className="gd-blurb">{BLURB[selected]}</p>
      <div className="gd-foot">
        <button className="gd-replay" onClick={() => {
            setT(0)
            play()
          }} disabled={playing}>
          {playing ? 'Playing the night…' : 'Replay the night'}
        </button>
        <span className="gd-src">Real ember-gs results; drag across the chart to scrub.</span>
      </div>
    </div>
  )
}
