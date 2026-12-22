import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { CLIPS, events, precision, recall, type Counts, type EventEval } from './nextrunEval'

// NextRun's end-to-end evaluation, explorable: precision or recall for every event type, first
// version vs now (dumbbell rows), and for the selected event every one of the 543 clips as a square,
// grouped by outcome. All numbers come from nextrunEval.ts (the committed eval files).

type Metric = 'recall' | 'precision'
type Version = 'baseline' | 'current'

const f2 = (v: number) => v.toFixed(2)
const metricOf = (m: Metric, c: Counts) => (m === 'recall' ? recall(c) : precision(c))

// What each event's numbers say, written from the counts (no claims beyond them).
function note(e: EventEval): string {
  const b = e.baseline
  const c = e.current
  switch (e.key) {
    case 'shot':
      return `Every clip has at least one shot, so there are no false alarms to make and precision is 1.0 by construction. Recall is the real test: ${c.fn} of ${CLIPS} clips now miss a shot, down from ${b.fn}.`
    case 'made':
      return `Clips where a make was caught went from ${b.tp} to ${c.tp} of ${e.clipsWith}, and false alarms fell from ${b.fp} to ${c.fp}.`
    case 'shot3':
      return `Recall almost tripled (${f2(recall(b))} → ${f2(recall(c))}), but ${c.fn} of the ${e.clipsWith} clips with a three are still missed.`
    case 'made3':
      return `Only ${e.clipsWith} clips have a made three. ${c.tp} are caught now, up from ${b.tp}, with ${c.fp} false alarms.`
    case 'assist':
      return `The weakest event. ${c.fn} of the ${e.clipsWith} clips with an assist are still missed (recall ${f2(recall(c))}).`
    case 'oreb':
      return `Recall didn't move (${f2(recall(b))} → ${f2(recall(c))}). The gain is fewer false alarms (${b.fp} → ${c.fp}), and precision is still only ${f2(precision(c))}.`
    default:
      return ''
  }
}

const OUTCOMES = [
  { k: 'tp', label: 'Caught', cls: 'is-tp' },
  { k: 'fn', label: 'Missed', cls: 'is-fn' },
  { k: 'fp', label: 'False alarm', cls: 'is-fp' },
  { k: 'tn', label: 'Nothing to find', cls: 'is-tn' },
] as const

function cellClasses(c: Counts) {
  const out: string[] = []
  for (const o of OUTCOMES) for (let i = 0; i < c[o.k]; i++) out.push(o.cls)
  return out
}

export function EvalExplorer() {
  const [metric, setMetric] = useState<Metric>('recall')
  const [sel, setSel] = useState('assist')
  const [version, setVersion] = useState<Version>('current')
  // dots start at the first version and move once in view (at once with reduced motion)
  const [shown, setShown] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = wrapRef.current!
    if (shown) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [shown])

  const e = events.find((x) => x.key === sel)!
  const counts = e[version]
  const cells = cellClasses(counts)

  return (
    <div className="ev-demo" ref={wrapRef}>
      <div className="ev-head">
        <div>
          <div className="gd-k">End-to-end, {CLIPS} labelled NBA clips</div>
          <div className="ev-title">Did the pipeline find it?</div>
        </div>
        <div className="ev-switch" role="radiogroup" aria-label="Metric">
          {(['recall', 'precision'] as Metric[]).map((m) => (
            <button key={m} role="radio" aria-checked={metric === m} className={metric === m ? 'is-on' : ''} onClick={() => setMetric(m)}>
              {m === 'recall' ? 'Recall' : 'Precision'}
            </button>
          ))}
        </div>
      </div>
      <p className="ev-def">
        {metric === 'recall'
          ? 'Recall: of the clips where the event happened, the share where the pipeline found it.'
          : 'Precision: of the clips where the pipeline reported the event, the share where it really happened.'}
      </p>

      <div className="ev-key" aria-hidden="true">
        <span>
          <i className="ev-ring" /> First version
        </span>
        <span>
          <i className="ev-fill" /> Current
        </span>
      </div>

      <div className="ev-rows" role="radiogroup" aria-label="Event type">
        {events.map((x) => {
          const b = metricOf(metric, x.baseline)
          const c = metricOf(metric, x.current)
          const now = shown ? c : b
          const lo = Math.min(b, now)
          const style = { '--b': b, '--c': now, '--lo': lo, '--len': Math.abs(now - b) } as CSSProperties
          return (
            <button
              key={x.key}
              role="radio"
              aria-checked={x.key === sel}
              aria-label={`${x.name}: ${metric} ${f2(b)} in the first version, ${f2(c)} now`}
              className={`ev-row ${x.key === sel ? 'is-on' : ''} ${c < b ? 'is-down' : ''}`}
              onClick={() => setSel(x.key)}
            >
              <span className="ev-name">{x.name}</span>
              <span className="ev-track" style={style}>
                <span className="ev-axis" />
                <span className="ev-bar" />
                <span className="ev-pos ev-pos-c">
                  <i className="ev-fill" />
                </span>
                <span className="ev-pos ev-pos-b">{/* drawn last: stays visible when the dots overlap */}
                  <i className="ev-ring" />
                </span>
              </span>
              <span className="ev-val">
                <span className="ev-was">{f2(b)} →</span> {f2(c)}
              </span>
            </button>
          )
        })}
        <div className="ev-scale" aria-hidden="true">
          <span>0</span>
          <span>0.5</span>
          <span>1</span>
        </div>
      </div>

      <div className="ev-detail">
        <div className="ev-detail-head">
          <div>
            <div className="ev-dname">{e.name}</div>
            <div className="ev-dsub">
              in {e.clipsWith} of {CLIPS} clips
            </div>
          </div>
          <div className="ev-switch" role="radiogroup" aria-label="Pipeline version">
            {(['baseline', 'current'] as Version[]).map((v) => (
              <button key={v} role="radio" aria-checked={version === v} className={version === v ? 'is-on' : ''} onClick={() => setVersion(v)}>
                {v === 'baseline' ? 'First version' : 'Current'}
              </button>
            ))}
          </div>
        </div>
        <p className="ev-note">
          {version === 'current'
            ? note(e)
            : `First version: ${counts.tp} of ${e.clipsWith} caught, ${counts.fn} missed, ${counts.fp} false alarms. Switch to Current to compare.`}
        </p>
        <div className="ev-waffle" aria-hidden="true">
          {cells.map((cls, i) => (
            <span key={i} className={cls} style={{ '--i': i } as CSSProperties} />
          ))}
        </div>
        <ul className="ev-legend" aria-label={`${e.name}, ${version === 'baseline' ? 'first version' : 'current'}: clips by outcome`}>
          {OUTCOMES.map((o) => (
            <li key={o.k}>
              <i className={o.cls} />
              <span className="ev-count">{counts[o.k]}</span> {o.label}
            </li>
          ))}
        </ul>
        <p className="gd-src">One square per clip, grouped by outcome (not in clip order).</p>
      </div>
    </div>
  )
}
