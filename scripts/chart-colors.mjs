#!/usr/bin/env node
// Check the chart color tokens in every palette and mode.
//
//   npm run chart-colors
//
// Series (chart-1..8), neighbours in order, as drawn in stacks, bars and lines:
//   - color-blind separation: OKLab distance x100 >= 8 under protan and deutan simulation
//     (Machado, Oliveira and Fernandes 2009, severity 1.0)
//   - normal vision separation >= 15
// Scales: seq-1..7 moves steadily away from the surface; div-1..7 does so from its midpoint.
// Contrast of a series color against the card below 3:1 is a warning (charts then need
// direct labels or a table), and a failure in the `contrast` palette.
// Scatter plots and maps compare every pair, not only neighbours: use at most 3 series there.
import { contrastRatio, hslToRgb, linearize, resolveThemes } from './lib/tokens.mjs'

const SIM = {
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
}

function oklab([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

function distance(a, b, kind) {
  const see = (value) => {
    const rgb = hslToRgb(value).map(linearize)
    if (!kind) return oklab(rgb)
    return oklab(SIM[kind].map((row) => Math.max(0, Math.min(1, row[0] * rgb[0] + row[1] * rgb[1] + row[2] * rgb[2]))))
  }
  const [x, y] = [see(a), see(b)]
  return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2])
}

const lightness = (value) => oklab(hslToRgb(value).map(linearize))[0]
const rising = (values) => values.every((v, i) => i === 0 || v > values[i - 1])

let failures = 0
for (const { palette, mode, tokens } of resolveThemes()) {
  const get = (prefix, count) =>
    Array.from({ length: count }, (_, i) => {
      const value = tokens[`${prefix}-${i + 1}`]
      if (!value) throw new Error(`${palette} ${mode}: missing token ${prefix}-${i + 1}`)
      return value
    })
  const series = get('chart', 8)
  const pairs = series.slice(1).map((color, i) => [series[i], color])
  const cvd = Math.min(...pairs.flatMap(([a, b]) => [distance(a, b, 'protan'), distance(a, b, 'deutan')]))
  const normal = Math.min(...pairs.map(([a, b]) => distance(a, b)))
  const faint = series.map((c, i) => [i + 1, contrastRatio(c, tokens.card)]).filter(([, r]) => r < 3)

  // Distance from the surface: darker in light mode, lighter in dark mode.
  const away = (value) => (mode === 'light' ? -lightness(value) : lightness(value))
  const seqOk = rising(get('seq', 7).map(away))
  const div = get('div', 7).map(away)
  const divOk = rising(div.slice(3)) && rising(div.slice(0, 4).reverse())

  const problems = []
  if (cvd < 8) problems.push(`color-blind separation ${cvd.toFixed(1)} < 8`)
  if (normal < 15) problems.push(`normal separation ${normal.toFixed(1)} < 15`)
  if (!seqOk) problems.push('sequential scale is not monotonic')
  if (!divOk) problems.push('diverging scale does not move away from its midpoint')
  if (palette === 'contrast' && faint.length) problems.push('series below 3:1 on card')
  failures += problems.length

  const warn = faint.length && palette !== 'contrast'
    ? `  (warn: below 3:1 on card: ${faint.map(([n, r]) => `chart-${n} ${r.toFixed(2)}`).join(', ')})`
    : ''
  console.log(
    `${problems.length ? 'FAIL' : 'ok  '}  ${`${palette} ${mode}`.padEnd(15)} cvd ${cvd.toFixed(1).padStart(5)}  normal ${normal.toFixed(1).padStart(5)}${warn}`
  )
  for (const problem of problems) console.log(`        ${problem}`)
}

console.log(failures ? `\n${failures} problem(s).` : '\nAll chart colors pass.')
process.exit(failures ? 1 : 0)
