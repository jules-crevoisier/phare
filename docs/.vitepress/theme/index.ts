/**
 * Thème du site : le thème par défaut de VitePress, sans sa police Inter, habillé de
 * l'identité de Phare — la même famille que Colombe (papier, encre bleu nuit,
 * Newsreader et Instrument Sans auto-hébergées), avec le phare de papier plié.
 */
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme-without-fonts'

// Polices auto-hébergées (licence SIL OFL 1.1).
import '@fontsource-variable/instrument-sans'
import '@fontsource-variable/newsreader/opsz.css'
import '@fontsource-variable/newsreader/opsz-italic.css'

import './style.css'
import PhareLanding from './components/PhareLanding.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('PhareLanding', PhareLanding)
  }
} satisfies Theme
