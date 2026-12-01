/**
 * Thème du site : le thème par défaut de VitePress, sans sa police Inter,
 * habillé de l'identité de Prisme et de la police Atkinson Hyperlegible
 * (dessinée pour les personnes malvoyantes, auto-hébergée).
 */
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme-without-fonts'

import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/400-italic.css'
import '@fontsource/atkinson-hyperlegible/700.css'

import './style.css'
import PrismeLanding from './components/PrismeLanding.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('PrismeLanding', PrismeLanding)
  }
} satisfies Theme
