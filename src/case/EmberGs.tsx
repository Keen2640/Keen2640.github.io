import { headline, singleCar, sources, stressTable, yearTable, type Row } from './emberGsData'

const BASE = import.meta.env.BASE_URL

function Table({ caption, head, rows }: { caption: string; head: string[]; rows: Row[] }) {
  return (
    <div className="cs-table-wrap" role="region" aria-label={caption} tabIndex={0}>
      <table className="cs-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.strategy} className={r.highlight ? 'is-hl' : undefined}>
              <th scope="row">{r.strategy}</th>
              {r.cells.map((c, i) => (
                <td key={i}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Figure({ src, alt, caption }: { src: string; alt: string; caption: string }) {
  return (
    <figure className="cs-figure">
      <div className="cs-figure-paper">
        <img src={`${BASE}projects/ember-gs/${src}`} alt={alt} width={860} height={440} loading="lazy" decoding="async" />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

export default function EmberGs() {
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="cs-top">
        <a className="cs-back" href={BASE}>
          ← Aniketh Sriramoju
        </a>
        <a className="cs-code" href={sources.repo} target="_blank" rel="noreferrer">
          Code on GitHub
        </a>
      </header>
      <main id="content" className="cs">
        <p className="cs-kicker">Case study · ember-gs</p>
        <h1>A million EVs, one grid: the herding problem</h1>
        <p className="cs-lede">
          Charging an electric car when power is cheap saves its owner money. But if a million cars follow the same
          cheap hours, they create a new spike on the grid. I simulated a million EVs on real Texas (ERCOT) nights and
          compared four ways to charge them, including a decentralized coordination algorithm.
        </p>

        <ul className="cs-stats" aria-label="Headline results">
          {headline.map((h) => (
            <li key={h.label}>
              <span className="cs-stat-v">{h.value}</span>
              <span className="cs-stat-l">{h.label}</span>
              <span className="cs-stat-d">{h.detail}</span>
            </li>
          ))}
        </ul>

        <section>
          <h2>The problem</h2>
          <p>
            Texas runs its own grid. Wholesale prices swing from below zero to thousands of dollars per megawatt-hour
            within a day. Today most EVs charge the moment they're plugged in, right at the evening peak. "Smart"
            charging moves that load to cheap hours, but if every car uses the same timer or the same price signal,
            they all switch on in the same 15 minutes.
          </p>
          <Figure
            src="fleet_night.svg"
            alt="Line chart of EV fleet load over the night of August 12, 2025. Charging on plug-in peaks at 5 GW around 7:30 pm; a shared 11 pm timer jumps to 9.2 GW at 11 pm; each car optimizing alone spikes to 9.1 GW around 3 am; coordinated charging stays near 5.2 GW."
            caption="One real night (August 12, 2025), one million simulated EVs on real ERCOT demand and prices. Every strategy fully charges every car by morning."
          />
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
          <Figure
            src="fleet_year_2025.svg"
            alt="Bar charts of 2025 averages per night: peak EV load 5.02, 9.16, 8.92 and 4.93 GW; largest 15-minute jump 0.55, 8.94, 6.40 and 2.67 GW; added to the evening system peak 3.00, 0.89, 0.66 and 0.49 GW; cost 5.38, 3.51, 3.23 and 3.04 cents per kWh, for plug-in, timer, each-car-alone and coordinated charging."
            caption="Averages over 364 nights of 2025. Coordination cut the EV peak 45% and the worst jump 58% versus every car optimizing alone, and was also the cheapest."
          />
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
      </main>
    </>
  )
}
