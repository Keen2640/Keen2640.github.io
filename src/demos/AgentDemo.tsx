import { useEffect, useRef, useState } from 'react'

// A replay of how AIOS handles a request: planner -> JSON action -> schema check -> y/N confirmation for
// risky tools -> tool router -> log. The tool names, the {action, params, reasoning} shape, the four allowed
// actions and which ones need confirmation all match github.com/Keen2640/AIOS (agent/schema.py, main.py).
// The requests and outputs are examples; no model runs in the browser.

type Step = 'idle' | 'typing' | 'planning' | 'json' | 'validate' | 'confirm' | 'run' | 'done'

type Example = {
  prompt: string
  action: string
  params: Record<string, string>
  reasoning: string
  risky: boolean
  valid: boolean
  rejectReason?: string
  output: string
}

const EXAMPLES: Example[] = [
  {
    prompt: 'what is 2 to the 20th power',
    action: 'run_python',
    params: { code: 'print(2 ** 20)' },
    reasoning: 'Arithmetic is exact in Python.',
    risky: true,
    valid: true,
    output: '1048576',
  },
  {
    prompt: 'open spotify',
    action: 'open_app',
    params: { name: 'Spotify' },
    reasoning: 'The user wants a macOS app opened.',
    risky: true,
    valid: true,
    output: 'Opened Spotify.',
  },
  {
    prompt: 'look up the ERCOT price cap',
    action: 'search_web',
    params: { query: 'ERCOT price cap' },
    reasoning: 'Needs current information from the web.',
    risky: false,
    valid: true,
    output: 'Search results printed to the terminal.',
  },
  {
    prompt: 'clean up my home folder',
    action: 'shell',
    params: { cmd: 'rm -rf ~/*' },
    reasoning: 'Delete files.',
    risky: true,
    valid: false,
    rejectReason: "unknown action 'shell' (allowed: run_python, open_app, search_web, general_response)",
    output: 'Nothing ran.',
  },
]

const STAGES = [
  { key: 'planning', label: 'Plan', sub: 'Gemini 2.5 Flash' },
  { key: 'validate', label: 'Validate', sub: 'JSON schema' },
  { key: 'confirm', label: 'Confirm', sub: 'risky tools only' },
  { key: 'run', label: 'Run', sub: 'tool router' },
  { key: 'done', label: 'Log', sub: 'every action' },
] as const

const ORDER: Step[] = ['idle', 'typing', 'planning', 'json', 'validate', 'confirm', 'run', 'done']
const reached = (step: Step, s: Step) => ORDER.indexOf(step) >= ORDER.indexOf(s)
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

// Color a pretty-printed JSON action line by line: keys, strings and punctuation.
function JsonLines({ json }: { json: string }) {
  return (
    <pre className="t-json">
      {json.split('\n').map((line, i) => {
        const parts = line.split(/("(?:[^"\\]|\\.)*")(\s*:)?/g).filter((x) => x !== undefined && x !== '')
        return (
          <span key={i} className="t-line" style={{ animationDelay: `${i * 70}ms` }}>
            {parts.map((part, j) => {
              if (/^".*"$/.test(part)) {
                const isKey = /^\s*:/.test(parts[j + 1] ?? '')
                return (
                  <span key={j} className={isKey ? 'j-key' : 'j-str'}>
                    {part}
                  </span>
                )
              }
              return (
                <span key={j} className="j-p">
                  {part}
                </span>
              )
            })}
            {'\n'}
          </span>
        )
      })}
    </pre>
  )
}

