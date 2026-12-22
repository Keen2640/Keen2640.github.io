import { motion } from 'motion/react'
import { QueryBars } from './QueryBars'

const ease = [0.22, 1, 0.36, 1] as const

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
              <motion.div
                className={`qbar-fill ${i ? 'is-fast' : ''}`}
                initial={{ width: 0 }}
                whileInView={{ width: `${m.acc}%` }}
                viewport={{ once: true, margin: '-10% 0px' }}
                transition={{ duration: 1.1, delay: 0.3 + i * 0.25, ease }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// EPICS: four separate workflows folded into one dashboard for a 50-person team (resume).
export function EpicsViz() {
  const sheets = [0, 1, 2, 3]
  return (
    <motion.div
      className="viz merge"
      initial="apart"
      whileInView="merged"
      viewport={{ once: true, margin: '-15% 0px' }}
      role="img"
      aria-label="Four separate workflows merged into one dashboard for 50 team members"
    >
      <div className="merge-sheets" aria-hidden>
        {sheets.map((i) => (
          <motion.div
            key={i}
            className="sheet"
            variants={{
              apart: { x: 0, y: 0, rotate: (i - 1.5) * 6, opacity: 1 },
              merged: { x: (3 - i) * 26, y: (3 - i) * -4, rotate: 0, opacity: i === 3 ? 1 : 0.55, transition: { duration: 0.9, delay: 0.5 + i * 0.12, ease } },
            }}
          >
            <span />
            <span />
            <span />
          </motion.div>
        ))}
        <div className="merge-label">4 workflows</div>
      </div>
      <motion.div
        className="merge-arrow"
        aria-hidden
        variants={{ apart: { opacity: 0.3, x: -6 }, merged: { opacity: 1, x: 0, transition: { duration: 0.6, delay: 0.4 } } }}
      >
        →
      </motion.div>
      <motion.div
        className="dash"
        aria-hidden
        variants={{
          apart: { scale: 0.9, opacity: 0.35 },
          merged: { scale: 1, opacity: 1, transition: { duration: 0.6, delay: 1.2, ease } },
        }}
      >
        <div className="dash-bar" />
        <div className="dash-grid">
          {[0, 1, 2, 3].map((i) => (
            <motion.span
              key={i}
              variants={{ apart: { scaleY: 0.2 }, merged: { scaleY: 1, transition: { duration: 0.5, delay: 1.4 + i * 0.1, ease } } }}
            />
          ))}
        </div>
        <div className="merge-label">1 dashboard · 50 members</div>
      </motion.div>
    </motion.div>
  )
}
