import * as React from 'react'
import { DEFAULT_PALETTE, isPalette, type Palette } from './palettes'

export type Theme = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

export interface ThemeContextValue {
  /** What the user chose: light, dark, or follow the system. */
  theme: Theme
  /** What is actually applied right now. */
  resolvedTheme: ResolvedTheme
  isDark: boolean
  setTheme: (theme: Theme) => void
  /** Color palette, independent of light/dark. */
  palette: Palette
  setPalette: (palette: Palette) => void
}

export interface ThemeProviderProps {
  children: React.ReactNode
  defaultTheme?: Theme
  /** Keep in sync with getThemeInitScript(storageKey). */
  storageKey?: string
  /** The palette choice is stored under `${storageKey}-palette`. */
  defaultPalette?: Palette
}

const DARK_QUERY = '(prefers-color-scheme: dark)'
const ThemeContext = React.createContext<ThemeContextValue | undefined>(undefined)

function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark' || value === 'system'
}

function readStored(storageKey: string): Theme | null {
  try {
    const value = localStorage.getItem(storageKey)
    return isTheme(value) ? value : null
  } catch {
    return null
  }
}

function readStoredPalette(key: string): Palette | null {
  try {
    const value = localStorage.getItem(key)
    return isPalette(value) ? value : null
  } catch {
    return null
  }
}

function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Storage can be blocked (private mode). The choice still applies for this session.
  }
}

function resolve(theme: Theme): ResolvedTheme {
  if (theme !== 'system') return theme
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light'
}

export function ThemeProvider({
  children,
  defaultTheme = 'system',
  storageKey = 'app-theme',
  defaultPalette = DEFAULT_PALETTE,
}: ThemeProviderProps) {
  const paletteKey = `${storageKey}-palette`
  const [palette, setPaletteState] = React.useState<Palette>(
    () => readStoredPalette(paletteKey) ?? defaultPalette
  )
  const [theme, setThemeState] = React.useState<Theme>(
    () => readStored(storageKey) ?? defaultTheme
  )
  const [resolvedTheme, setResolvedTheme] = React.useState<ResolvedTheme>(() => resolve(theme))

  // A layout effect, so the new colors are in place before any child's useEffect reads
  // them (canvas charts read CSS variables after `palette` changes).
  React.useLayoutEffect(() => {
    const root = document.documentElement
    // The default palette has no attribute, so an app's own brand.css keeps applying.
    if (palette === DEFAULT_PALETTE) root.removeAttribute('data-palette')
    else root.setAttribute('data-palette', palette)
  }, [palette])

  React.useEffect(() => {
    const apply = () => {
      const next = resolve(theme)
      setResolvedTheme(next)
      const root = document.documentElement
      root.classList.toggle('dark', next === 'dark')
      root.style.colorScheme = next
    }

    apply()
    if (theme !== 'system') return

    const media = window.matchMedia(DARK_QUERY)
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])

  const setTheme = React.useCallback(
    (next: Theme) => {
      store(storageKey, next)
      setThemeState(next)
    },
    [storageKey]
  )

  const setPalette = React.useCallback(
    (next: Palette) => {
      store(paletteKey, next)
      setPaletteState(next)
    },
    [paletteKey]
  )

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolvedTheme,
      isDark: resolvedTheme === 'dark',
      setTheme,
      palette,
      setPalette,
    }),
    [theme, resolvedTheme, setTheme, palette, setPalette]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const context = React.useContext(ThemeContext)
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
