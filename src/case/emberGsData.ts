// Every number on the ember-gs case study, with where it comes from in the ember-gs repo
// (github.com/Keen2640/ember-gs). Keep each value identical to its source.

export const sources = {
  fleet: 'https://github.com/Keen2640/ember-gs/blob/main/docs/FLEET.md',
  grid: 'https://github.com/Keen2640/ember-gs/blob/main/docs/GRID_DESIGN.md',
  repo: 'https://github.com/Keen2640/ember-gs',
  ercotEea: 'https://www.ercot.com/news/release/2023-09-06-ercot-has-initiated',
}

// docs/FLEET.md, "Result: full year 2025" (results/fleet_2025_1000000_k1.14.json)
export const headline = [
  { value: '45%', label: 'lower peak EV load', detail: 'coordinated vs. every car chasing the cheapest hours, 2025 average' },
  { value: '58%', label: 'smaller 15-minute jumps', detail: 'largest EV ramp, 2.67 vs. 6.40 GW' },
  { value: '364/364', label: 'nights it won', detail: 'lower EV peak than independent price-chasing on every night' },
  { value: '100%', label: 'of energy delivered', detail: 'every car fully charged by departure, every strategy' },
]

export type Row = { strategy: string; cells: string[]; highlight?: boolean }

// docs/FLEET.md, full-year table (averages per night; worst night in brackets)
export const yearTable: { head: string[]; rows: Row[] } = {
  head: ['Strategy', 'Peak EV load', 'Largest 15-min EV jump', 'Added to evening system peak', 'Cost of EV energy'],
  rows: [
    { strategy: 'Charge on plug-in', cells: ['5.02 GW', '0.55 GW', '+3.00 GW (worst +5.17)', '5.38 ¢/kWh'] },
    { strategy: 'Shared 11 pm timer', cells: ['9.16 GW', '8.94 GW', '+0.89 GW', '3.51 ¢/kWh'] },
    { strategy: 'Each car optimizes alone', cells: ['8.92 GW', '6.40 GW', '+0.66 GW', '3.23 ¢/kWh'] },
    { strategy: 'Coordinated', cells: ['4.93 GW', '2.67 GW', '+0.49 GW', '3.04 ¢/kWh'], highlight: true },
  ],
}

// docs/FLEET.md, "Stress test: the summer 2023 emergencies" (results/fleet_stress_2023_1000000_k1.85.json)
export const stressTable: { head: string[]; rows: Row[] } = {
  head: ['Evening (2023)', 'Net-load peak', 'EV load then: plug-in', 'coordinated', 'EV cost: plug-in', 'coordinated'],
  rows: [
    { strategy: 'Aug 25', cells: ['70.4 GW, 7 pm', '4.68 GW', '0.07 GW', '211 ¢/kWh', '6.4 ¢/kWh'] },
    { strategy: 'Sep 6 (emergency)', cells: ['70.2 GW, 7 pm', '4.71 GW', '0.07 GW', '204 ¢/kWh', '5.8 ¢/kWh'], highlight: true },
    { strategy: 'Aug 17', cells: ['69.9 GW, 7 pm', '4.71 GW', '0.06 GW', '253 ¢/kWh', '6.8 ¢/kWh'] },
    { strategy: 'Sep 7', cells: ['69.2 GW, 7 pm', '4.72 GW', '0.07 GW', '129 ¢/kWh', '4.0 ¢/kWh'] },
    { strategy: 'Aug 24', cells: ['69.1 GW, 7 pm', '4.72 GW', '0.07 GW', '121 ¢/kWh', '5.1 ¢/kWh'] },
  ],
}

// README.md / docs/GRID_DESIGN.md: one car, Dallas (LZ_NORTH), 2025, trained on 2024, tested once on 2025
export const singleCar: { head: string[]; rows: Row[] } = {
  head: ['Strategy', 'Cost for the year', 'vs. off-peak schedule'],
  rows: [
    { strategy: 'Charge on plug-in', cells: ['$701.87', '110% more'] },
    { strategy: 'Fixed off-peak (11 pm)', cells: ['$334.72', 'baseline'] },
    { strategy: 'Day-ahead market prices', cells: ['$306.17', '8.5% less'], highlight: true },
    { strategy: 'Gradient-boosted forecast', cells: ['$305.69', '8.7% less'] },
    { strategy: 'Perfect foresight (ceiling)', cells: ['$272.55', '18.6% less'] },
  ],
}
