// Lighthouse budget for the built site (dist/), mobile profile (Lighthouse's default:
// simulated slow 4G and a mid-range phone). Runs 3 times, takes the median of each
// category score (single runs are noisy), and fails if any median is below budget.
//
//   npm run build && npm run lighthouse
// Needs Chrome: set CHROME_PATH (CI points it at Playwright's Chromium).
import { execFile } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { serveDist } from './serve-dist.mjs'

// Async on purpose: the static server lives in this process, so a *sync* child call would
// block the event loop and the server could never answer Lighthouse's requests.
const run = promisify(execFile)

// Performance has a lower floor than the rest: shared CI machines vary run to run.
// Locally the site measures 98-100 (see the PR that added this file).
const BUDGET = { performance: 90, accessibility: 95, 'best-practices': 95, seo: 95 }
const RUNS = 3

const { base, close } = await serveDist()
const dir = mkdtempSync(join(tmpdir(), 'lh-'))
const scores = Object.fromEntries(Object.keys(BUDGET).map((k) => [k, []]))
const vitals = []
try {
  for (let i = 0; i < RUNS; i++) {
    const out = join(dir, `run${i}.json`)
    await run(
      'npx',
      ['lighthouse', `${base}/`, '--output=json', `--output-path=${out}`, '--quiet',
        `--only-categories=${Object.keys(BUDGET).join(',')}`, '--chrome-flags=--headless=new --no-sandbox'],
      { maxBuffer: 64 * 1024 * 1024 },
    )
    const r = JSON.parse(readFileSync(out, 'utf8'))
    for (const k of Object.keys(BUDGET)) scores[k].push(Math.round(r.categories[k].score * 100))
    vitals.push(['largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift']
      .map((a) => `${a.split('-').map((w) => w[0]).join('').toUpperCase()} ${r.audits[a].displayValue}`).join(', '))
  }
} finally {
  close()
  rmSync(dir, { recursive: true, force: true })
}

const median = (v) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)]
let failed = false
console.log(`Lighthouse (mobile), median of ${RUNS} runs:`)
for (const [k, min] of Object.entries(BUDGET)) {
  const m = median(scores[k])
  const ok = m >= min
  failed ||= !ok
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${k.padEnd(15)} ${String(m).padStart(3)}  (runs ${scores[k].join(', ')}; budget ${min})`)
}
vitals.forEach((v, i) => console.log(`  run ${i + 1}: ${v}`))
// LH_SUMMARY=file.md writes the same result as a Markdown table (CI posts it on the PR)
if (process.env.LH_SUMMARY) {
  const rows = Object.entries(BUDGET).map(([k, min]) => {
    const m = median(scores[k])
    return `| ${k} | ${m >= min ? '✅' : '❌'} **${m}** | ${min} | ${scores[k].join(', ')} |`
  })
  writeFileSync(process.env.LH_SUMMARY, [
    `Lighthouse, mobile, median of ${RUNS} runs:`, '',
    '| Category | Score | Budget | Runs |', '|---|---|---|---|', ...rows, '',
    ...vitals.map((v, i) => `Run ${i + 1}: ${v}`), '',
  ].join('\n'))
}
process.exit(failed ? 1 : 0)
