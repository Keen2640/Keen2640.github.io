import { useEffect, useRef, useState } from 'react'

// The live splatcore viewer (github.com/Keen2640/splatcore), embedded with ?embed so only the 3D
// stage shows. It downloads about 4 MB of training snapshots, so nothing but the 13 KB poster
// loads until the panel scrolls into view. With reduced motion or Data Saver on (or under browser
// automation), it waits for a
// click instead.
const DEMO = 'https://keen2640.github.io/splatcore/'
const POSTER = `${import.meta.env.BASE_URL}projects/splatcore/splatcore-poster.webp`

export function SplatDemo() {
  const ref = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(false)
  const [manual] = useState(() => {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    // Automated browsers (CI screenshots, smoke test, Lighthouse) get the poster: the embedded
    // cross-origin page never reports network idle in headless Chromium.
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches || !!saveData || navigator.webdriver
  })

  // Load only once the panel has stayed in view for a moment, so smooth-scrolling past it (a nav
  // link to Contact, say) doesn't start a 4 MB download nobody sees.
  useEffect(() => {
    if (manual) return
    let timer = 0
    const io = new IntersectionObserver(
      ([e]) => {
        clearTimeout(timer)
        if (e.isIntersecting) {
          timer = window.setTimeout(() => {
            setLive(true)
            io.disconnect()
          }, 400)
        }
      },
      { threshold: 0.35 },
    )
    io.observe(ref.current!)
    return () => {
      clearTimeout(timer)
      io.disconnect()
    }
  }, [manual])

  return (
    <div className="splat-demo" ref={ref}>
      <div className="splat-box">
      <img className="splat-poster" src={POSTER} alt="" width={880} height={660} loading="lazy" decoding="async" />
      {live ? (
        <iframe
          className="splat-frame"
          src={`${DEMO}?embed`}
          title="splatcore training replay: a live 3D view you can orbit, with ground truth and depth comparisons"
        />
      ) : (
        <button type="button" className="splat-load" onClick={() => setLive(true)}>
          Load the live 3D demo <span>about 4 MB</span>
        </button>
      )}
      </div>
      <p className="splat-cap">
        Live in your browser. Drag to orbit, try Compare and Depth, or{' '}
        <a href={DEMO} target="_blank" rel="noreferrer">
          open the full demo
        </a>{' '}
        with the held-out views.
      </p>
    </div>
  )
}
