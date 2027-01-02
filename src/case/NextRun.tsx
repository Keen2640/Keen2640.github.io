import { nextrun } from '../data'
import { EvalExplorer } from '../demos/EvalExplorer'
import { CLIPS, events, precision, recall } from '../demos/nextrunEval'
import { CaseShell, Stats, Table } from './components'
import { measurements, repo } from './nextrunData'
import { LoopClip } from '../demos/LoopClip'

export default function NextRun() {
  const [training, reid, live] = nextrun.points
  return (
    <CaseShell code={repo} kicker={nextrun.kicker} title="NextRun: a box score from phone video">
      <p className="cs-lede">{nextrun.summary}</p>

      <figure className="f-clip cs-clip">
        <LoopClip />
        <figcaption>NextRun's own output on a pickup game.</figcaption>
      </figure>

      <Stats items={nextrun.metrics} />

      <section>
        <h2>First version against the current one</h2>
        <p>
          The pipeline is scored on {CLIPS} labelled NBA clips: for each kind of event, did it happen in the clip,
          and did the pipeline report it? It finds most shots now. It still misses a lot of assists and
          offensive rebounds. Pick an event to see every clip.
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
        <h2>How it works</h2>
        <p>
          A single video feed goes through three detection models: one for players, one for the ball and rim, and one
          that finds 24 keypoints on the court. Tracking connects detections across frames, the court keypoints map
          every position onto the real floor, and event logic turns the tracks into shots, makes, threes, assists and
          rebounds credited to the right player.
        </p>
        <p>
          {training}
        </p>
      </section>

      <section>
        <h2>One ID per player</h2>
        <p>
          A box score is only right if every player keeps one identity for the whole game. Trackers break a player into
          several tracks whenever they're hidden behind someone or leave the frame, and each new track looks like a new
          player in the stats.
        </p>
        <p>
          {reid}
        </p>
        <p>
          On the SportsMOT basketball validation set, the 150 players were split into 2,045 track IDs by the first
          tracker; the current tracker produces 434.
        </p>
      </section>

      <section>
        <h2>Test results</h2>
        <p>
          These come from the evaluations recorded in the NextRun repo, on test data the models didn't train on. The first
          two matter most, because a detector can look good frame by frame and still get the score wrong.
        </p>
        <Table caption="NextRun test-set results" {...measurements} />
        <p>
          {live}
        </p>
      </section>

      <section>
        <h2>Built with</h2>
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
