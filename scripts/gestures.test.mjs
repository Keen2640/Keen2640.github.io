// Tests for src/hero/gestures.ts on synthetic hands (no camera, no MediaPipe).
//   node --experimental-strip-types scripts/gestures.test.mjs   (npm run test)
import assert from 'node:assert/strict'
import { isOpenPalm, PalmHold, pinchAmount, pinchGap, PINCH_CLOSE } from '../src/hero/gestures.ts'

// A right hand facing the camera, wrist at the bottom. Each finger is a chain of 4 points from its
// knuckle; `curl` (0 straight .. 1 fully curled) folds the upper joints back toward the palm.
function hand({ curl = [0, 0, 0, 0], thumb = 'out', scale = 1, at = [0.5, 0.75] } = {}) {
  const lm = new Array(21)
  const P = (x, y) => ({ x: at[0] + x * scale, y: at[1] + y * scale, z: 0 })
  lm[0] = P(0, 0)
  const bases = [[-0.09, -0.2], [-0.03, -0.22], [0.03, -0.21], [0.085, -0.19]] // index..pinky knuckles
  const spread = [-0.18, -0.06, 0.06, 0.18] // finger direction (radians from straight up)
  const lens = [0.075, 0.055, 0.045]
  bases.forEach(([bx, by], f) => {
    const k = 5 + f * 4
    lm[k] = P(bx, by)
    let x = bx, y = by, ang = spread[f]
    for (let j = 0; j < 3; j++) {
      ang += curl[f] * 1.25 // bending folds each segment further down
      x += Math.sin(ang) * lens[j]
      y -= Math.cos(ang) * lens[j]
      lm[k + j + 1] = P(x, y)
    }
  })
  // thumb: out to the side, or across to touch the index tip (pinch)
  lm[1] = P(-0.06, -0.05)
  lm[2] = P(-0.11, -0.09)
  if (thumb === 'pinch') {
    const tip = lm[8]
    lm[3] = { x: (lm[2].x + tip.x) / 2, y: (lm[2].y + tip.y) / 2, z: 0 }
    lm[4] = { x: tip.x + 0.004 * scale, y: tip.y + 0.004 * scale, z: 0 }
  } else if (thumb === 'in') {
    lm[3] = P(-0.08, -0.13)
    lm[4] = P(-0.04, -0.16)
  } else {
    lm[3] = P(-0.16, -0.12)
    lm[4] = P(-0.21, -0.14)
  }
  return lm
}

const open = hand()
const fist = hand({ curl: [1, 1, 1, 1], thumb: 'in' })
const pinch = hand({ curl: [0.35, 0, 0, 0], thumb: 'pinch' })
const point = hand({ curl: [0, 1, 1, 1], thumb: 'in' })
const half = hand({ curl: [0.55, 0.55, 0.55, 0.55] })

let n = 0
const t = (name, fn) => {
  fn()
  n++
  console.log('  ok  ', name)
}

t('open palm is detected, at any size and position', () => {
  assert.ok(isOpenPalm(open))
  assert.ok(isOpenPalm(hand({ scale: 0.4, at: [0.2, 0.6] })))
  assert.ok(isOpenPalm(hand({ scale: 1.8, at: [0.7, 0.9] })))
})
t('fist, pointing, a half-closed hand and a pinch are not an open palm', () => {
  for (const h of [fist, point, half, pinch]) assert.equal(isOpenPalm(h), false)
})
t('pinch gap and amount', () => {
  assert.ok(pinchGap(pinch) < PINCH_CLOSE)
  assert.equal(pinchAmount(pinch), 1)
  assert.equal(pinchAmount(open), 0)
  assert.ok(pinchGap(open) > 0.9)
  assert.equal(pinchAmount(hand({ thumb: 'pinch', scale: 0.5 })), 1) // scale-free
})
t('an open palm must be held 700 ms, fires once, re-arms after the hand closes', () => {
  const h = new PalmHold(700)
  assert.deepEqual(h.update(true, 0), { progress: 0, fire: false })
  assert.equal(h.update(true, 350).progress, 0.5)
  assert.deepEqual(h.update(true, 700), { progress: 1, fire: true })
  assert.equal(h.update(true, 900).fire, false) // still open: doesn't fire again
  h.update(false, 1000)
  assert.equal(h.update(true, 1100).fire, false)
  assert.equal(h.update(true, 1800).fire, true)
})
t('letting go before 700 ms resets the hold', () => {
  const h = new PalmHold(700)
  h.update(true, 0)
  h.update(true, 600)
  h.update(false, 650)
  assert.equal(h.update(true, 700).progress, 0)
  assert.equal(h.update(true, 1300).fire, false)
})
console.log(`gestures: ${n} tests passed`)
