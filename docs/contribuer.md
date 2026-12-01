# Contribuer

Prisme est libre (licence MIT) et les contributions sont bienvenues : correctifs, traductions du menu, retours de personnes qui utilisent des aides techniques.

## Préparer l'environnement

```bash
git clone https://github.com/jules-crevoisier/prisme.git
cd prisme
npm ci
npm run demo        # site de démonstration sur http://localhost:5173/demo/
```

Le site de démonstration représente une commune fictive, « Valbrune ». Il réunit une page d'accueil (bandeau défilant, carrousel, GIF animé, FAQ), un formulaire avec validation, un long article (tableaux, citations, abréviations), une application à une page qui imite Angular, et une déclaration d'accessibilité.

## Vérifier avant de proposer

```bash
npm run typecheck   # TypeScript strict
npm run lint        # ESLint
npm run build       # dist/prisme.js
npm test            # 33 tests de bout en bout (Playwright + axe-core)
```

Les tests utilisent Chromium. S'il n'est pas trouvé, installez-le avec `npx playwright-core install chromium`, ou indiquez son chemin dans `CHROMIUM_PATH`.

## Traduire le menu

Les textes du menu sont dans `src/locales/<langue>.json`. La clé est la phrase anglaise. Le fichier `fr.json` est complet : servez-vous-en comme modèle pour la liste des phrases. Une phrase absente s'affiche en anglais.

## Documentation

```bash
npm run docs:dev    # ce site, en local
```

Les pages sont dans `docs/`, en Markdown.

## Règles

- Une fonction de plus doit rester accessible : clavier, lecteur d'écran, contraste. Ajoutez un test.
- Le poids compte : pas de dépendance d'exécution.
- Les messages de commit suivent la forme `type(portée): résumé`, en français (`feat`, `fix`, `docs`, `test`, `ci`, `chore`).
