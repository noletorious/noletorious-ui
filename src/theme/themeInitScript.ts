import { DEFAULT_PALETTE, PALETTES } from './palettes'

/**
 * Returns a tiny script body that sets the `dark` class before first paint, so there is
 * no light/dark flash on load. Put it in an inline <script> in the app's index.html (or
 * inject it with a Vite `transformIndexHtml` hook). Use the same storage key as ThemeProvider,
 * and the same default palette if you set one.
 */
export function getThemeInitScript(
  storageKey = 'app-theme',
  defaultPalette: string = DEFAULT_PALETTE
): string {
  const key = JSON.stringify(storageKey)
  const paletteKey = JSON.stringify(`${storageKey}-palette`)
  const named = JSON.stringify(PALETTES.map((p) => p.id).filter((id) => id !== DEFAULT_PALETTE))
  const known = JSON.stringify(PALETTES.map((p) => p.id))
  return `(function () {
  try {
    var stored = localStorage.getItem(${key}) || 'system';
    var dark = stored === 'dark' || (stored === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    var root = document.documentElement;
    root.classList.toggle('dark', dark);
    root.style.colorScheme = dark ? 'dark' : 'light';
    var palette = localStorage.getItem(${paletteKey});
    if (${known}.indexOf(palette) < 0) palette = ${JSON.stringify(defaultPalette)};
    if (${named}.indexOf(palette) >= 0) root.setAttribute('data-palette', palette);
  } catch (e) {}
})();`
}
