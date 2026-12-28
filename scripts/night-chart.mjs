// Draws public/projects/ember-gs/night.svg, the small chart on the homepage. It is the ember-gs repo's own
// chart (docs/img/fleet_night.svg, kept here as fleet_night.svg) with three of the four lines and text big
// enough to read on a phone. The lines are read from that file, so the two can't disagree.
//   node scripts/night-chart.mjs
import { readFileSync, writeFileSync } from 'node:fs'

const dir = new URL('../public/projects/ember-gs/', import.meta.url)
const source = readFileSync(new URL('fleet_night.svg', dir), 'utf8')

// Where the source chart puts 0 and 10 GW, and the first and last hour
const S = { x0: 64, x1: 660, y0: 384, y10: 70 }
const W = 480, H = 330
const P = { l: 34, r: 12, t: 34, b: 34 }
const x = (sx) => P.l + ((sx - S.x0) / (S.x1 - S.x0)) * (W - P.l - P.r)
const y = (gw) => H - P.b - (gw / 10) * (H - P.t - P.b)
const gwOf = (sy) => ((S.y0 - sy) / (S.y0 - S.y10)) * 10

const line = (color) => {
  const points = source.match(new RegExp(`<polyline points="([^"]+)"[^>]*stroke="${color}"`))[1]
  return points.split(' ').map((p) => p.split(',').map(Number)).map(([sx, sy]) => [x(sx), gwOf(sy)])
}
const LINES = [
  { name: 'Charge on plug-in', from: '#257de0', color: '#767676', width: 2 },
  { name: 'Each car on its own', from: '#00b894', color: '#c2410c', width: 2.5 },
  { name: 'Coordinated', from: '#f2a600', color: '#1b4b9b', width: 2.5 },
].map((l) => ({ ...l, pts: line(l.from) }))
for (const l of LINES) console.log(l.name.padEnd(20), 'peak', Math.max(...l.pts.map((p) => p[1])).toFixed(1), 'GW')

const LABELS = [
  { text: 'On plug-in', at: [150, 5.45], color: '#666666' },
  { text: 'Each car on its own', at: [288, 9.3], color: '#c2410c', end: true },
  { text: 'Coordinated', at: [352, 5.6], color: '#1b4b9b' },
]
const HOURS = [['3 pm', 0], ['7 pm', 4], ['11 pm', 8], ['3 am', 12], ['7 am', 16]]
const hourX = (h) => x(S.x0 + h * 30.18)
const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="15">
<rect width="${W}" height="${H}" fill="#fff"/>
<text x="8" y="19" fill="#595959">Charging load (GW)</text>
${[0, 2, 4, 6, 8, 10].map((g) => `<line x1="${P.l}" x2="${W - P.r}" y1="${y(g).toFixed(1)}" y2="${y(g).toFixed(1)}" stroke="${g ? '#e4e4e4' : '#595959'}"/><text x="${P.l - 8}" y="${(y(g) + 5).toFixed(1)}" fill="#595959" text-anchor="end">${g}</text>`).join('\n')}
${HOURS.map(([t, h]) => `<text x="${hourX(h).toFixed(1)}" y="${H - 11}" fill="#595959" text-anchor="${h ? 'middle' : 'start'}">${t}</text>`).join('\n')}
${LINES.map((l) => `<polyline fill="none" stroke="${l.color}" stroke-width="${l.width}" stroke-linejoin="round" points="${l.pts.map(([px, gw]) => `${px.toFixed(1)},${y(gw).toFixed(1)}`).join(' ')}"/>`).join('\n')}
${LABELS.map((l) => `<text x="${l.at[0]}" y="${y(l.at[1]).toFixed(1)}" fill="${l.color}" font-weight="700" text-anchor="${l.end ? 'end' : 'start'}">${l.text}</text>`).join('\n')}
</svg>
`
writeFileSync(new URL('night.svg', dir), out)
