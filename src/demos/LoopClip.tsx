// The NextRun clip: 8.7 s of real annotated output. It plays only when somebody presses play; until then
// only the poster loads.
const BASE = `${import.meta.env.BASE_URL}projects/nextrun/`
const ALT =
  'NextRun running on an outdoor pickup game: court lines mapped onto the floor, players tracked with IDs and team-colored rings, the ball and its flight highlighted, a live scoreboard and a court minimap'

export function LoopClip() {
  return (
    <video className="clip-video" poster={`${BASE}nextrun-game-poster.jpg`} width={880} height={494} controls muted playsInline preload="none" aria-label={ALT}>
      <source src={`${BASE}nextrun-game.mp4`} type="video/mp4" />
    </video>
  )
}
