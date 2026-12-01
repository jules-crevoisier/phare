# Présentation

Prisme est un menu d'accessibilité à ajouter sur n'importe quel site ou application web. Les visiteurs l'ouvrent par un bouton rond (ou <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>A</kbd>), et adaptent la page à leurs besoins : taille du texte, contraste, police, lecture vocale, guide de lecture…

::: tip Essayez-le
Le widget est chargé sur ce site : le bouton est en bas à droite de l'écran.
:::

## Pour qui

- **Les visiteurs** qui ont besoin d'adapter l'affichage, sans connaître les réglages de leur navigateur ni installer d'extension.
- **Les équipes** qui veulent offrir ces réglages sur leurs sites et applications internes, sans abonnement à un service payant et sans envoyer de données à un tiers.

## Ce qu'il fait

| | |
|---|---|
| **Profils** | Malvoyance, non-voyant, dyslexie, TDAH, épilepsie, troubles cognitifs, handicap moteur |
| **Texte** | Taille (80 à 200 %), interligne, espacement, police lisible ou dyslexie, alignement, gras |
| **Couleurs** | Contraste sombre, clair, élevé, inversion, niveaux de gris, saturation faible ou forte |
| **Lecture** | Lecture vocale, guide et masque de lecture, infobulles, liens et titres surlignés, focus renforcé, gros curseur |
| **Animations** | Arrêt des animations CSS, des GIF, des vidéos et des SVG animés ; masquage des images |
| **Navigation** | Structure de la page : titres, régions et liens |
| **Traduction** | Toute la page, par Google ou par un serveur à vous |

Le détail est dans [Outils et profils](./fonctions).

## Ce qu'il ne fait pas

Un menu d'accessibilité **aide** les visiteurs, mais il ne rend pas un site conforme au RGAA ou aux WCAG à lui seul. Les images sans alternative, les formulaires sans étiquette ou les pages impossibles à parcourir au clavier doivent être corrigés dans le site. Prisme vient en complément de ce travail.

## Points forts techniques

- **25 Ko compressés**, un seul fichier, aucune dépendance. Seul le français est inclus : les 49 autres langues du menu se chargent à la demande.
- **Shadow DOM** : le CSS du site ne casse pas le menu, et le menu ne touche pas au CSS du site.
- **Applications modernes** : Angular, React, Vue, Symfony Turbo. Le contenu ajouté après coup est suivi (taille du texte, traduction, GIF).
- **Aucune donnée personnelle** : les réglages restent dans le navigateur du visiteur. Les statistiques, si vous les activez, sont anonymes.

## Origine

Prisme part de [Sienna](https://github.com/bennyluk/Sienna-Accessibility-Widget), un widget libre de Benny Luk, entièrement réécrit en version 3 par Jules Crevoisier. Les deux sont publiés sous licence MIT.
