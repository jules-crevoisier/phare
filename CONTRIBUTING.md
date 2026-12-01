# Contribuer à Prisme

Merci de votre intérêt. Les correctifs, les traductions du menu et les retours de personnes qui utilisent des aides techniques sont particulièrement bienvenus.

## Démarrer

```bash
npm ci
npm run demo        # http://localhost:5173/demo/
```

## Avant de proposer une modification

```bash
npm run typecheck
npm run lint
npm run build
npm test
```

Les tests utilisent Chromium : `npx playwright-core install chromium` s'il n'est pas déjà présent, ou `CHROMIUM_PATH=/chemin/vers/chrome`.

## Règles

- Une nouvelle fonction reste accessible au clavier, au lecteur d'écran et en contraste élevé, et elle vient avec un test.
- Pas de dépendance d'exécution : le widget doit rester léger.
- Les commits suivent la forme `type(portée): résumé`, en français (`feat`, `fix`, `docs`, `test`, `ci`, `chore`).
- Une merge request par sujet.

## Traduire le menu

Les textes sont dans `src/locales/<langue>.json`, la clé étant la phrase anglaise. `fr.json` est complet et sert de modèle.

Le guide complet est sur le [site de documentation](https://jules-crevoisier.github.io/prisme/contribuer).
