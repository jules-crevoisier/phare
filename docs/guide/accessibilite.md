# Accessibilité du widget

Un menu d'accessibilité doit être accessible lui-même. Voici comment Prisme s'y prend, et comment c'est vérifié.

## Engagements

**Bouton d'ouverture**
- C'est un vrai `<button>`, avec un nom (« Menu d'accessibilité »), `aria-expanded`, `aria-controls` et `aria-keyshortcuts`.
- Une pastille signale les réglages actifs, et le nom accessible le dit aussi.

**Menu**
- C'est un dialogue modal, selon le motif [APG Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).
- À l'ouverture, le focus va sur le titre, et <kbd>Tab</kbd> reste dans le menu.
- <kbd>Échap</kbd> ferme le menu, et le focus revient au bouton d'ouverture.
- Le reste de la page devient `inert`.

**Contrôles**
- Les choix exclusifs (interligne, police, couleurs, position) sont des `radiogroup`. On s'y déplace aux flèches, avec un seul arrêt de tabulation.
- Les outils sont des boutons `aria-pressed`, et les interrupteurs des `role="switch"`.
- Les onglets de la structure de la page suivent le motif APG Tabs.

**Retour d'information**
- Chaque changement est annoncé aux lecteurs d'écran par une zone `role="status"`, par exemple « Contraste sombre : activé ».

**Affichage**
- Les cibles mesurent au moins 44 × 44 px.
- Le focus est visible partout, avec un double anneau.
- Le contraste du texte est d'au moins 4,5:1, en mode clair comme en mode sombre du système.
- Le mode contraste élevé de Windows (`forced-colors`) est pris en charge.
- À 320 px de large ou à 400 % de zoom, le menu passe en plein écran, sans défilement horizontal.
- Les animations respectent `prefers-reduced-motion`.

**Langue**
- La langue du menu est déclarée (`lang`), et les langues qui s'écrivent de droite à gauche sont gérées.

## Vérification

Chaque modification passe une suite de 33 tests de bout en bout (Playwright + axe-core) :

- l'audit **axe-core WCAG 2.2 AA** des pages de démonstration, du menu ouvert, de la vue « structure » et de la liste des langues : **0 violation** ;
- le clavier : raccourci, piège du focus, <kbd>Échap</kbd>, flèches ;
- chaque outil : il s'active, s'annonce, puis se coupe sans laisser de trace ;
- la mémorisation entre les pages, le contenu dynamique et le remplacement du `body` par Turbo ;
- la traduction avec un service simulé ;
- les statistiques, y compris avec Do Not Track ;
- l'affichage mobile à 375 px et le contraste élevé de Windows.

## Limites connues

- La lecture vocale dépend des voix installées sur le poste ; certaines langues peuvent manquer.
- Le filtre « niveaux de gris » ne peut pas être annulé pour le menu, qui passe alors lui aussi en gris (il reste lisible).
- Les GIF d'un autre domaine sont figés sur leur première image quand elle peut être dessinée ; sinon, ils continuent de s'animer.

Une difficulté avec le widget ? [Ouvrez une issue](https://github.com/jules-crevoisier/prisme/issues).
