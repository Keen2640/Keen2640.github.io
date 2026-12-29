// Building blocks shared by the case-study pages.
import type { CSSProperties, MouseEvent, ReactNode } from 'react'

export const BASE = import.meta.env.BASE_URL

export type Row = { strategy: string; cells: string[]; highlight?: boolean }

export function Table({ caption, head, rows }: { caption: string; head: string[]; rows: Row[] }) {
  return (
    <div className="cs-table-wrap" role="region" aria-label={caption} tabIndex={0}>
      <table className="cs-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.strategy} className={r.highlight ? 'is-hl' : undefined}>
              <th scope="row">{r.strategy}</th>
              {r.cells.map((c, i) => (
                <td key={i}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Figure({ dir, src, alt, caption }: { dir: string; src: string; alt: string; caption: string }) {
  return (
    <figure className="cs-figure">
      <div className="cs-figure-paper">
        <img src={`${BASE}projects/${dir}/${src}`} alt={alt} width={860} height={440} loading="lazy" decoding="async" />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

export function Stats({ items }: { items: { value: string; label: string; detail?: string }[] }) {
  return (
    <ul
      className="cs-stats"
      aria-label="Headline results"
      style={{ '--cols': items.length <= 4 ? items.length : 3 } as CSSProperties}
    >
      {items.map((h) => (
        <li key={h.label}>
          <span className="cs-stat-v">{h.value}</span>
          <span className="cs-stat-l">{h.label}</span>
          {h.detail && <span className="cs-stat-d">{h.detail}</span>}
        </li>
      ))}
    </ul>
  )
}

// Coming from the homepage, "back" returns to the spot you left; opened any other way it is a normal link.
function back(e: MouseEvent) {
  const from = document.referrer.split('#')[0]
  if (e.metaKey || e.ctrlKey || e.shiftKey || location.hash || history.length < 2 || from !== location.origin + BASE) return
  e.preventDefault()
  history.back()
}

// Skip link, top bar (back to the portfolio, code link) and the <main> landmark.
export function CaseShell({ code, kicker, title, children }: { code: string; kicker: string; title: string; children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="cs-top">
        <a className="cs-back" href={BASE} onClick={back}>
          ← Aniketh Sriramoju
        </a>
        <a className="cs-code" href={code} target="_blank" rel="noreferrer">
          Code on GitHub
        </a>
      </header>
      <main id="content" className="cs">
        <p className="cs-kicker">{kicker}</p>
        <h1>{title}</h1>
        {children}
      </main>
    </>
  )
}
