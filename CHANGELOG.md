# Changelog

## [0.2.0] - 2026-12-06

All additive. With no palette chosen, apps look as they did in 0.1.0.

### Added
- Color palettes, independent of light and dark: Slate (default), Ocean, Forest, Ember, Violet, High contrast.
- `ThemeProvider`: `defaultPalette` prop. `useTheme`: `palette`, `setPalette`. Exports `PALETTES`, `DEFAULT_PALETTE`, `isPalette`, `Palette`.
- `getThemeInitScript` applies the saved palette before first paint and takes an optional default palette.
- Tokens: `success`, `warning` (with foregrounds), `chart-1` to `chart-8`, `seq-1` to `seq-7`, `div-1` to `div-7`.
- `npm run chart-colors`: color-blind and normal-vision separation of series colors, and scale ordering, in every palette and mode. Part of `tokens:check`.
- Storybook palette switcher; chart and scale swatches.
- Colors are generated from DTCG JSON (`npm run tokens:build`), with a CI check and a Figma drift check.

### Changed
- `npm run contrast` covers every palette and mode, plus the new status colors.

### Upgrade notes
- If you add a mock of `useTheme`'s return value, it now needs `palette` and `setPalette`.
- A named palette overrides an app's `brand.css` accent. The default palette keeps it.

## [0.1.0] - 2026-10-31

First version as a consumable library. Replaces the Next 12 scaffold.

### Added
- Vite library build (ESM, generated types) with `prepare` so a git tag installs a built package.
- `@noletorious/ui/styles.css`: one token source with light values in `@theme static` and dark overrides under `.dark`. Includes `popover` tokens and a base layer (border color, body colors, pointer cursor).
- `ThemeProvider`, `useTheme`, `getThemeInitScript`.
- `Button` (variants: default, destructive, outline, secondary, ghost, link; sizes: default, sm, lg, icon) and `cn`.
- `npm run contrast`: WCAG check of token pairs in both themes, with `--brand` to include an app's accent overrides.
- Storybook 8 on Vite with the a11y addon and a light/dark toolbar switch. Stories for `Button` and the color tokens. Telemetry is off.

### Removed
- Next 12 app, pages, rollup config, yarn lockfile, committed `storybook-static`, and the old demo `Button` (`label`/`primary` props). Nothing consumed it.

### Not yet
- Radius, spacing, and type scale tokens.
- `warning` and `success` color tokens (apps currently hardcode amber and emerald).
- Components beyond `Button`: Card, Dialog, DropdownMenu, ThemeToggle, BrandLogo, EngineSelector, AboutModal.
