import { useEffect, useRef, useState } from 'react'

// The NextRun pipeline clip: 8.7 s of real annotated output, looping, as a muted H.264 video
// (737 KB) instead of the 2.8 MB animated WebP it replaced. Nothing but the 80 KB poster loads until
// the clip scrolls into view; it plays only while visible. With reduced motion it doesn't autoplay:
// the poster shows and the native controls let you play it.
const BASE = `${import.meta.env.BASE_URL}projects/nextrun/`
const ALT =
  'NextRun running on an outdoor pickup game: court lines mapped onto the floor, players tracked with IDs and team-colored rings, the ball and its flight highlighted, a live scoreboard and a court minimap'

// `eager`: load the poster right away (when the clip is the first thing on the page); otherwise the
// poster waits until the clip is within 800 px of the viewport, like a lazy image.
export function LoopClip({ eager = false }: { eager?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [near, setNear] = useState(eager)

  useEffect(() => {
    const v = ref.current!
    const nearby = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true)
          nearby.disconnect()
        }
      },
      { rootMargin: '800px 0px' },
    )
    const visible = new IntersectionObserver(
      ([e]) => {
        if (reduced) return
        if (e.isIntersecting) v.play().catch(() => {}) // autoplay can be refused (e.g. data saver): poster stays
        else v.pause()
      },
      { threshold: 0.25 },
    )
    nearby.observe(v)
    visible.observe(v)
    return () => {
      nearby.disconnect()
      visible.disconnect()
    }
  }, [reduced])

  return (
    <video
      ref={ref}
      className="clip-video"
      poster={near ? `${BASE}nextrun-game-poster.jpg` : undefined}
      width={880}
      height={494}
      muted
      loop
      playsInline
      preload="none"
      controls={reduced}
      aria-label={ALT}
    >
      <source src={`${BASE}nextrun-game.mp4`} type="video/mp4" />
    </video>
  )
}
