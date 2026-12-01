import { defineConfig } from 'vitepress'
import type { HeadConfig } from 'vitepress'

/**
 * Site public de Prisme : page de présentation + documentation.
 * Publié sur GitHub Pages, sous /prisme/ (modifiable avec PRISME_BASE).
 *
 * Aucune ressource externe : police auto-hébergée (Atkinson Hyperlegible, SIL OFL),
 * pas de statistiques. Le widget lui-même est chargé sur chaque page, pour l'essayer.
 */

const base = (process.env.PRISME_BASE ?? '/prisme/').replace(/\/?$/, '/')
const repoUrl = 'https://github.com/jules-crevoisier/prisme'

const head: HeadConfig[] = [
  ['link', { rel: 'icon', href: `${base}favicon.svg`, type: 'image/svg+xml' }],
  ['meta', { name: 'theme-color', content: '#f5eedf', media: '(prefers-color-scheme: light)' }],
  ['meta', { name: 'theme-color', content: '#121828', media: '(prefers-color-scheme: dark)' }],
  ['meta', { property: 'og:type', content: 'website' }],
  ['meta', { property: 'og:locale', content: 'fr_FR' }],
  ['meta', { property: 'og:site_name', content: 'Prisme' }],
  // Le widget, sur toutes les pages : la documentation sert aussi de démonstration.
  ['script', {
    src: `${base}dist/prisme.js`,
    defer: '',
    'data-asw-statement': `${base}guide/accessibilite`,
    'data-asw-lang': 'fr'
  }]
]

export default defineConfig({
  lang: 'fr-FR',
  title: 'Prisme',
  titleTemplate: ':title · Prisme',
  description: "Widget d'accessibilité libre, léger et conforme WCAG 2.2 AA, à ajouter en une ligne sur n'importe quel site.",
  base,
  cleanUrls: true,
  useWebFonts: false,
  lastUpdated: true,
  head,

  markdown: {
    theme: { light: 'github-light-default', dark: 'github-dark-default' },
    codeCopyButtonTitle: 'Copier le code',
    container: {
      infoLabel: 'Information',
      noteLabel: 'Note',
      tipLabel: 'Conseil',
      warningLabel: 'Attention',
      dangerLabel: 'Danger',
      detailsLabel: 'Détails',
      importantLabel: 'Important',
      cautionLabel: 'Prudence'
    }
  },

  themeConfig: {
    logo: { src: '/logo.svg', alt: '' },
    siteTitle: 'Prisme',

    nav: [
      { text: 'Guide', link: '/guide/', activeMatch: '^/guide/' },
      { text: 'Configuration', link: '/guide/configuration' },
      { text: 'Démo', link: `${base}demo/index.html`, target: '_self' },
      { text: 'Contribuer', link: '/contribuer' }
    ],

    sidebar: {
      '/guide/': [
        {
          text: 'Démarrer',
          items: [
            { text: 'Présentation', link: '/guide/' },
            { text: 'Installation', link: '/guide/installation' },
            { text: 'Configuration', link: '/guide/configuration' }
          ]
        },
        {
          text: 'Fonctions',
          items: [
            { text: 'Outils et profils', link: '/guide/fonctions' },
            { text: 'Traduction de la page', link: '/guide/traduction' },
            { text: "Statistiques d'utilisation", link: '/guide/statistiques' },
            { text: 'API JavaScript', link: '/guide/api' }
          ]
        },
        {
          text: 'Référence',
          items: [
            { text: 'Accessibilité du widget', link: '/guide/accessibilite' },
            { text: 'Architecture', link: '/guide/architecture' }
          ]
        }
      ]
    },

    socialLinks: [
      { icon: 'github', link: repoUrl, ariaLabel: 'Dépôt des sources de Prisme sur GitHub' }
    ],

    editLink: {
      pattern: `${repoUrl}/edit/main/docs/:path`,
      text: 'Proposer une modification de cette page'
    },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: 'Rechercher', buttonAriaLabel: 'Rechercher dans la documentation' },
          modal: {
            displayDetails: 'Afficher le détail',
            resetButtonTitle: 'Effacer la recherche',
            backButtonTitle: 'Fermer la recherche',
            noResultsText: 'Aucun résultat pour',
            footer: {
              selectText: 'ouvrir',
              selectKeyAriaLabel: 'Entrée',
              navigateText: 'parcourir',
              navigateUpKeyAriaLabel: 'flèche haut',
              navigateDownKeyAriaLabel: 'flèche bas',
              closeText: 'fermer',
              closeKeyAriaLabel: 'Échap'
            }
          }
        }
      }
    },

    outline: { level: [2, 3], label: 'Sur cette page' },
    docFooter: { prev: 'Page précédente', next: 'Page suivante' },
    lastUpdated: { text: 'Mis à jour le' },
    darkModeSwitchLabel: 'Apparence',
    lightModeSwitchTitle: 'Passer en mode clair',
    darkModeSwitchTitle: 'Passer en mode sombre',
    sidebarMenuLabel: 'Menu',
    returnToTopLabel: 'Revenir en haut',
    skipToContentLabel: 'Aller au contenu',
    langMenuLabel: 'Langue',
    notFound: {
      title: 'Page introuvable',
      quote: "Cette page n'existe pas ou a été déplacée.",
      linkText: "Revenir à l'accueil"
    },

    footer: {
      message: 'Publié sous licence MIT. Dérivé de <a href="https://github.com/bennyluk/Sienna-Accessibility-Widget">Sienna</a>, de Benny Luk.',
      copyright: '© 2026 Jules Crevoisier'
    }
  }
})
