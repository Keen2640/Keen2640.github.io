// The ember-gs chart: load from a million simulated cars, every 15 minutes from 3 pm, August 12, 2025.
// Values come from ember-gs's own results (docs/FLEET.md and fleet_night.svg in Keen2640/ember-gs).
{
  const plans = {
    plug: { note: 'Most people plug in after work, so the load peaks in the evening, when the grid is already busy.', gw: [0.04, 0.07, 0.1, 0.16, 0.24, 0.36, 0.53, 0.76, 1.09, 1.48, 1.95, 2.48, 3.0, 3.53, 3.98, 4.38, 4.63, 4.86, 4.99, 5.02, 4.88, 4.64, 4.31, 3.97, 3.59, 3.2, 2.82, 2.46, 2.14, 1.87, 1.63, 1.42, 1.22, 1.04, 0.9, 0.78, 0.7, 0.62, 0.55, 0.49, 0.45, 0.39, 0.36, 0.33, 0.3, 0.28, 0.26, 0.24, 0.22, 0.21, 0.19, 0.18, 0.17, 0.16, 0.15, 0.14, 0.14, 0.13, 0.12, 0.12, 0.11, 0.1, 0.09, 0.07, 0.06, 0.04, 0.03, 0.02, 0.01, 0.01, 0.0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
    timer: { note: 'Everyone sets the same off-peak timer, and a million cars switch on at the same minute.', gw: [0, 0, 0, 0, 0.0, 0.0, 0.01, 0.01, 0.01, 0.02, 0.02, 0.03, 0.04, 0.04, 0.05, 0.06, 0.07, 0.08, 0.09, 0.1, 0.11, 0.11, 0.12, 0.13, 0.14, 0.15, 0.16, 0.17, 0.18, 0.19, 0.2, 0.22, 9.15, 9.11, 8.84, 8.26, 7.46, 6.58, 5.69, 4.85, 4.17, 3.56, 3.02, 2.56, 2.19, 1.88, 1.6, 1.38, 1.19, 1.03, 0.9, 0.79, 0.7, 0.62, 0.55, 0.5, 0.45, 0.4, 0.36, 0.32, 0.29, 0.26, 0.22, 0.18, 0.14, 0.11, 0.07, 0.04, 0.03, 0.01, 0.01, 0.0, 0, 0, 0, 0, 0, 0, 0, 0] },
    alone: { note: 'Every car reads the same prices and picks the same hours, so they make a new peak together.', gw: [0, 0, 0.0, 0.0, 0.01, 0.01, 0.01, 0.02, 0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08, 0.09, 0.08, 0.08, 0.09, 0.1, 0.1, 0.1, 0.1, 0.1, 0.14, 0.14, 0.13, 0.13, 0.22, 0.2, 0.18, 0.18, 0.3, 0.28, 0.25, 0.23, 0.6, 0.53, 0.48, 0.43, 1.76, 1.5, 1.28, 1.12, 7.25, 6.38, 5.5, 4.69, 9.09, 8.99, 8.66, 8.05, 4.02, 3.44, 2.92, 2.48, 0.97, 0.84, 0.74, 0.64, 0.36, 0.31, 0.26, 0.21, 1.19, 0.77, 0.45, 0.24, 1.12, 0.62, 0.29, 0.13, 0.07, 0.03, 0.01, 0.0, 0.0, 0, 0, 0] },
    together: { note: "The cars react to each other's plans and spread out. Every car is still full by morning.", gw: [0, 0, 0.0, 0.0, 0.01, 0.01, 0.01, 0.02, 0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08, 0.09, 0.08, 0.08, 0.09, 0.1, 0.1, 0.1, 0.1, 0.1, 0.14, 0.14, 0.13, 0.13, 0.21, 0.2, 0.19, 0.18, 0.29, 0.27, 0.25, 0.24, 0.99, 0.99, 0.99, 0.99, 2.32, 2.32, 2.32, 2.32, 3.78, 3.78, 3.78, 3.78, 5.21, 5.21, 5.21, 5.21, 3.55, 3.55, 3.55, 3.55, 2.04, 2.04, 2.04, 2.04, 0.82, 0.82, 0.82, 0.82, 3.42, 3.42, 2.68, 1.78, 1.1, 0.61, 0.3, 0.15, 0.07, 0.03, 0.01, 0.0, 0.0, 0, 0, 0] },
  }
  const svg = document.querySelector('#night'), note = document.querySelector('#night-note')
  const W = 720, H = 400, L = 34, B = 34, T = 34, n = plans.alone.gw.length
  const x = (i) => L + (i / (n - 1)) * (W - L - 6), y = (v) => H - B - (v / 10) * (H - B - T)
  const line = (gw) => gw.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('')
  const show = (key) => {
    const { gw, note: words } = plans[key]
    const peak = Math.max(...gw), at = gw.indexOf(peak), min = (15 * 60 + at * 15) % 1440, h = Math.floor(min / 60)
    const time = `${h % 12 || 12}:${String(min % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
    const grid = [0, 2, 4, 6, 8, 10].map((v) => `<path class="grid" d="M${L} ${y(v)}H${W - 6}"/><text x="${L - 8}" y="${y(v) + 5}" text-anchor="end">${v}</text>`).join('')
    const hours = [['3 pm', 0], ['7 pm', 16], ['11 pm', 32], ['3 am', 48], ['7 am', 64]].map(([t, i]) => `<text x="${x(i)}" y="${H - 8}" text-anchor="${i ? 'middle' : 'start'}">${t}</text>`).join('')
    const rest = Object.keys(plans).filter((k) => k !== key).map((k) => `<path class="other" d="${line(plans[k].gw)}"/>`).join('')
    const left = x(at) > W * 0.6
    svg.innerHTML = `${grid}${hours}${rest}<path class="fill" d="${line(gw)}L${x(n - 1)} ${y(0)}L${x(0)} ${y(0)}Z"/><text class="peak" x="${x(at) + (left ? -10 : 10)}" y="${y(peak) - 8}" text-anchor="${left ? 'end' : 'start'}">${peak.toFixed(1)} GW at ${time}</text>`
    svg.setAttribute('aria-label', `Charging load over one night. Peak ${peak.toFixed(1)} gigawatts at ${time}.`)
    note.textContent = words
  }
  const picks = document.querySelectorAll('[name=plan]')
  for (const p of picks) p.addEventListener('change', () => show(p.value))
  show([...picks].find((p) => p.checked).value)
}
