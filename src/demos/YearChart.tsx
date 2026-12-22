import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { COLORS } from './strategyColors'
import { DAYS, fleetYear } from './fleetYear'

// Every night of 2025 from ember-gs: one value per night for each charging strategy. Pick a measure,
// hover or drag (or use the arrow keys) to read any night; the legend shows that night's values, or
// the yearly average when nothing is selected.

const STRATS = [
  { key: 'immediate', name: 'Charge on plug-in' },
  { key: 'timer', name: 'Shared 11 pm timer' },
  { key: 'greedy', name: 'Each car optimizes alone' },
  { key: 'coordinated', name: 'Coordinated' },
] as const
type StratKey = (typeof STRATS)[number]['key']

const METRICS = [
  { key: 'evPeak', label: 'EV peak', unit: 'GW', title: 'Peak EV load each night', fmt: (v: number) => v.toFixed(1) },
  { key: 'evRamp', label: '15-min jump', unit: 'GW', title: 'Biggest 15-minute jump', fmt: (v: number) => v.toFixed(1) },
  { key: 'sysPeak', label: 'Added to grid peak', unit: 'GW', title: "Added to the grid's peak", fmt: (v: number) => v.toFixed(2) },
  { key: 'cents', label: 'Cost', unit: '¢/kWh', title: 'Charging cost at real prices', fmt: (v: number) => v.toFixed(2) },
] as const
type MetricKey = (typeof METRICS)[number]['key']

const PAD = { l: 30, r: 8, t: 12, b: 26 }
const N = DAYS.length
const AUG12 = DAYS.indexOf('2025-08-12')
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const monthStarts = MONTHS.map((_, m) => DAYS.findIndex((d) => Number(d.slice(5, 7)) === m + 1))

function niceMax(v: number) {
  const step = v > 6 ? 2 : v > 3 ? 1 : 0.5
  return { max: Math.ceil(v / step) * step, step }
}

function dateLabel(i: number) {
  const [, m, d] = DAYS[i].split('-').map(Number)
  return `${MONTHS[m - 1]} ${d}`
}

