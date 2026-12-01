# Architecture

Prisme est écrit en TypeScript, sans framework ni dépendance, et assemblé par esbuild en un seul fichier.

```
src/
  entry.ts              démarrage, API publique, suivi des navigations (Turbo, routeurs)
  core/
    config.ts           lecture des attributs data-asw-* et de window.PrismeConfig
    state.ts            réglages : défauts, puis profils, puis choix manuels
    stats.ts            pixel de statistiques
    dom.ts              outils DOM partagés
  page/
    styles.ts           une feuille de style générée à partir des réglages
    fontScale.ts        agrandissement du texte, élément par élément
    apply.ts            applique et maintient les réglages sur la page
  features/
    speech.ts           lecture vocale
    overlays.ts         guide, masque de lecture, infobulles
    media.ts            GIF, vidéos, SVG animés
    structure.ts        titres, régions, liens
  translate/
    google.ts           traducteur de sites de Google
    domTranslator.ts    traduction par LibreTranslate ou route maison
  ui/
    host.ts             hôte et Shadow DOM
    panel.ts, panel.css le menu
    controls.ts         contrôles ARIA (radiogroup, switch, tuiles)
    translateButton.ts  le bouton « globe »
  i18n/ + locales/      textes du menu (français inclus, autres langues à la demande)
```

## Principes

- **Le CSS d'abord.** Tout ce qui peut s'exprimer en CSS (contrastes, espacement, police, liens, focus, curseur, animations) passe par une seule feuille de style générée. Le navigateur l'applique aussi au contenu ajouté plus tard, sans aucun coût.
- **Une seule lecture, une seule écriture.** L'agrandissement du texte lit toutes les tailles d'origine avant d'en écrire une seule : la mise en page n'est recalculée qu'une fois.
- **Rien quand rien n'est actif.** L'observation du DOM ne démarre que si un réglage en a besoin (texte agrandi, animations arrêtées, traduction).
- **Isolation.** Le menu vit dans un Shadow DOM, attaché à un hôte de taille nulle : le site et le menu ne se gênent pas.

## Textes du menu

La clé de chaque texte est la phrase anglaise, qui sert aussi de repli. Le français est complet et inclus dans le script. Les 49 autres langues reprennent les traductions de Sienna quand elles existent ; les nouvelles phrases s'affichent en anglais en attendant une traduction. Les contributions sont bienvenues : voir [Contribuer](../contribuer).
