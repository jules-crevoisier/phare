# Installation

## 1. Récupérer le script

Téléchargez la dernière version depuis les [releases GitHub](https://github.com/jules-crevoisier/phare/releases) : l'archive `phare-<version>.zip` contient un dossier `phare/` avec le script et ses fichiers de langue, prêt à copier. Ou construisez-la :

```bash
git clone https://github.com/jules-crevoisier/phare.git
cd phare
npm ci
npm run build
```

Le dossier `dist/` contient tout ce qu'il faut publier :

```
dist/
  phare.js        le widget (minifié)
  phare.js.map    pour le débogage
  locales/         les textes du menu dans 50 langues, chargés à la demande
```

Copiez ce dossier dans les fichiers publics de votre site, par exemple sous `/assets/phare/`.

## 2. Ajouter la balise

```html
<script src="/assets/phare/phare.js"
        data-asw-statement="/accessibilite"
        defer></script>
```

C'est tout. Le bouton apparaît en bas à droite. Les réglages possibles sont dans [Configuration](./configuration).

::: tip Gardez le dossier locales à côté du script
Le widget y cherche les langues du menu autres que le français. S'il doit être ailleurs, indiquez-le avec `data-asw-locales`.
:::

## Symfony

Placez la balise dans le layout de base, avant `</head>` :

```twig
{# templates/base.html.twig #}
<script src="{{ asset('phare/phare.js') }}"
        data-asw-statement="{{ path('accessibilite') }}"
        defer></script>
```

**Turbo** : rien à faire. L'hôte du widget porte `data-turbo-permanent`, et le widget se remonte tout seul si Turbo remplace le `body`. Les réglages sont réappliqués à chaque visite.

## Angular

Copiez `dist/` dans `src/assets/phare/`, puis ajoutez dans `src/index.html` :

```html
<script src="assets/phare/phare.js" defer></script>
```

Les changements de route et le contenu rendu par les composants sont suivis automatiquement : la taille du texte, la traduction et l'arrêt des GIF s'appliquent aussi aux nouvelles vues.

## React, Vue, Next.js, Nuxt

Même principe : une balise dans le gabarit HTML principal (`index.html`, `_document`, `app.vue`…). Le widget vit hors de l'arbre de votre framework et ne se recrée pas à chaque rendu.

## Politique de sécurité (CSP)

Le widget injecte deux balises `<style>` : une dans son Shadow DOM, une dans le `head` pour les effets sur la page.

- Avec un **nonce**, passez-le : `data-asw-nonce="…"`. Sans attribut, le widget reprend le nonce d'une autre balise script de la page.
- Avec la **traduction Google**, autorisez `translate.google.com`, `translate.googleapis.com` et `translate-pa.googleapis.com` dans `script-src` et `connect-src`. Voir [Traduction](./traduction).
- Avec les **statistiques**, autorisez l'adresse du pixel dans `connect-src`.

## Compatibilité

Navigateurs des quatre dernières années : Chrome et Edge 90+, Firefox 90+, Safari 14+. Le widget n'a besoin d'aucun polyfill.
