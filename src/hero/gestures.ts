// Hand gestures from MediaPipe's 21 hand landmarks (normalized image coordinates). Pure functions,
// no DOM, so they can be tested on synthetic hands (scripts/gestures.test.mjs).
//
// Landmarks: 0 wrist; thumb 1-4; index 5-8; middle 9-12; ring 13-16; pinky 17-20 (each finger:
// knuckle, middle joint, upper joint, tip). Distances are divided by the hand's size (wrist to
// middle knuckle) so the thresholds hold at any distance from the camera.

export type Landmark = { x: number; y: number; z?: number }

const dist = (a: Landmark, b: Landmark) => Math.hypot(a.x - b.x, a.y - b.y)
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

export function handSize(lm: Landmark[]) {
  return dist(lm[0], lm[9]) || 1e-3
}

/** Thumb tip to index tip, in hand sizes. */
export function pinchGap(lm: Landmark[]) {
  return dist(lm[4], lm[8]) / handSize(lm)
}

/** Pinch threshold with hysteresis: closes below 0.32, opens again above 0.55. */
export const PINCH_CLOSE = 0.32
export const PINCH_OPEN = 0.55

/** How closed the pinch is, for the on-screen indicator: 0 = fingers apart, 1 = touching. */
export function pinchAmount(lm: Landmark[]) {
  return clamp01((0.9 - pinchGap(lm)) / (0.9 - PINCH_CLOSE))
}

/** Every finger straight and spread, thumb out: the "reset" gesture. */
export function isOpenPalm(lm: Landmark[]) {
  const s = handSize(lm)
  // a finger is straight when its tip is clearly farther from the wrist than its middle joint
  const straight = ([tip, mid]: [number, number]) => dist(lm[tip], lm[0]) > dist(lm[mid], lm[0]) * 1.15
  const fingers = ([[8, 6], [12, 10], [16, 14], [20, 18]] as [number, number][]).every(straight)
  const thumbOut = dist(lm[4], lm[5]) / s > 0.55
  const spread = dist(lm[8], lm[20]) / s > 0.85
  return fingers && thumbOut && spread && pinchGap(lm) > 0.8
}

/**
 * An open palm has to be held for `holdMs` to count, so passing through the pose while moving the
 * hand doesn't reset the ball. `update` returns the hold progress (0..1) and whether it just fired;
 * after firing it waits for the hand to close (or leave) before it can fire again.
 */
export class PalmHold {
  private since: number | null = null
  private fired = false
  private readonly holdMs: number

  constructor(holdMs = 700) {
    this.holdMs = holdMs
  }

  update(open: boolean, nowMs: number): { progress: number; fire: boolean } {
    if (!open) {
      this.since = null
      this.fired = false
      return { progress: 0, fire: false }
    }
    if (this.fired) return { progress: 0, fire: false }
    if (this.since === null) this.since = nowMs
    const progress = clamp01((nowMs - this.since) / this.holdMs)
    if (progress >= 1) {
      this.fired = true
      return { progress: 1, fire: true }
    }
    return { progress, fire: false }
  }
}
