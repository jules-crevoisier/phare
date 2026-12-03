# Journal des versions

## 3.0.1 — 2026-12-03

### Corrections

- Statistiques : le pixel n'envoie plus aucun cookie, même quand il pointe vers le site lui-même.
- `translateProvider: false` (ou `"none"`) retire le bouton de traduction et coupe tout appel à Google.

### Maintenance

- Chaque tag `vX.Y.Z` publie une release GitHub avec `phare.js` et une archive (zip, tar.gz) contenant les fichiers de langue.
- Dépendances de développement mises à jour (`npm audit fix`), `html-minifier` retiré.

## 3.0.0 — 2026-12-01

Première version de Phare (publiée un temps sous le nom de Prisme), réécriture complète de Sienna 2.

### Ajouts

- Sept profils : malvoyance, non-voyant, dyslexie, TDAH, épilepsie, troubles cognitifs, handicap moteur.
- Taille du texte de 80 à 200 % sans zoomer la mise en page, suivie sur le contenu ajouté après coup.
- Huit modes de couleur, le menu gardant ses propres couleurs.
- Lecture vocale, guide et masque de lecture, infobulles, gros curseur, focus renforcé.
- Arrêt des animations CSS, des GIF, des vidéos et des SVG animés.
- Vue « structure de la page » : titres, régions et liens.
- Traduction de la page par Google, LibreTranslate ou une route maison, dans un bouton séparé.
- Statistiques d'utilisation anonymes par pixel invisible, désactivées avec Do Not Track.
- Réglages du menu : langue, position, menu agrandi, bouton masquable.
- Raccourci Ctrl + Alt + A.
- Site de démonstration et 33 tests de bout en bout (axe-core WCAG 2.2 AA, clavier, mobile).

### Changements par rapport à Sienna 2

- Menu en Shadow DOM, dialogue modal accessible (APG), contrôles ARIA standard.
- 25 Ko compressés au lieu de 203 Ko minifiés : seul le français est inclus, les autres langues se chargent à la demande.
- Prise en charge de Symfony Turbo, Angular et des applications à une page.
- API exposée sous `window.Phare` ; les anciens noms `window.Prisme`, `window.Sienna`, `PrismeConfig` et `SiennaConfig` restent lus.
