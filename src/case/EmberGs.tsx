import { GridDemo } from '../demos/GridDemo'
import { YearChart } from '../demos/YearChart'
import { CaseShell, Figure, Stats, Table } from './components'
import { headline, singleCar, sources, stressTable, yearTable } from './emberGsData'

export default function EmberGs() {
  return (
    <CaseShell code={sources.repo} kicker="Case study · ember-gs" title="A million EVs, one grid: the herding problem">
        <p className="cs-lede">
          Charging an electric car when power is cheap saves its owner money. But if a million cars follow the same
          cheap hours, they create a new spike on the grid. I simulated a million EVs on real Texas (ERCOT) nights and
          compared four ways to charge them, including a decentralized coordination algorithm.
        </p>

        <Stats items={headline} />

        <section>
          <h2>The problem</h2>
          <p>
            Texas runs its own grid. Wholesale prices swing from below zero to thousands of dollars per megawatt-hour
            within a day. Today most EVs charge the moment they're plugged in, right at the evening peak. "Smart"
            charging moves that load to cheap hours, but if every car uses the same timer or the same price signal,
            they all switch on in the same 15 minutes.
          </p>
          <p>
            Here is one real night, August 12, 2025. It plays when you scroll to it; pick a strategy or drag across the
            chart to scrub through the night. Every strategy fully charges every car by morning.
          </p>
          <GridDemo />
        </section>

        <section>
          <h2>Four strategies, every night of 2025</h2>
          <p>
            Each simulated car gets its own plug-in time, departure time, energy need and charger. The coordinated
            strategy is a decentralized algorithm (Gan, Topcu &amp; Low, 2013): a coordinator broadcasts a price signal
            that rises as more cars pick the same time, each car privately re-plans against it, and the loop repeats
            until it settles. Cars share only their planned load, never their schedules or location. The price-impact
            slope (how much prices rise per extra gigawatt) was estimated from 2024 data, so nothing was fitted on the
            year being tested.
          </p>
          <p>
            One night can be luck, so I ran all 364 nights of 2025. Coordination cut the EV peak 45% and the worst jump
            58% versus every car optimizing alone, and it was also the cheapest. Switch the measure to see each night.
          </p>
          <YearChart />
          <Table caption="Full year 2025, averages per night, 1 million EVs" {...yearTable} />
        </section>

        <section>
          <h2>Replaying a real grid emergency</h2>
          <p>
            On September 6, 2023 at about 7:25 pm, ERCOT declared its first Level 2 energy emergency since Winter Storm
            Uri, with about 2.4 GW of reserves left (
            <a href={sources.ercotEea} target="_blank" rel="noreferrer">
              ERCOT
            </a>
            ). The squeeze wasn't the afternoon demand peak. It came as solar power faded while demand stayed high, so
            the replay ranks evenings by <em>net load</em>: demand minus solar and wind.
          </p>
          <p>
            Ranked that way, the model picked out September 6 as the second most stressed evening of 2023 on its own,
            with its peak in the 7–8 pm hour. In that hour, a million EVs charging on plug-in would add about 4.7 GW,
            roughly twice the reserves ERCOT had. Coordinated charging added 0.07 GW.
          </p>
          <Figure
            dir="ember-gs"
            src="fleet_2023-09-06.svg"
            alt="Line chart of EV fleet load on the night of September 6, 2023. Plug-in charging peaks around 7:30 pm; timer and each-car-alone strategies spike to about 9 GW later at night; coordinated charging stays lower and avoids the evening."
            caption="The night of the September 6, 2023 emergency, replayed with one million EVs."
          />
          <Table caption="The five most stressed evenings of summer 2023 (net load), 1 million EVs" {...stressTable} />
          <p className="cs-note">
            A scenario, not a counterfactual: Texas had far fewer EVs in 2023, and the replay adds EV load on top of
            history without re-dispatching the grid. EIA data is hourly, so "7 pm" means the 7–8 pm hour.
          </p>
        </section>

        <section>
          <h2>For one car, the market is hard to beat</h2>
          <p>
            Before the fleet, I optimized a single car against a full year of 15-minute Dallas prices, trained on 2024
            and tested once on 2025. Day-ahead market prices beat a fixed off-peak schedule by 8.5%. A gradient-boosted
            forecaster added only 0.2 points more: by evening, the market has already priced in what can be known. That
            honest negative result is what pointed the project toward the fleet.
          </p>
          <Table caption="One car in Dallas, 2025 (30 kWh a night, wholesale prices)" {...singleCar} />
        </section>

        <section>
          <h2>How it's built</h2>
          <ul className="cs-list">
            <li>Python, NumPy and scikit-learn; real ERCOT prices, EIA demand, solar and wind data, cached per year.</li>
            <li>
              Each car's sub-problem is solved exactly with a bisection on one multiplier, vectorized over 20,000
              simulated cars; tests check every car gets its energy and the coordination converges.
            </li>
            <li>A command-line tool replays any night, year or stressed period: <code>ember fleet stress --year 2023</code>.</li>
            <li>
              The same repo has a Tesla Fleet API integration (charging-only, dry-run by default) and a satellite
              ground-station decoder written from scratch.
            </li>
          </ul>
          <p>
            Full method, caveats and raw per-night results:{' '}
            <a href={sources.fleet} target="_blank" rel="noreferrer">
              docs/FLEET.md
            </a>{' '}
            ·{' '}
            <a href={sources.repo} target="_blank" rel="noreferrer">
              github.com/Keen2640/ember-gs
            </a>
          </p>
        </section>
    </CaseShell>
  )
}
