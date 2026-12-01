# Outils et profils

## Profils

Un profil active plusieurs réglages d'un coup. Le visiteur peut ensuite ajuster chaque réglage : ses choix passent par-dessus ceux du profil. Couper un profil rend les réglages qu'il avait posés.

| Profil | Réglages activés |
|---|---|
| Malvoyance | Texte à 130 %, contraste élevé, liens surlignés, focus renforcé, gros curseur |
| Non-voyant | Lecture vocale, focus renforcé, titres surlignés |
| Dyslexie | Police dyslexie, espacement du texte, interligne 1,75, guide de lecture |
| TDAH | Masque de lecture, arrêt des animations, saturation faible |
| Épilepsie | Arrêt des animations, saturation faible |
| Troubles cognitifs | Titres et liens surlignés, police lisible, infobulles, arrêt des animations |
| Handicap moteur | Focus renforcé, gros curseur, texte à 120 % |

## Texte

- **Taille du texte**, de 80 à 200 % par pas de 10 %. Seul le texte grandit, pas la mise en page (WCAG 1.4.4). Chaque élément reçoit sa taille d'origine multipliée par le facteur, et le contenu ajouté ensuite est agrandi à son tour.
- **Interligne** : normal, 1,5, 1,75 ou 2.
- **Police** : lisible (Verdana, Atkinson Hyperlegible, Tahoma) ou dyslexie (OpenDyslexic si vous fournissez le fichier, sinon Comic Sans MS). Les polices d'icônes (Font Awesome, Material Icons, Bootstrap Icons…) ne sont pas touchées.
- **Alignement** : à gauche, centré ou à droite.
- **Espacement du texte** : les valeurs du critère WCAG 1.4.12 (lettres 0,12 em, mots 0,16 em, paragraphes 2 em).
- **Texte en gras**.

## Couleurs et contraste

Un seul mode à la fois :

| Mode | Effet |
|---|---|
| Contraste sombre | Fond noir, texte blanc, liens jaunes, titres bleu clair |
| Contraste clair | Fond blanc, texte noir, liens bleu foncé |
| Contraste élevé | Filtre de contraste renforcé sur toute la page |
| Inverser les couleurs | Inversion, sauf les images et vidéos qui gardent leurs couleurs |
| Niveaux de gris | Plus aucune couleur |
| Saturation faible ou élevée | Couleurs adoucies ou renforcées |

Le menu reçoit le filtre inverse : il garde ses propres couleurs, lisibles, quel que soit le mode.

## Lecture et navigation

- **Lecture vocale** : lit le bloc de texte cliqué, ou l'élément atteint au clavier, avec la synthèse vocale du navigateur. Rien ne quitte le poste. <kbd>Échap</kbd> coupe la lecture.
- **Guide de lecture** : une barre horizontale qui suit la souris et le focus clavier.
- **Masque de lecture** : assombrit tout sauf une bande autour de la ligne lue.
- **Infobulles** : affiche le `title`, le `alt` ou le `aria-label` des éléments survolés ou atteints au clavier. <kbd>Échap</kbd> les ferme (WCAG 1.4.13).
- **Surligner les liens** et **les titres**.
- **Renforcer le focus** : un double anneau noir et jaune, visible sur tous les fonds.
- **Gros curseur**, flèche et main.
- **Arrêter les animations** : animations et transitions CSS, défilement doux, GIF (remplacés par leur première image), vidéos en lecture automatique, SVG animés.
- **Masquer les images**.

## Structure de la page

Une vue dédiée liste les **titres**, les **régions** (en-tête, navigation, contenu principal…) et les **liens** de la page. Choisir un élément ferme le menu et y amène le focus.

## Traduction

Un bouton « globe » séparé, au-dessus du bouton principal, traduit toute la page. Voir [Traduction de la page](./traduction).