export function YearChart() {
  const [metric, setMetric] = useState<MetricKey>('evPeak')
  const [selected, setSelected] = useState<StratKey>('coordinated')
  const [hover, setHover] = useState<number | null>(null)
  const [shown, setShown] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const svgRef = useRef<SVGSVGElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  // drawn at the real pixel width, so text stays 11 px and the chart gets taller on phones
  const [W, setW] = useState(640)
  const H = W < 480 ? 230 : 270
  useEffect(() => {
    const el = svgRef.current!
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const x = (i: number) => PAD.l + (i / (N - 1)) * (W - PAD.l - PAD.r)

  useEffect(() => {
    if (shown) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    io.observe(wrapRef.current!)
    return () => io.disconnect()
  }, [shown])

  const m = METRICS.find((q) => q.key === metric)!
  const data = fleetYear[metric]
  const { max, step } = useMemo(() => niceMax(Math.max(...STRATS.flatMap((s) => data[s.key]))), [data])
  const y = (v: number) => H - PAD.b - (v / max) * (H - PAD.t - PAD.b)
  const paths = STRATS.map((s) => ({
    ...s,
    d: data[s.key].map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(''),
    avg: data[s.key].reduce((a, b) => a + b, 0) / N,
  }))
  const ticks: number[] = []
  for (let t = 0; t <= max + 1e-9; t += step) ticks.push(Math.round(t * 100) / 100)

  const pick = (clientX: number) => {
    const r = svgRef.current!.getBoundingClientRect()
    const sx = ((clientX - r.left) / r.width) * W
    setHover(Math.max(0, Math.min(N - 1, Math.round(((sx - PAD.l) / (W - PAD.l - PAD.r)) * (N - 1)))))
  }
  const onKey = (e: KeyboardEvent) => {
    const cur = hover ?? AUG12
    const next =
      e.key === 'ArrowRight' ? cur + 1 : e.key === 'ArrowLeft' ? cur - 1 : e.key === 'PageUp' ? cur + 7 : e.key === 'PageDown' ? cur - 7 : e.key === 'Home' ? 0 : e.key === 'End' ? N - 1 : e.key === 'Escape' ? null : undefined
    if (next === undefined) return
    e.preventDefault()
    setHover(next === null ? null : Math.max(0, Math.min(N - 1, next)))
  }

  return (
    <div className="yc" ref={wrapRef}>
      <div className="yc-head">
        <div>
          <div className="gd-k">2025, night by night</div>
          <div className="yc-title">{m.title}</div>
        </div>
        <div className="yc-when" aria-live="polite">
          {hover === null ? 'Year average' : dateLabel(hover)}
        </div>
      </div>
      <div className="ev-switch yc-metrics" role="radiogroup" aria-label="Measure">
        {METRICS.map((q) => (
          <button key={q.key} role="radio" aria-checked={metric === q.key} className={metric === q.key ? 'is-on' : ''} onClick={() => setMetric(q.key)}>
            {q.label}
          </button>
        ))}
      </div>

      <svg
        ref={svgRef}
        className={`yc-svg ${shown ? 'is-shown' : ''}`}
        viewBox={`0 0 ${W} ${H}`}
        height={H}
        role="img"
        tabIndex={0}
        aria-label={`${m.title}, ${m.unit}, every night of 2025. Averages: ${paths.map((p) => `${p.name} ${m.fmt(p.avg)}`).join(', ')}. Use the left and right arrow keys to read single nights.`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          pick(e.clientX)
        }}
        onPointerMove={(e) => {
          if (e.buttons || e.pointerType === 'mouse') pick(e.clientX)
        }}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(null)}
        onKeyDown={onKey}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} className="gd-grid" />
            <text x={PAD.l - 8} y={y(t) + 4} className="gd-axis" textAnchor="end">
              {t}
            </text>
          </g>
        ))}
        {monthStarts.map((i, k) =>
          W < 480 && k % 2 ? null : (
            <text key={k} x={x(i) + 2} y={H - 6} className="gd-axis">
              {MONTHS[k]}
            </text>
          ),
        )}
        <line x1={x(AUG12)} x2={x(AUG12)} y1={PAD.t} y2={H - PAD.b} className="yc-mark" />
        <g className="yc-lines">
          {paths
            .filter((p) => p.key !== selected)
            .map((p) => (
              <path key={p.key} d={p.d} fill="none" stroke={COLORS[p.name]} strokeWidth={1.2} strokeOpacity={0.32} strokeLinejoin="round" />
            ))}
          {paths
            .filter((p) => p.key === selected)
            .map((p) => (
              <path key={p.key} d={p.d} fill="none" stroke={COLORS[p.name]} strokeWidth={2} strokeLinejoin="round" />
            ))}
        </g>
        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={H - PAD.b} className="gd-head-line" />
            {paths.map((p) => (
              <circle key={p.key} cx={x(hover)} cy={y(data[p.key][hover])} r={p.key === selected ? 5 : 3.5} fill={COLORS[p.name]} className="gd-dot" />
            ))}
          </g>
        )}
      </svg>

      <div className="gd-legend" role="radiogroup" aria-label="Highlight a strategy">
        {paths.map((p) => (
          <button
            key={p.key}
            role="radio"
            aria-checked={p.key === selected}
            className={`gd-opt ${p.key === selected ? 'is-on' : ''}`}
            style={{ '--c': COLORS[p.name] } as CSSProperties}
            onClick={() => setSelected(p.key)}
          >
            <span className="gd-swatch" />
            <span className="gd-name">{p.name}</span>
            <span className="gd-peak">
              {m.fmt(hover === null ? p.avg : data[p.key][hover])} {m.unit}
              {hover === null ? ' avg' : ''}
            </span>
          </button>
        ))}
      </div>
      <p className="gd-src">
        364 nights from ember-gs results; the dashed line is Aug 12, the night above. Hover, drag or use the arrow keys
        to read any night.
      </p>
    </div>
  )
}
