# Traduction de la page

Un bouton « globe », placé au-dessus du bouton d'accessibilité, ouvre la liste des langues. Une recherche filtre la liste (« espa » trouve Español), et « Version originale » revient au texte d'origine. Le bouton affiche la langue en cours (FR, EN…).

Rien n'est chargé ni envoyé tant que le visiteur n'a pas choisi une langue. Son choix est retenu pour les pages suivantes.

## Choisir le service

| Service | Ce qu'il faut | Où part le texte |
|---|---|---|
| `google` (par défaut) | Rien | Chez Google |
| `libretranslate` | Un serveur LibreTranslate | Chez vous |
| `endpoint` | Une route sur votre serveur | Là où votre route l'envoie |
| `off` (ou `false`, `none`, `0`) | — | Nulle part : ni bouton, ni script Google, aucune requête |

### Google

Le traducteur de sites de Google, gratuit et sans clé, comme sur de nombreux sites publics.

::: warning Confidentialité
Tout le texte affiché part chez Google. À éviter pour des contenus internes ou des données personnelles.
:::

- Autorisez `translate.google.com`, `translate.googleapis.com` et `translate-pa.googleapis.com` dans la CSP.
- Ne fonctionne pas sur un réseau sans accès à Internet.
- Google ne propose plus officiellement ce service aux nouveaux sites : il marche, mais sans garantie.

### LibreTranslate

[LibreTranslate](https://github.com/LibreTranslate/LibreTranslate) est un serveur de traduction libre, à héberger chez vous. Le texte ne sort pas de votre réseau, sans quota ni abonnement.

```bash
docker run -d -p 5000:5000 libretranslate/libretranslate --load-only fr,en,es,de,ar,pt,it
```

```html
<script src="/assets/phare/phare.js"
        data-asw-translate-url="https://traduction.exemple.fr"
        defer></script>
```

Une adresse sans service explicite désigne LibreTranslate. Prévoyez 2 à 4 Go de mémoire selon le nombre de langues.

### Votre propre route

Votre serveur reçoit les textes et appelle le moteur de son choix (DeepL, Azure, LibreTranslate…), avec une clé qui ne quitte jamais le serveur. C'est aussi l'endroit pour ajouter un cache ou des quotas.

```html
<script src="/assets/phare/phare.js"
        data-asw-translate="endpoint"
        data-asw-translate-url="/api/traduction"
        defer></script>
```

Le contrat :

```http
POST /api/traduction
Content-Type: application/json

{ "texts": ["Bonjour", "Démarches"], "source": "fr", "target": "en" }
```

```json
{ "translations": ["Hello", "Procedures"] }
```

## Comment Phare traduit (LibreTranslate et route maison)

- Il relève les textes de la page, ainsi que les attributs `alt`, `title`, `placeholder`, `aria-label` et la valeur des boutons.
- Il les envoie par lots (40 textes ou 3 500 caractères), trois requêtes au plus en même temps.
- Il garde chaque traduction en cache pour la session : une page déjà vue se traduit instantanément.
- Il suit le contenu ajouté ensuite (vues Angular, réponses Ajax, navigation Turbo).
- Il met à jour l'attribut `lang` de la page, pour les lecteurs d'écran et la lecture vocale.
- Il rétablit le texte d'origine sans recharger la page.

Pour qu'une zone ne soit jamais traduite, ajoutez-lui `translate="no"` ou la classe `notranslate`. Le code (`code`, `pre`, `kbd`), les champs de saisie et les zones éditables ne sont jamais traduits.
