# Configuration

Deux façons de régler le widget, que l'on peut mélanger :

- des **attributs** `data-asw-*` sur la balise script (prioritaires) ;
- un objet **`window.PrismeConfig`** déclaré avant la balise.

```html
<script>
  window.PrismeConfig = { position: "left", color: "#22305a" };
</script>
<script src="/assets/prisme/prisme.js" data-asw-statement="/accessibilite" defer></script>
```

::: info Ancien nom
`window.SiennaConfig` est encore lu, pour les sites qui utilisaient Sienna.
:::

## Toutes les options

| Attribut | `PrismeConfig` | Par défaut | Rôle |
|---|---|---|---|
| `data-asw-lang` | `lang` | langue de la page | Langue du menu |
| `data-asw-position` | `position` | `right` | Côté du bouton : `left` ou `right` |
| `data-asw-offset` | `offset` | `20,20` | Décalage du bouton par rapport au bord, en pixels |
| `data-asw-size` | `size` | `56` | Diamètre du bouton, de 40 à 96 px |
| `data-asw-color` | `color` | `#1d4ed8` | Couleur principale. Le texte posé dessus passe seul en blanc ou en noir pour rester lisible |
| `data-asw-statement` | `statementUrl` | — | Lien vers votre déclaration d'accessibilité, en pied du menu |
| `data-asw-shortcut` | `shortcut` | `Ctrl+Alt+A` | Raccourci d'ouverture. Vide pour le désactiver |
| `data-asw-translate` | `translateProvider` | `google` | `google`, `libretranslate`, `endpoint` ou `off` |
| `data-asw-translate-url` | `translateUrl` | — | Adresse du service de traduction |
| `data-asw-translate-key` | `translateKey` | — | Clé d'API éventuelle du service |
| `data-asw-translate-languages` | `translateLanguages` | 54 langues | Langues proposées, par exemple `en,es,ar,uk` |
| `data-asw-dyslexic-font` | `dyslexicFontUrl` | — | Fichier woff2 d'OpenDyslexic. Sans lui, la police dyslexie utilise Comic Sans MS ou Verdana |
| `data-asw-locales` | `localesUrl` | à côté du script | Dossier des fichiers de langue du menu |
| `data-asw-stats` | `statsUrl` | — | Adresse du pixel de statistiques. Sans elle, rien n'est envoyé |
| `data-asw-nonce` | `nonce` | nonce de la page | Nonce CSP des balises style injectées |

## Raccourci clavier

Le raccourci se compare à la touche physique (`event.code`) : il marche avec toutes les dispositions de clavier. Il est ignoré quand le focus est dans un champ de saisie, car <kbd>Ctrl</kbd> + <kbd>Alt</kbd> correspond à <kbd>AltGr</kbd> sous Windows.

::: warning Évitez Alt + Maj
Sous Windows, <kbd>Alt</kbd> + <kbd>Maj</kbd> change la disposition du clavier, et Firefox l'utilise pour les `accesskey`. Un raccourci sur cette combinaison ne marche pas pour tout le monde.
:::

## Couleur

Choisissez une couleur qui contraste d'au moins 3:1 avec le fond de vos pages, pour que le bouton reste repérable (WCAG 1.4.11). Le blanc ou le noir du texte posé dessus est calculé pour atteindre 4,5:1.

## Ce que le visiteur règle lui-même

Dans les **réglages du menu**, en tête du panneau :

- la langue du menu ;
- la position du bouton (gauche ou droite) ;
- un menu agrandi (+25 %) ;
- masquer le bouton jusqu'au prochain chargement de page.

Ces choix et tous les réglages d'accessibilité restent dans le `localStorage` du navigateur, pour chaque site.
