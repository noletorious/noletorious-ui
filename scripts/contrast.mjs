#!/usr/bin/env node
// WCAG 2.1 contrast check for the design tokens, every palette in light and dark.
//
//   npm run contrast                         check the library tokens
//   npm run contrast -- --brand ../app/src/brand.css   also apply an app's accent overrides (default palette)
//
// Text pairs need 4.5:1. UI boundaries (input border, focus ring) need 3:1.
// Exits 1 if any pair fails.
import { contrastRatio, resolveThemes } from './lib/tokens.mjs'

const args = process.argv.slice(2)
const brandFiles = []
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--brand' && args[i + 1]) brandFiles.push(args[++i])
}

const TEXT = 4.5
const UI = 3.0

// [foreground token, background token, minimum ratio, label]
const PAIRS = [
  ['foreground', 'background', TEXT, 'text on page'],
  ['foreground', 'card', TEXT, 'text on card'],
  ['card-foreground', 'card', TEXT, 'card text'],
  ['popover-foreground', 'popover', TEXT, 'menu text'],
  ['muted-foreground', 'background', TEXT, 'muted text on page'],
  ['muted-foreground', 'card', TEXT, 'muted text on card'],
  ['muted-foreground', 'muted', TEXT, 'muted text on muted'],
  ['primary-foreground', 'primary', TEXT, 'primary button text'],
  ['secondary-foreground', 'secondary', TEXT, 'secondary button text'],
  ['accent-foreground', 'accent', TEXT, 'accent text'],
  ['destructive-foreground', 'destructive', TEXT, 'destructive text'],
  ['primary', 'background', TEXT, 'link text'],
  ['input', 'background', UI, 'input border on page'],
  ['input', 'card', UI, 'input border on card'],
  ['ring', 'background', UI, 'focus ring on page'],
  ['ring', 'card', UI, 'focus ring on card'],
  ['success', 'card', TEXT, 'success text on card'],
  ['success-foreground', 'success', TEXT, 'success badge text'],
  ['warning-foreground', 'warning', TEXT, 'warning badge text'],
]

let failures = 0
for (const { palette, mode, tokens } of resolveThemes(brandFiles)) {
  console.log(`\n${palette.toUpperCase()} ${mode.toUpperCase()}`)
  for (const [fg, bg, min, label] of PAIRS) {
    if (!tokens[fg] || !tokens[bg]) {
      console.log(`  ??  ${label.padEnd(24)} missing token ${!tokens[fg] ? fg : bg}`)
      failures++
      continue
    }
    const r = contrastRatio(tokens[fg], tokens[bg])
    const ok = r >= min
    if (!ok) failures++
    console.log(
      `  ${ok ? 'ok' : 'FAIL'}  ${label.padEnd(24)} ${r.toFixed(2).padStart(5)}:1  (needs ${min}:1)  ${fg} on ${bg}`
    )
  }
}

console.log(failures ? `\n${failures} failing pair(s).` : '\nAll pairs pass.')
process.exit(failures ? 1 : 0)
