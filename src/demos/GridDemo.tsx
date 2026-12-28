import { useMemo, useRef, useState, type CSSProperties } from 'react'
import { fleetNight, START_HOUR, STEP_MIN } from './fleetNight'
import { COLORS } from './strategyColors'

// One real night (Aug 12, 2025) from ember-gs: a million simulated EVs on real ERCOT demand and prices,
// charged four different ways. Pick a strategy, or move across the chart to read any time of the night.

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

function peakOf(name: string) {
  const { gw } = fleetNight.find((s) => s.name === name)!
  return gw.indexOf(Math.max(...gw))
}

export function GridDemo() {
  const [selected, setSelected] = useState('Shared 11 pm timer')
  const [t, setT] = useState(() => peakOf('Shared 11 pm timer')) // position in samples; starts at the peak
  const svgRef = useRef<SVGSVGElement>(null)

  const paths = useMemo(() => fleetNight.map((s) => ({ ...s, d: pathFor(s.gw), peak: Math.max(...s.gw) })), [])

  const scrub = (clientX: number) => {
    const r = svgRef.current!.getBoundingClientRect()
    const sx = ((clientX - r.left) / r.width) * W
    const i = ((sx - PAD.l) / (W - PAD.l - PAD.r)) * (N - 1)
    setT(Math.max(0, Math.min(N - 1, i)))
  }

  const sel = paths.find((p) => p.name === selected)!
  const i0 = Math.max(0, Math.min(N - 2, Math.floor(t)))
  const frac = t - i0
  const now = sel.gw[i0] + (sel.gw[i0 + 1] - sel.gw[i0]) * frac
  const peakIdx = sel.gw.indexOf(sel.peak)
  const xt = PAD.l + (t / (N - 1)) * (W - PAD.l - PAD.r)

  return (
    <div className="grid-demo">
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
            <span className="gd-v">{sel.peak.toFixed(1)}</span>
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
        <g>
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
              setT(peakOf(p.name))
            }}
          >
            <span className="gd-swatch" />
            <span className="gd-name">{p.name}</span>
            <span className="gd-peak">{p.peak.toFixed(1)} GW peak</span>
            <span className="gd-bar" aria-hidden>
              <span style={{ transform: `scaleX(${p.peak / MAX_GW})` }} />
            </span>
          </button>
        ))}
      </div>
      <p className="gd-blurb">{BLURB[selected]}</p>
      <div className="gd-foot">
        <span className="gd-src">Real ember-gs results; move across the chart to see any time.</span>
      </div>
    </div>
  )
}
