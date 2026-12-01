---
layout: page
title: Prisme, le widget d'accessibilité libre
titleTemplate: false
description: Menu d'accessibilité libre (MIT) à ajouter en une ligne sur n'importe quel site. Profils, contrastes, lecture vocale, police dyslexie, traduction de la page. Conforme WCAG 2.2 AA, 25 Ko.
sidebar: false
aside: false
pageClass: prisme-home
---

<PrismeLanding>
<template v-slot:install>

::: code-group

```html [HTML]
<script src="/assets/prisme/prisme.js"
        data-asw-statement="/accessibilite"
        defer></script>
```

```twig [Symfony (Twig)]
{# templates/base.html.twig, avant </head> #}
<script src="{{ asset('prisme/prisme.js') }}"
        data-asw-statement="{{ path('accessibilite') }}"
        defer></script>
```

```html [Angular]
<!-- dist/ copié dans src/assets/prisme/, puis dans src/index.html : -->
<script src="assets/prisme/prisme.js" defer></script>
```

```js [Réglages JS]
window.PrismeConfig = {
  position: "left",
  color: "#22305a",
  translateProvider: "libretranslate",
  translateUrl: "https://traduction.exemple.fr",
  statsUrl: "/stats/prisme.gif"
};
```

:::

</template>
</PrismeLanding>
