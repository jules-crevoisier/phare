# API JavaScript

Une fois chargé, le widget expose `window.Prisme` (et `window.Sienna`, pour les anciennes intégrations).

```js
window.Prisme.open();                    // ouvre le menu
window.Prisme.close();                   // le ferme
window.Prisme.reset();                   // remet tous les réglages à zéro
await window.Prisme.translate("en");     // traduit la page
await window.Prisme.restoreTranslation(); // revient au texte d'origine
window.Prisme.destroy();                 // retire le widget et tous ses effets
window.Prisme.version;                   // "3.0.0"
```

## Être prévenu du chargement

```js
document.addEventListener("prisme:ready", (event) => {
  const prisme = event.detail;
  document.querySelector("#lien-accessibilite").addEventListener("click", (e) => {
    e.preventDefault();
    prisme.open();
  });
});
```

Un lien « Accessibilité » dans votre en-tête qui ouvre le menu est une bonne pratique : tout le monde ne repère pas le bouton flottant.

## Plusieurs chargements

Le script ne démarre qu'une fois par page. S'il est exécuté à nouveau (navigation Turbo, balise en double), il se contente de remettre le widget en place.
