// Read color tokens out of CSS and resolve them per palette and mode. Used by the check scripts.
import { readFileSync } from 'node:fs'

function declarations(block) {
  const out = {}
  for (const match of block.matchAll(/--color-([a-z0-9-]+)\s*:\s*([^;]+);/g)) {
    out[match[1]] = match[2].trim()
  }
  return out
}

/** Split CSS into light, dark, and per-palette declarations, matching whole selectors. */
export function parseTokens(css) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const result = { light: {}, dark: {}, palettes: {} }
  for (const [, rawSelector, body] of clean.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = rawSelector.split(';').pop().trim()
    const palette = selector.match(/^\[data-palette="([a-z-]+)"\](\.dark)?$/)
    if (palette) {
      const entry = (result.palettes[palette[1]] ??= { light: {}, dark: {} })
      Object.assign(entry[palette[2] ? 'dark' : 'light'], declarations(body))
    } else if (/^(@theme(\s+static)?|:root)$/.test(selector)) {
      Object.assign(result.light, declarations(body))
    } else if (selector === '.dark') {
      Object.assign(result.dark, declarations(body))
    }
  }
  return result
}

/**
 * Every palette and mode as a flat token map. App `brand.css` files override the default
 * palette only: a named palette's selectors outrank them.
 */
export function resolveThemes(brandFiles = []) {
  const library = parseTokens(
    readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8')
  )
  const brands = brandFiles.map((file) => parseTokens(readFileSync(file, 'utf8')))
  const layer = (...maps) => Object.assign({}, ...maps)

  const light = layer(library.light, ...brands.map((b) => b.light))
  const dark = layer(light, library.dark, ...brands.map((b) => b.dark))
  const themes = [
    { palette: 'slate', mode: 'light', tokens: light },
    { palette: 'slate', mode: 'dark', tokens: dark },
  ]
  for (const [palette, entry] of Object.entries(library.palettes)) {
    themes.push({ palette, mode: 'light', tokens: layer(light, entry.light) })
    themes.push({ palette, mode: 'dark', tokens: layer(dark, entry.dark) })
  }
  return themes
}

export function hslToRgb(value) {
  const m = value.match(/^hsl\(\s*([\d.]+)\s+([\d.]+)%\s+([\d.]+)%\s*\)$/)
  if (!m) throw new Error(`Unsupported color "${value}". Use hsl(H S% L%).`)
  const h = Number(m[1]) / 360
  const s = Number(m[2]) / 100
  const l = Number(m[3]) / 100
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  const channel = (t) => {
    if (t < 0) t += 1
    if (t > 1) t -= 1
    if (t < 1 / 6) return p + (q - p) * 6 * t
    if (t < 1 / 2) return q
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
    return p
  }
  return [channel(h + 1 / 3), channel(h), channel(h - 1 / 3)]
}

export const linearize = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)

export function contrastRatio(a, b) {
  const luminance = (value) => {
    const [r, g, bl] = hslToRgb(value).map(linearize)
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [la, lb] = [luminance(a), luminance(b)]
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}
