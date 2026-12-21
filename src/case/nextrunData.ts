// NextRun case study. Headline numbers, points and stack come from `nextrun` in src/data.ts; the
// measurement rows restate the source table in README.md ("Where the content comes from"), i.e. the
// recorded test-set evaluations in the NextRun repo (backend/eval). Keep both in sync with those.
import type { Row } from './components'

export const repo = 'https://github.com/aisutd/nextrun'

export const measurements: { head: string[]; rows: Row[] } = {
  head: ['What was measured', 'Result', 'Test set'],
  rows: [
    { strategy: 'Shots detected (recall / precision)', cells: ['0.952 / 1.0', '543 labelled NBA clips'], highlight: true },
    { strategy: 'Clips with every point counted exactly', cells: ['0.794', 'the same 543 clips'] },
    { strategy: 'Ball recall: original YOLOv8n → YOLO26l', cells: ['0.49 → 0.93', '8 test sets, 1,035 images'] },
    { strategy: 'Median court-mapping error', cells: ['0.3 ft, 99% of frames usable', '159 real frames'] },
    { strategy: 'Track IDs for 150 players: first tracker → current', cells: ['2,045 → 434', 'SportsMOT basketball val'] },
  ],
}
