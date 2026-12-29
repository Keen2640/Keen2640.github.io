import { QueryBars } from './QueryBars'

// JobFit: the query speed-up, then the model against its baseline (resume: XGBoost 87% accuracy and
// 0.76 macro-F1 vs. a TF-IDF logistic regression at 86% and 0.75, on a stratified 70/15/15 split).
const MODELS = [
  { name: 'TF-IDF + logistic regression', acc: 86, f1: 0.75 },
  { name: 'XGBoost (mine)', acc: 87, f1: 0.76 },
]

export function JobFitViz() {
  return (
    <div className="viz">
      <QueryBars />
      <div className="viz-k">16-class accuracy on held-out postings</div>
      <div className="models">
        {MODELS.map((m, i) => (
          <div key={m.name} className={`model ${i ? 'is-mine' : ''}`}>
            <div className="model-top">
              <span>{m.name}</span>
              <span className="model-v">
                {m.acc}% <em>F1 {m.f1}</em>
              </span>
            </div>
            <div className="qbar-track">
              <div className={`qbar-fill ${i ? 'is-fast' : ''}`} style={{ width: `${m.acc}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// EPICS: four separate workflows folded into one dashboard for a 50-person team (resume).
export function EpicsViz() {
  return (
    <div className="viz merge" role="img" aria-label="Four separate workflows merged into one dashboard for 50 team members">
      <div className="merge-sheets" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="sheet" style={{ transform: `translate(${(3 - i) * 26}px, ${(3 - i) * -4}px)`, opacity: i === 3 ? 1 : 0.55 }}>
            <span />
            <span />
            <span />
          </div>
        ))}
        <div className="merge-label">4 workflows</div>
      </div>
      <div className="merge-arrow" aria-hidden>
        →
      </div>
      <div className="dash" aria-hidden>
        <div className="dash-bar" />
        <div className="dash-grid">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} />
          ))}
        </div>
        <div className="merge-label">1 dashboard · 50 members</div>
      </div>
    </div>
  )
}
