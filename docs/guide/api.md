# API JavaScript

Une fois chargé, le widget expose `window.Phare` (et `window.Sienna`, pour les anciennes intégrations).

```js
window.Phare.open();                    // ouvre le menu
window.Phare.close();                   // le ferme
window.Phare.reset();                   // remet tous les réglages à zéro
await window.Phare.translate("en");     // traduit la page
await window.Phare.restoreTranslation(); // revient au texte d'origine
window.Phare.destroy();                 // retire le widget et tous ses effets
window.Phare.version;                   // "3.0.0"
```

## Être prévenu du chargement

```js
document.addEventListener("phare:ready", (event) => {
  const phare = event.detail;
  document.querySelector("#lien-accessibilite").addEventListener("click", (e) => {
    e.preventDefault();
    phare.open();
  });
});
```

Un lien « Accessibilité » dans votre en-tête qui ouvre le menu est une bonne pratique : tout le monde ne repère pas le bouton flottant.

## Plusieurs chargements

Le script ne démarre qu'une fois par page. S'il est exécuté à nouveau (navigation Turbo, balise en double), il se contente de remettre le widget en place.
