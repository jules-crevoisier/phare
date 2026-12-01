# 👩‍🦽 Sienna: Accessibility Widget for Websites

![Banner Image](banner.png)

[![GitHub license](https://img.shields.io/github/license/bennyluk/Sienna-Accessibility-Widget)](https://github.com/bennyluk/Sienna-Accessibility-Widget/blob/master/LICENSE)
[![GitHub release](https://img.shields.io/github/v/release/bennyluk/Sienna-Accessibility-Widget)](https://github.com/bennyluk/Sienna-Accessibility-Widget/releases)
[![GitHub issues](https://img.shields.io/github/issues/bennyluk/Sienna-Accessibility-Widget)](https://github.com/bennyluk/Sienna-Accessibility-Widget/issues)

Sienna: accessibility widget for websites. easy to install, just copy and paste the plugin. Fast performance with lightweight plugin (~30kb).

## Installation

Un seul fichier, sans dépendance. Il se pose sur une page Symfony, Angular, ou n'importe quel autre HTML.

```html
<script
  src="/assets/sienna.min.js"
  data-asw-lang="fr"
  data-asw-position="bottom-left"
  data-asw-statement="https://exemple.fr/accessibilite"
  data-asw-translate-endpoint="/api/translate">
</script>
```

Avec Symfony Turbo, le widget porte `data-turbo-permanent` et se réinstalle tout seul. Avec Angular, chargez le script dans `index.html` ou via `angular.json`, puis appelez `window.Sienna.refresh()` après une navigation si le composant retire le `body`.

La traduction de page est coupée tant que le visiteur ne la demande pas. Si `data-asw-translate-endpoint` est défini, le navigateur envoie le texte uniquement à votre domaine :

```json
POST /api/translate
{ "q": "Bonjour", "source": "fr", "target": "en", "format": "text" }
```

```json
{ "translatedText": "Hello" }
```

La clé du prestataire (DeepL, Google, autre) reste dans Symfony ou dans votre API. Une Content-Security-Policy avec nonce est respectée si la page a déjà un `nonce`, ou via `data-asw-csp-nonce`.

```javascript
window.SiennaConfig = {
  lang: "fr",
  position: "bottom-right",
  statementUrl: "/accessibilite",
  translateEndpoint: "/api/translate"
};
```

API : `Sienna.init()`, `Sienna.refresh()`, `Sienna.destroy()`, `Sienna.changeLanguage(code)`.

## 🎉 Getting Started
[View Demo](https://accessibility-widget.pages.dev)

[Install the plugin quickly with just a copy and paste](https://accessibility-widget.pages.dev/#setup)

## 🚀 Features

✅ **Multilingual Support**: Supports multiple languages to ensure a seamless user experience for all users.

✅ **🌍 Automatic Website Translation**: NEW! Automatically translate the entire website content when changing language in the accessibility menu. Uses free translation APIs (LibreTranslate, MyMemory).

✅ **Dyslexia Font**:  Dyslexia font to make reading easier for dyslexic users.

✅ **Adjustable Font Size and Highlighting Text**: Users can easily adjust the font size and highlight text to their liking, making it easier to read content.

✅ **Color Adjustments, Contrast, Saturation, and Monochrome**: Allows users to customize the color scheme of your website, making it easier for them to read and navigate.

✅ **Reading Guide, Stop Animations, and Big Cursor**: Helpful tools like a reading guide, the ability to stop animations, and a big cursor to make browsing your website easier for users with visual impairments.

✅ **Accessibility Profiles**: Pre-configured accessibility settings for different user needs and disabilities, allowing users to quickly apply optimal settings.

## 📌 TODO

- Screen Reader
- Voice Navigation
- Position of Button
- Inject Icon in code
- Support More Languages

## 🤝 Contributing
We welcome contributions from anyone who is interested in improving this. If you would like to contribute, please fork the repository and submit a pull request. ❤️

## 🎓 License
Sienna is released under the MIT License