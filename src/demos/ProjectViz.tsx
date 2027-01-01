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
