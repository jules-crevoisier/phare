# Statistiques d'utilisation

Pour savoir quels outils servent vraiment, Phare peut compter les usages avec un **pixel invisible** : à chaque action utile, il envoie une requête GET à l'adresse que vous indiquez (un GIF de 1 × 1 px, par exemple), l'action étant passée dans l'adresse. Votre serveur n'a plus qu'à compter.

```html
<script src="/assets/phare/phare.js" data-asw-stats="/stats/phare.gif" defer></script>
```

Sans `data-asw-stats`, rien n'est envoyé.

## Événements

| `e` (événement) | `k` (objet) | `v` (valeur) |
|---|---|---|
| `load` : widget affiché, une fois par session de navigation | | |
| `open` : menu ouvert | | |
| `setting` : réglage modifié | `fontScale`, `color`, `links`… | `1.2`, `dark`, `true`… |
| `profile` : profil activé ou coupé | `vision`, `dyslexia`… | `on` ou `off` |
| `reset` : tout réinitialisé | | |
| `structure` : vue « structure de la page » ouverte | | |
| `hide` : bouton masqué | | |
| `translate` : page traduite | code de langue | |
| `menu-language` : langue du menu changée | code de langue | |

Chaque appel porte aussi `s` (nom du site, sans le chemin), `l` (langue de la page) et `r` (valeur aléatoire contre le cache).

## Vie privée

- Aucun cookie : la requête part avec `credentials: "omit"`, même vers le site lui-même (son cookie de session ne part pas).
- Aucun identifiant, aucune adresse de page, aucun référent.
- Rien n'est envoyé si le navigateur demande de ne pas être suivi (Do Not Track ou Global Privacy Control).

Côté serveur, ne conservez pas l'adresse IP. Dans ces conditions, ces mesures restent anonymes et ne nécessitent pas de bandeau de consentement ; faites-le confirmer par votre délégué à la protection des données.

## Exemple avec Symfony

```php
#[Route('/stats/phare.gif', methods: ['GET'])]
public function pixel(Request $request, LoggerInterface $statsLogger): Response
{
    $statsLogger->info('phare', array_intersect_key(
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

## Exemple avec Nginx seul

Sans application, Nginx peut écrire les appels dans un journal dédié et renvoyer une réponse vide :

```nginx
log_format phare '$time_iso8601 $arg_e $arg_k $arg_v $arg_s $arg_l';

location = /stats/phare.gif {
    access_log /var/log/nginx/phare.log phare;
    add_header Cache-Control no-store;
    return 204;
}
```
