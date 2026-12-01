---
layout: page
title: Phare, le widget d'accessibilité libre
titleTemplate: false
description: Menu d'accessibilité libre (MIT) à ajouter en une ligne sur n'importe quel site. Profils, contrastes, lecture vocale, police dyslexie, traduction de la page. Conforme WCAG 2.2 AA, 25 Ko.
sidebar: false
aside: false
pageClass: phare-home
---

<PhareLanding>
<template v-slot:install>

::: code-group

```html [HTML]
<script src="/assets/phare/phare.js"
        data-asw-statement="/accessibilite"
        defer></script>
```

```twig [Symfony (Twig)]
{# templates/base.html.twig, avant </head> #}
<script src="{{ asset('phare/phare.js') }}"
        data-asw-statement="{{ path('accessibilite') }}"
        defer></script>
```

```html [Angular]
<!-- dist/ copié dans src/assets/phare/, puis dans src/index.html : -->
<script src="assets/phare/phare.js" defer></script>
```

```js [Réglages JS]
window.PhareConfig = {
  position: "left",
  color: "#22305a",
  translateProvider: "libretranslate",
  translateUrl: "https://traduction.exemple.fr",
  statsUrl: "/stats/phare.gif"
};
```

:::

</template>
</PhareLanding>
