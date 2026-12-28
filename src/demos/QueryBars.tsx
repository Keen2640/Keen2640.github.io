// JobFit's key PostgreSQL query before and after adding an index (resume: 24.4 ms -> 7.2 ms).
const ROWS = [
  { label: 'Before the index', ms: 24.4 },
  { label: 'With the index', ms: 7.2 },
]

export function QueryBars() {
  const max = ROWS[0].ms
  return (
    <div className="qbars" role="img" aria-label="Key PostgreSQL query: 24.4 ms before the index, 7.2 ms after">
      {ROWS.map((r, i) => (
        <div className="qbar" key={r.label}>
          <div className="qbar-top">
            <span>{r.label}</span>
            <span className="qbar-ms">{r.ms} ms</span>
          </div>
          <div className="qbar-track">
            <div className={`qbar-fill ${i ? 'is-fast' : ''}`} style={{ width: `${(r.ms / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}
