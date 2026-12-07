import type { Preview } from '@storybook/react'
import { withThemeByClassName } from '@storybook/addon-themes'
import { PALETTES } from '../src/theme/palettes'
import './preview.css'

const preview: Preview = {
  // Toolbar switch for the color palette, independent of light/dark.
  globalTypes: {
    palette: {
      description: 'Color palette',
      toolbar: {
        title: 'Palette',
        icon: 'paintbrush',
        items: PALETTES.map(({ id, label }) => ({ value: id, title: label })),
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { palette: 'slate' },
  parameters: {
    layout: 'centered',
    controls: { matchers: { color: /(background|color)$/i } },
  },
  decorators: [
    // Toolbar switch: review every story in light and dark.
    withThemeByClassName({
      themes: { light: '', dark: 'dark' },
      defaultTheme: 'light',
    }),
    (Story, context) => {
      const root = document.documentElement
      if (context.globals.palette === 'slate') root.removeAttribute('data-palette')
      else root.setAttribute('data-palette', context.globals.palette)
      return Story()
    },
  ],
}

export default preview
