import { useState } from 'react'

// The live splatcore viewer (github.com/Keen2640/splatcore), embedded with ?embed so only the 3D
// stage shows. It downloads about 4 MB of training snapshots, so it loads only when somebody asks for it.
const DEMO = 'https://keen2640.github.io/splatcore/'
const POSTER = `${import.meta.env.BASE_URL}projects/splatcore/splatcore-poster.webp`

export function SplatDemo() {
  const [live, setLive] = useState(false)

  return (
    <div className="splat-demo">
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
        The full viewer can compare the result with the real scene and show depth. You can also{' '}
        <a href={DEMO} target="_blank" rel="noreferrer">
          open it
        </a>{' '}
        in its own page.
      </p>
    </div>
  )
}
