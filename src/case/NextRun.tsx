import { nextrun } from '../data'
import { EvalExplorer } from '../demos/EvalExplorer'
import { CLIPS, events, precision, recall } from '../demos/nextrunEval'
import { CaseShell, Stats, Table } from './components'
import { measurements, repo } from './nextrunData'

export default function NextRun() {
  const [training, reid, live] = nextrun.points
  return (
    <CaseShell code={repo} kicker={`Case study · ${nextrun.kicker}`} title="Box scores from a phone: NextRun">
      <p className="cs-lede">{nextrun.summary}</p>

      <figure className="f-clip cs-clip">
        <img
          src={`${import.meta.env.BASE_URL}projects/nextrun/nextrun-game.webp`}
          alt="NextRun running on an outdoor pickup game: court lines mapped onto the floor, players tracked with IDs and team-colored rings, the ball and its flight highlighted, a live scoreboard and a court minimap"
          width={880}
          height={495}
          decoding="async"
        />
        <figcaption>Real NextRun output on a pickup game.</figcaption>
      </figure>

      <Stats items={nextrun.metrics} />

      <section>
        <h2>Every event, first version vs now</h2>
        <p>
          The pipeline is scored on {CLIPS} labelled NBA clips: for each kind of event, did it happen in the clip,
          and did the pipeline report it? Shots and makes are solid now. Assists and offensive rebounds are not, and
          the chart shows that too. Pick an event to see every clip.
        </p>
        <EvalExplorer />
        <details className="cs-details">
          <summary>The same numbers as a table</summary>
          <Table
            caption={`Clip-level results, ${CLIPS} clips (first version → current)`}
            head={['Event', 'Recall', 'Precision', 'Missed', 'False alarms']}
            rows={events.map((e) => ({
              strategy: e.name,
              cells: [
                `${recall(e.baseline).toFixed(2)} → ${recall(e.current).toFixed(2)}`,
                `${precision(e.baseline).toFixed(2)} → ${precision(e.current).toFixed(2)}`,
                `${e.baseline.fn} → ${e.current.fn}`,
                `${e.baseline.fp} → ${e.current.fp}`,
              ],
            }))}
          />
        </details>
      </section>

      <section>
        <h2>The pipeline</h2>
        <p>
          A single video feed goes through three detection models: one for players, one for the ball and rim, and one
          that finds 24 keypoints on the court. Tracking connects detections across frames, the court keypoints map
          every position onto the real floor, and event logic turns the tracks into shots, makes, threes, assists and
          rebounds credited to the right player.
        </p>
        <p>
          <strong>My part:</strong> {training}
        </p>
      </section>

      <section>
        <h2>Keeping each player one player</h2>
        <p>
          A box score is only right if every player keeps one identity for the whole game. Trackers break a player into
          several tracks whenever they're hidden behind someone or leave the frame, and each new track looks like a new
          player in the stats.
        </p>
        <p>
          <strong>What I did:</strong> {reid}
        </p>
        <p>
          On the SportsMOT basketball validation set, the 150 players were split into 2,045 track IDs by the first
          tracker; the current tracker produces 434.
        </p>
      </section>

      <section>
        <h2>Measured, not eyeballed</h2>
        <p>
          Every number below comes from a recorded evaluation on held-out test data in the NextRun repo, not from
          watching a few clips. The end-to-end numbers matter most: a detector can look good per frame and still get
          the score wrong, so the full pipeline is scored on whole clips.
        </p>
        <Table caption="NextRun test-set results" {...measurements} />
        <p>
          <strong>On the phone:</strong> {live}
        </p>
      </section>

      <section>
        <h2>Stack</h2>
        <ul className="cs-list">
          <li>{nextrun.stack.join(', ')}</li>
          <li>
            Code:{' '}
            <a href={repo} target="_blank" rel="noreferrer">
              github.com/aisutd/nextrun
            </a>{' '}
            (AIS at UT Dallas)
          </li>
        </ul>
      </section>
    </CaseShell>
  )
}
