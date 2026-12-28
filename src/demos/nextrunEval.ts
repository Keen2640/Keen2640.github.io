// NextRun end-to-end event evaluation: 543 labelled NBA clips, first pipeline version vs current.
// Copied from the public NextRun repo, aisutd/nextrun@2167be1, backend/eval/events_baseline.json and
// events_current.json, field "clip_presence" (per event type: clips where the event happened and was
// detected = tp, happened but missed = fn, detected but didn't happen = fp, neither = tn).
// "points" is left out: it is the same as "made". Precision and recall are computed from these counts
// and match the files' own precision/recall fields exactly.

export type Counts = { tp: number; fn: number; fp: number; tn: number }
export type EventEval = { key: string; name: string; clipsWith: number; baseline: Counts; current: Counts }

export const CLIPS = 543

export const events: EventEval[] = [
  { key: 'shot', name: 'Shots', clipsWith: 543, baseline: {tp: 467, fn: 76, fp: 0, tn: 0}, current: {tp: 517, fn: 26, fp: 0, tn: 0} },
  { key: 'made', name: 'Made shots', clipsWith: 259, baseline: {tp: 135, fn: 124, fp: 74, tn: 210}, current: {tp: 212, fn: 47, fp: 44, tn: 240} },
  { key: 'shot3', name: '3-point attempts', clipsWith: 151, baseline: {tp: 31, fn: 120, fp: 34, tn: 358}, current: {tp: 88, fn: 63, fp: 33, tn: 359} },
  { key: 'made3', name: 'Made 3s', clipsWith: 49, baseline: {tp: 10, fn: 39, fp: 10, tn: 484}, current: {tp: 28, fn: 21, fp: 17, tn: 477} },
  { key: 'assist', name: 'Assists', clipsWith: 153, baseline: {tp: 25, fn: 128, fp: 41, tn: 349}, current: {tp: 45, fn: 108, fp: 32, tn: 358} },
  { key: 'oreb', name: 'Offensive rebounds', clipsWith: 100, baseline: {tp: 55, fn: 45, fp: 156, tn: 287}, current: {tp: 54, fn: 46, fp: 95, tn: 348} },
]

export const recall = (c: Counts) => c.tp / (c.tp + c.fn)
export const precision = (c: Counts) => c.tp / (c.tp + c.fp)
