import { useEffect, useRef, useState } from 'react'

// Counts the numbers in a stat up when it scrolls into view, keeping the original formatting.
// "95%" counts 0 -> 95; a before/after like "2,045→434" shows the first number and counts the
// second down from it, so the change itself animates. The final text is always the exact string.

const NUM = /\d[\d,]*(?:\.\d+)?/g

function format(n: number, like: string) {
  const decimals = like.includes('.') ? like.split('.')[1].length : 0
  const s = n.toFixed(decimals)
  return like.includes(',') ? Number(s).toLocaleString('en-US', { minimumFractionDigits: decimals }) : s
}

export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  // 0..1 progress; 1 = the final text (straight away when the visitor prefers reduced motion)
  const [k, setK] = useState(() => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0))
  useEffect(() => {
    const el = ref.current!
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        const t0 = performance.now()
        const step = (now: number) => {
          const p = Math.min(1, (now - t0) / 1300)
          setK(1 - Math.pow(1 - p, 3))
          if (p < 1) raf = requestAnimationFrame(step)
        }
        raf = requestAnimationFrame(step)
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [value])

  let text = value
  if (k < 1) {
    const nums = value.match(NUM) ?? []
    const vals = nums.map((n) => Number(n.replace(/,/g, '')))
    const arrow = value.includes('→') && vals.length >= 2
    const matches = [...value.matchAll(NUM)]
    text = ''
    let last = 0
    matches.forEach((m, i) => {
      const from = arrow && i === 1 ? vals[0] : 0
      const shown = arrow && i === 0 ? m[0] : format(from + (vals[i] - from) * k, m[0])
      text += value.slice(last, m.index) + shown
      last = (m.index ?? 0) + m[0].length
    })
    text += value.slice(last)
  }
  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{value}</span>
      <span aria-hidden>{text}</span>
    </span>
  )
}