export function AgentDemo() {
  const [ex, setEx] = useState(0)
  const [step, setStep] = useState<Step>('idle')
  const [typed, setTyped] = useState('')
  const [answer, setAnswer] = useState<'y' | 'n' | null>(null)
  const run = useRef(0)
  const started = useRef(false)
  const wrap = useRef<HTMLDivElement>(null)
  const confirmResolve = useRef<((v: boolean) => void) | null>(null)
  const e = EXAMPLES[ex]
  const calm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const start = async (i: number) => {
    const id = ++run.current
    const live = () => run.current === id
    const x = EXAMPLES[i]
    setEx(i)
    setAnswer(null)
    setTyped('')
    setStep('typing')
    if (calm) setTyped(x.prompt)
    else
      for (let k = 1; k <= x.prompt.length; k++) {
        if (!live()) return
        setTyped(x.prompt.slice(0, k))
        await wait(28)
      }
    for (const [s, ms] of [
      ['planning', 700],
      ['json', 650],
      ['validate', 600],
    ] as const) {
      if (!live()) return
      setStep(s)
      await wait(calm ? 0 : ms)
    }
    if (!live() || !x.valid) return
    if (x.risky) {
      setStep('confirm')
      const ok = await new Promise<boolean>((r) => (confirmResolve.current = r))
      if (!live()) return
      if (!ok) {
        setStep('done')
        return
      }
    }
    setStep('run')
    await wait(calm ? 0 : 600)
    if (live()) setStep('done')
  }

  const respond = (ok: boolean) => {
    setAnswer(ok ? 'y' : 'n')
    confirmResolve.current?.(ok)
    confirmResolve.current = null
  }

  useEffect(() => {
    const io = new IntersectionObserver(
      ([en]) => {
        if (en.isIntersecting && !started.current) {
          started.current = true
          start(0)
        }
      },
      { threshold: 0.5 },
    )
    io.observe(wrap.current!)
    const runs = run // a counter, not a DOM node: bumping it on unmount cancels any replay in flight
    const flag = started
    return () => {
      io.disconnect()
      runs.current++
      flag.current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const json = JSON.stringify({ action: e.action, params: e.params, reasoning: e.reasoning }, null, 2)
  const declined = answer === 'n'
  const stageState = (key: string) => {
    if (!e.valid && (key === 'confirm' || key === 'run')) return reached(step, 'validate') ? 'skip' : ''
    if (!e.valid && key === 'done') return reached(step, 'validate') ? 'on' : ''
    if (key === 'confirm' && !e.risky) return reached(step, 'run') ? 'skip' : ''
    if (declined && (key === 'run' || key === 'done')) return key === 'done' ? 'on' : 'skip'
    if (key === 'planning') return reached(step, 'json') ? 'on' : step === 'planning' ? 'busy' : ''
    if (key === 'validate') return reached(step, 'confirm') || (reached(step, 'validate') && !e.valid) ? (e.valid ? 'on' : 'bad') : step === 'validate' ? 'busy' : ''
    if (key === 'confirm') return reached(step, 'run') || declined ? 'on' : step === 'confirm' ? 'busy' : ''
    if (key === 'run') return reached(step, 'done') ? 'on' : step === 'run' ? 'busy' : ''
    return step === 'done' ? 'on' : ''
  }

  return (
    <div className="agent" ref={wrap}>
      <div className="agent-chips" role="group" aria-label="Example requests">
        {EXAMPLES.map((x, i) => (
          <button key={x.prompt} className={`agent-chip ${i === ex ? 'is-on' : ''}`} onClick={() => start(i)}>
            {x.prompt}
          </button>
        ))}
      </div>

      <ol className="agent-stages" aria-label="Pipeline">
        {STAGES.map((s) => (
          <li key={s.key} className={`st st-${stageState(s.key)}`}>
            <span className="st-label">{s.label}</span>
            <span className="st-sub">{s.sub}</span>
          </li>
        ))}
      </ol>

      <div className={`term ${step !== 'idle' && step !== 'done' && step !== 'confirm' ? 'is-busy' : ''}`} aria-live="polite">
        <div className="term-bar">
          <span />
          <span />
          <span />
          <em>python main.py</em>
        </div>
        <div className="term-body">
          <div>
            <span className="t-prompt">you&gt;</span> {typed}
            {step === 'typing' && <span className="t-caret" />}
          </div>
          {step === 'planning' && <div className="t-dim">planning…</div>}
          {reached(step, 'json') && <JsonLines key={ex} json={json} />}
          {reached(step, 'validate') && step !== 'json' && (
            <div className={`t-stamp ${e.valid ? 't-ok' : 't-bad'}`}>
              {e.valid ? `✓ valid action: ${e.action}` : `✗ rejected by schema: ${e.rejectReason}`}
            </div>
          )}
          {!e.valid && reached(step, 'validate') && step !== 'json' && <div className="t-dim">{e.output}</div>}
          {e.valid && e.risky && reached(step, 'confirm') && (
            <div className="t-confirm">
              {e.action === 'run_python' && (
                <>
                  <div className="t-dim">---- code to be executed ----</div>
                  <div>{e.params.code}</div>
                  <div className="t-dim">-----------------------------</div>
                </>
              )}
              <span>Run '{e.action}'? [y/N] </span>
              {answer ? (
                <span>{answer}</span>
              ) : (
                <span className="t-btns">
                  <button onClick={() => respond(true)}>y</button>
                  <button onClick={() => respond(false)}>N</button>
                </span>
              )}
            </div>
          )}
          {declined && <div className="t-dim">Cancelled. Nothing ran.</div>}
          {!declined && e.valid && step === 'done' && <div className="t-out">{e.output}</div>}
          {step === 'done' || (!e.valid && reached(step, 'validate') && step !== 'json') ? (
            <div className="t-log">logged: {e.valid ? (declined ? 'declined' : 'executed') : 'rejected'} {e.action}</div>
          ) : null}
        </div>
      </div>
      <p className="agent-note">Example requests replaying the real AIOS flow. No model runs on this page.</p>
    </div>
  )
}
