/**
 * Color palettes. `slate` is the default and has no token folder: it is tokens/light.json,
 * tokens/dark.json and tokens/data/. Every other id needs tokens/palettes/<id>/{light,dark}.json.
 * `npm run tokens:build` fails if this list and the folders disagree.
 */
export const PALETTES = [
  { id: 'slate', label: 'Slate' },
  { id: 'ocean', label: 'Ocean' },
  { id: 'forest', label: 'Forest' },
  { id: 'ember', label: 'Ember' },
  { id: 'violet', label: 'Violet' },
  { id: 'contrast', label: 'High contrast' },
] as const

export type Palette = (typeof PALETTES)[number]['id']

export const DEFAULT_PALETTE: Palette = 'slate'

export function isPalette(value: unknown): value is Palette {
  return PALETTES.some((palette) => palette.id === value)
}
