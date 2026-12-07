# @noletorious/ui

Shared design system for the single-purpose apps: design tokens, a theme provider, and components. React 18, Tailwind CSS v4, built with Vite.

## What is in it

- **Tokens** (`@noletorious/ui/styles.css`): color variables for six palettes in light and dark, chart color scales, base styles. One file, one source of truth.
- **Theme**: `ThemeProvider`, `useTheme`, and `getThemeInitScript` (no light/dark flash on load).
- **Components**: `Button`. More are extracted from the apps over time.
- **Utility**: `cn` (clsx plus tailwind-merge).

The library makes no network requests: no web fonts, no analytics, no remote images.

## Use it in an app

Install by exact tag. Never track `main`.

```bash
npm install github:noletorious/noletorious-ui#v0.2.0
```

The package is built on install (`prepare` script), so the first install takes a few seconds longer.

App CSS (`src/index.css`):

```css
@import "tailwindcss";
@import "@noletorious/ui/styles.css";
@import "./brand.css";
@source "../node_modules/@noletorious/ui/dist";
```

Keep every `@import` before `@source`. CSS requires imports first, and a `@source` line in the middle triggers a build warning.

`@source` is required with the PostCSS plugin (`@tailwindcss/postcss`). Without it Tailwind does not scan `node_modules` and the library components render unstyled. The Vite plugin (`@tailwindcss/vite`) picks them up on its own, but keeping the line does no harm.

Theme, in `main.tsx`:

```tsx
import { ThemeProvider, Button } from '@noletorious/ui'

<ThemeProvider defaultTheme="system" storageKey="app-theme">
  <App />
</ThemeProvider>
```

No-flash script, inline in `index.html` `<head>`. Use the same storage key as `ThemeProvider`:

```html
<script>
  (function () {
    try {
      var stored = localStorage.getItem('app-theme') || 'system'
      var dark = stored === 'dark' || (stored === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
      document.documentElement.classList.toggle('dark', dark)
      document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
    } catch (e) {}
  })()
</script>
```

`getThemeInitScript(storageKey)` returns the same code as a string, for a Vite `transformIndexHtml` hook or a server-rendered page.

## Palettes

A palette changes neutrals, accent and chart colors. It is separate from light and dark.

```tsx
const { palette, setPalette } = useTheme()

PALETTES.map(({ id, label }) => (
  <button key={id} onClick={() => setPalette(id)} aria-pressed={palette === id}>{label}</button>
))
```

Set a default with `<ThemeProvider defaultPalette="ocean">` and pass the same id to `getThemeInitScript(storageKey, 'ocean')`. The choice is stored under `${storageKey}-palette`. An inline script that only handles `dark` needs replacing with the output of `getThemeInitScript`, or a saved palette flashes in after load.

Chart colors are tokens: `chart-1` to `chart-8` (use in order, do not cycle), `seq-1` to `seq-7` (magnitude), `div-1` to `div-7` (two directions around a midpoint). Canvas charts read them with `getComputedStyle`; a `useEffect` keyed on `palette` and `resolvedTheme` sees the new values. In some palettes a few light-mode series colors are below 3:1 on a card, so give charts direct labels or a table. Scatter plots and maps should use at most three series colors.

To add a palette: add `tokens/palettes/<id>/light.json` and `dark.json` (same token names in both), add it to `src/theme/palettes.ts`, then run `npm run tokens:build`, `npm run contrast` and `npm run chart-colors`.

## App accent (`brand.css`)

Apps share the neutrals, radius, type, and component shapes. Each app sets its own accent for the default palette (a named palette brings its own). Define every token twice, once for light and once for dark, and import the file after the library styles:

```css
/* src/brand.css */
@theme static {
  --color-primary: hsl(160 84% 30%);
  --color-primary-foreground: hsl(0 0% 100%);
  --color-accent: hsl(160 84% 30%);
  --color-accent-foreground: hsl(0 0% 100%);
  --color-ring: hsl(160 84% 30%);
}
.dark {
  --color-primary: hsl(160 70% 50%);
  --color-primary-foreground: hsl(160 90% 8%);
  --color-accent: hsl(160 70% 50%);
  --color-accent-foreground: hsl(160 90% 8%);
  --color-ring: hsl(160 70% 50%);
}
```

Check the accents before shipping:

```bash
npm run contrast -- --brand ../path/to/app/src/brand.css
```

Do not add new token names in an app. If an app needs a new semantic color, add it here first.

## Develop

```bash
npm install
npm run storybook      # http://localhost:6006, light/dark and palette switches in the toolbar
npm run type-check
npm run contrast       # WCAG check of the token pairs, every palette and mode
npm run chart-colors   # chart color separation and scale order
npm run build          # dist/ (also runs on install via "prepare")
```

Every change goes through: stories in both themes, `npm run contrast`, `npm run type-check`, `npm run build`. See `docs/ui-workflow.md` in SP (the `single-purpose` repo) for the full release and rollout flow.

## Versions

Semver tags. Patch for visual fixes, minor for new components or tokens, major for renamed or removed tokens, props, or components. See [CHANGELOG.md](CHANGELOG.md).
