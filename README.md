# Widget d'accessibilité

Un menu d'accessibilité à ajouter en une ligne sur n'importe quel site ou application web (Symfony, Angular, HTML statique). Il s'inspire du menu UserWay de [lacity.gov](https://lacity.gov/), en version libre et auto-hébergée.

Projet dérivé de [Sienna](https://github.com/bennyluk/Sienna-Accessibility-Widget) (Benny Luk, licence MIT), réécrit en version 3.

- **Léger** : un seul fichier, 24 Ko compressé, sans dépendance. Les autres langues du menu se chargent à la demande.
- **Isolé** : le menu vit dans un Shadow DOM. Le CSS du site ne le casse pas et il ne touche pas au CSS du site.
- **Accessible** : audit axe-core WCAG 2.2 AA sans erreur, motifs ARIA standard, navigation complète au clavier.
- **Robuste** : suit les applis à une page (Angular), Symfony Turbo et le contenu ajouté en Ajax.

## Installation

```html
<script src="/assets/accessibilite/sienna.js"
        data-asw-statement="/accessibilite"
        defer></script>
```

Copiez le contenu de `dist/` (le script et son dossier `locales/`) dans les fichiers publics du site.

**Symfony (Twig)** : placez la balise dans le layout de base, par exemple `templates/layout/basejs.html.twig`, avec `{{ asset('accessibilite/sienna.js') }}`. Avec Turbo, le widget se garde d'une page à l'autre, et il revient tout seul si le `body` est remplacé.

**Angular** : ajoutez la balise dans `src/index.html`, ou déclarez `dist/sienna.js` dans `scripts` de `angular.json`. Les changements de route et le contenu rendu après coup sont suivis automatiquement.

**CSP** : si le site utilise un nonce, passez-le avec `data-asw-nonce="…"`. Sinon, le widget reprend celui d'une autre balise script de la page.

## Réglages d'intégration

Par attribut `data-asw-*` sur la balise script, ou par `window.SiennaConfig = { … }` déclaré avant elle.

| Attribut | `SiennaConfig` | Par défaut | Rôle |
|---|---|---|---|
| `data-asw-lang` | `lang` | langue de la page | Langue du menu |
| `data-asw-position` | `position` | `right` | `left` ou `right` |
| `data-asw-offset` | `offset` | `20,20` | Décalage du bouton, en pixels |
| `data-asw-size` | `size` | `56` | Diamètre du bouton (40 à 96) |
| `data-asw-color` | `color` | `#1d4ed8` | Couleur principale. Le texte posé dessus passe seul en blanc ou en noir pour rester lisible |
| `data-asw-statement` | `statementUrl` | — | Lien vers la déclaration d'accessibilité |
| `data-asw-shortcut` | `shortcut` | `Ctrl+Alt+A` | Raccourci d'ouverture. Vide pour le désactiver. Évitez Alt+Maj, qui change la disposition du clavier sous Windows |
| `data-asw-translate` | `translateProvider` | `google` | `google`, `libretranslate`, `endpoint` ou `off` |
| `data-asw-translate-url` | `translateUrl` | — | Adresse du service de traduction |
| `data-asw-translate-key` | `translateKey` | — | Clé d'API éventuelle |
| `data-asw-translate-languages` | `translateLanguages` | 54 langues | Liste de codes, par exemple `en,es,ar,uk` |
| `data-asw-dyslexic-font` | `dyslexicFontUrl` | — | Fichier woff2 d'OpenDyslexic. Sans lui, la police dyslexie utilise Comic Sans MS ou Verdana |
| `data-asw-locales` | `localesUrl` | à côté du script | Dossier des fichiers de langue |
| `data-asw-stats` | `statsUrl` | — | Adresse du pixel de statistiques. Sans elle, rien n'est envoyé |

## Fonctions

**Profils** : malvoyance, non-voyant, dyslexie, TDAH, épilepsie, troubles cognitifs, handicap moteur. Chaque profil active plusieurs réglages, que l'on peut ensuite ajuster un par un.

**Texte** : taille de 80 à 200 % (le texte grandit sans zoomer la mise en page, WCAG 1.4.4), interligne, espacement WCAG 1.4.12, police lisible ou dyslexie, alignement, gras.

**Couleurs** : contraste sombre, contraste clair, contraste élevé, inversion, niveaux de gris, saturation faible ou élevée. Le menu garde ses propres couleurs.

**Lecture et navigation** : lecture vocale (synthèse du navigateur, rien ne sort du poste), guide et masque de lecture (ils suivent la souris et le focus clavier), infobulles, liens et titres surlignés, focus renforcé, gros curseur, arrêt des animations (CSS, GIF, vidéos, SVG), masquage des images.

**Structure de la page** : liste des titres, régions et liens, pour s'y rendre directement.

**Préférences**, en tête du menu : langue du menu (50 langues), position du bouton, menu agrandi, bouton masquable (il revient au rechargement de la page ou avec le raccourci).

**Traduction de la page** : un bouton « globe » séparé, au-dessus du bouton d'accessibilité, ouvre la liste des langues (avec recherche). Voir plus bas.

Les choix du visiteur restent dans son navigateur (`localStorage`), pour chaque site.

## Traduction de la page

Le texte n'est envoyé qu'au moment où le visiteur choisit une langue dans le bouton « globe ». Rien n'est chargé avant.

- **`google`** (par défaut) : le traducteur de sites de Google, comme sur lacity.gov. Gratuit et sans clé. Il demande d'autoriser `translate.google.com`, `translate.googleapis.com` et `translate-pa.googleapis.com` dans la CSP. **Le texte de la page part chez Google** : à éviter sur des contenus internes ou confidentiels.
- **`libretranslate`** : un serveur [LibreTranslate](https://github.com/LibreTranslate/LibreTranslate) hébergé chez vous. Rien ne sort de votre réseau. `data-asw-translate-url="https://traduction.intranet.local"`.
- **`endpoint`** : votre propre route, par exemple un contrôleur Symfony qui appelle DeepL ou Azure avec une clé gardée côté serveur.
- **`off`** : le bouton « globe » n'apparaît pas.

Contrat d'un point d'accès `endpoint` :

```http
POST /api/traduction
Content-Type: application/json

{ "texts": ["Bonjour", "Démarches"], "source": "fr", "target": "en" }
```

```json
{ "translations": ["Hello", "Procedures"] }
```

Avec `libretranslate` et `endpoint`, le widget :

- relève les textes, `alt`, `title`, `placeholder` et `aria-label` de la page ;
- les envoie par lots, trois requêtes au plus en même temps ;
- garde les traductions en cache pour la session ;
- traduit aussi le contenu ajouté ensuite (vues Angular, réponses Ajax) ;
- met à jour l'attribut `lang` de la page ;
- rétablit le texte d'origine sans recharger la page.

Pour qu'une zone ne soit jamais traduite, ajoutez-lui `translate="no"` ou la classe `notranslate`.

## Statistiques d'utilisation

Avec `data-asw-stats="/stats/accessibilite.gif"`, le widget charge une image invisible de 1 × 1 px à chaque action utile. L'action est passée en paramètres de l'adresse :

| `e` (événement) | `k` (objet) | `v` (valeur) |
|---|---|---|
| `load` : widget affiché (une fois par session de navigation) | | |
| `open` : menu ouvert | | |
| `setting` : réglage modifié | `fontScale`, `color`, `links`… | `1.2`, `dark`, `true`… |
| `profile` : profil activé ou coupé | `vision`, `dyslexia`… | `on` / `off` |
| `reset`, `structure`, `hide` | | |
| `translate` : page traduite | code de langue | |
| `menu-language` : langue du menu changée | code de langue | |

Chaque appel porte aussi `s` (nom du site, sans le chemin de la page), `l` (langue de la page) et `r` (valeur aléatoire contre le cache).

**Vie privée** : pas de cookie (requête anonyme), pas d'identifiant, pas d'adresse de page, pas de référent. Rien n'est envoyé si le navigateur demande de ne pas être suivi (Do Not Track ou Global Privacy Control). Côté serveur, ne conservez pas l'adresse IP. Dans ces conditions, ces statistiques restent anonymes et ne demandent pas de bandeau de consentement : vérifiez-le quand même avec votre délégué à la protection des données.

Exemple de point d'arrivée Symfony, qui compte les événements dans les journaux :

```php
#[Route('/stats/accessibilite.gif', methods: ['GET'])]
public function pixel(Request $request, LoggerInterface $statsLogger): Response
{
    $statsLogger->info('a11y', array_intersect_key(
        $request->query->all(),
        array_flip(['e', 'k', 'v', 's', 'l'])
    ));

    return new Response(
        base64_decode('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'),
        200,
        ['Content-Type' => 'image/gif', 'Cache-Control' => 'no-store']
    );
}
```

Une simple requête SQL ou un tableau Grafana sur ces journaux montre ensuite les outils les plus utilisés, les profils choisis et les langues demandées.

## API JavaScript

```js
window.Sienna.open();                  // ouvre le menu
window.Sienna.close();
window.Sienna.reset();                 // remet tous les réglages à zéro
await window.Sienna.translate("en");   // traduit la page
await window.Sienna.restoreTranslation();
window.Sienna.destroy();               // retire le widget et ses effets
document.addEventListener("sienna:ready", (event) => { /* event.detail = API */ });
```

## Accessibilité du widget lui-même

- Le bouton annonce son rôle, son état (ouvert ou fermé) et la présence de réglages actifs.
- Le menu est un dialogue modal (motif APG Dialog). Le focus y entre à l'ouverture et Tab y reste. Échap le ferme et le focus revient au bouton. Le reste de la page devient `inert`.
- Les choix exclusifs sont des `radiogroup` qu'on parcourt aux flèches. Les options sont des boutons `aria-pressed` et les interrupteurs des `role="switch"`.
- Chaque changement est annoncé aux lecteurs d'écran par une zone `role="status"`.
- Les cibles mesurent au moins 44 × 44 px et le focus est visible partout (double anneau noir et jaune).
- Le contraste est d'au moins 4,5:1, en mode clair comme en mode sombre du système. Le mode contraste élevé de Windows (`forced-colors`) est pris en charge.
- À 320 px de large ou en zoom 400 %, le menu passe en plein écran, sans défilement horizontal.
- Les animations du widget respectent `prefers-reduced-motion`.
- Les infobulles se ferment avec Échap (WCAG 1.4.13).

Un widget aide les visiteurs, mais il ne rend pas un site conforme au RGAA à lui seul : les corrections dans les applications restent nécessaires.

## Développement

```bash
npm install
npm run demo        # site de test : http://localhost:5173/demo/
npm run build       # dist/sienna.js + dist/locales/
npm run typecheck
npm run lint
npm test            # 33 tests de bout en bout (axe-core, clavier, outils, traduction, mobile)
```

Le site de test (`demo/`) représente une commune fictive, « Valbrune ». Il contient une page d'accueil (bandeau défilant, carrousel, GIF animé, FAQ), un formulaire avec validation, un long article (tableaux, citations, abréviations, passage en anglais), une application à une page qui imite Angular, et une déclaration d'accessibilité. Les pages sont générées par `node tools/make-demo.js` et le GIF par `node tools/make-gif.js`.

Les tests utilisent Chromium via `playwright-core`. Si le navigateur n'est pas trouvé automatiquement, indiquez son chemin dans `CHROMIUM_PATH`.

### Structure du code

```
src/
  entry.ts              démarrage, API publique, suivi des navigations
  core/                 configuration, état (profils + choix manuels), outils DOM
  page/                 feuille de style générée, agrandissement du texte
  features/             lecture vocale, guide/masque/infobulles, médias, structure
  translate/            Google, LibreTranslate / point d'accès maison
  ui/                   hôte Shadow DOM, panneau, contrôles ARIA, pictogrammes, CSS
  i18n/ + locales/      textes du menu (français inclus, autres langues à la demande)
```

Les textes du menu ont pour clé la phrase anglaise. Le français est complet. Les 50 autres langues reprennent les traductions de Sienna v2 quand elles existent, et affichent l'anglais sinon.

## Licence

MIT, voir [LICENSE](LICENSE).
