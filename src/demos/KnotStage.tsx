import { useEffect, useRef } from 'react'
import { startKnot } from '../knot'

// The scene splatcore trained, drawn live. It stays still until somebody drags it or moves the slider.
export function KnotStage() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // The still picture comes first; the scene's data loads once the page itself is done
    let stop = () => {}
    const start = () => {
      stop = startKnot(ref.current!)
    }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      window.removeEventListener('load', start)
      stop()
    }
  }, [])
  return (
    <div className="knot" ref={ref}>
      <div className="scene">
        <img
          src={`${import.meta.env.BASE_URL}projects/splatcore/knot.webp`}
          alt="A rainbow-colored knot over a checkered disc, a 3D scene trained by splatcore"
          width={800}
          height={800}
          draggable={false}
        />
        <canvas aria-hidden />
      </div>
      <div className="knot-controls" hidden>
        <label htmlFor="train">
          Drag the slider to train it <output id="readout">Step 3,000 of 3,000</output>
        </label>
        <input id="train" type="range" min="0" max="7" step="0.01" defaultValue="7" />
        <label className="sr-only" htmlFor="turn">
          Turn the scene
        </label>
        <input className="sr-only" id="turn" type="range" min="-180" max="180" step="1" defaultValue="0" />
      </div>
      <p className="knot-cap">
        A 3D scene my <a href="#work">splatcore</a> project learned from 48 images, running live. Drag it to look around.
      </p>
    </div>
  )
}
