<p align="center">
  <img src="docs/public/logo.svg" width="72" height="72" alt="">
</p>

<h1 align="center">Prisme</h1>

<p align="center">
  <strong>Le widget d'accessibilité libre, à ajouter en une ligne sur n'importe quel site.</strong><br>
  Profils, contrastes, lecture vocale, police dyslexie, traduction de la page.<br>
  Conforme WCAG 2.2 AA, 25 Ko, sans dépendance.
</p>

<p align="center">
  <a href="https://jules-crevoisier.github.io/prisme/">Site et documentation</a> ·
  <a href="https://jules-crevoisier.github.io/prisme/demo/index.html">Démonstration</a> ·
  <a href="https://jules-crevoisier.github.io/prisme/guide/installation">Installation</a>
</p>

<p align="center">
  <a href="https://github.com/jules-crevoisier/prisme/actions/workflows/ci.yml"><img src="https://github.com/jules-crevoisier/prisme/actions/workflows/ci.yml/badge.svg" alt="Intégration continue"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-22305a" alt="Licence MIT"></a>
  <img src="https://img.shields.io/badge/WCAG-2.2%20AA-6e8e73" alt="WCAG 2.2 AA">
</p>

<p align="center">
  <img src="docs/public/img/panneau.png" width="360" alt="Le menu Prisme ouvert : réglages du menu, puis les profils Malvoyance, Non-voyant, Dyslexie, TDAH, Épilepsie et Troubles cognitifs.">
</p>

## En bref

```html
<script src="/assets/prisme/prisme.js" data-asw-statement="/accessibilite" defer></script>
```

Un bouton apparaît en bas de l'écran. Il ouvre un menu qui adapte la page aux besoins de chacun :

- **7 profils** : malvoyance, non-voyant, dyslexie, TDAH, épilepsie, troubles cognitifs, handicap moteur ;
- **Texte** : taille de 80 à 200 % sans zoomer la mise en page, interligne, espacement WCAG, police lisible ou dyslexie ;
- **Couleurs** : contrastes sombre, clair et élevé, inversion, niveaux de gris, saturation ;
- **Lecture** : lecture vocale, guide et masque de lecture, infobulles, liens et titres surlignés, focus renforcé, gros curseur ;
- **Calme** : arrêt des animations, des GIF et des vidéos, masquage des images ;
- **Navigation** : titres, régions et liens de la page ;
- **Traduction** de toute la page, par Google ou par votre serveur LibreTranslate ;
- **Statistiques anonymes** en option, sans cookie.

Il marche avec du HTML simple, Symfony et Turbo, Angular, React ou Vue. Le menu vit dans un Shadow DOM, isolé du CSS du site.

## Documentation

Tout est sur **[jules-crevoisier.github.io/prisme](https://jules-crevoisier.github.io/prisme/)** :
[installation](https://jules-crevoisier.github.io/prisme/guide/installation),
[configuration](https://jules-crevoisier.github.io/prisme/guide/configuration),
[outils et profils](https://jules-crevoisier.github.io/prisme/guide/fonctions),
[traduction](https://jules-crevoisier.github.io/prisme/guide/traduction),
[statistiques](https://jules-crevoisier.github.io/prisme/guide/statistiques),
[API](https://jules-crevoisier.github.io/prisme/guide/api),
[accessibilité du widget](https://jules-crevoisier.github.io/prisme/guide/accessibilite).

## Développement

```bash
npm ci
npm run demo        # site de démonstration : http://localhost:5173/demo/
npm run build       # dist/prisme.js + dist/locales/
npm run typecheck
npm run lint
npm test            # 33 tests de bout en bout (Playwright + axe-core)
npm run docs:dev    # site de documentation
```

Voir [Contribuer](CONTRIBUTING.md).

## Origine et licence

Prisme part de [Sienna](https://github.com/bennyluk/Sienna-Accessibility-Widget), de Benny Luk, entièrement réécrit en version 3 par Jules Crevoisier. Publié sous [licence MIT](LICENSE), comme le projet d'origine.
