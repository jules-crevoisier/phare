# Sécurité

## Signaler une faille

Merci de ne pas ouvrir d'issue publique pour une faille de sécurité. Utilisez le [signalement privé de GitHub](https://github.com/jules-crevoisier/prisme/security/advisories/new). Vous recevrez une réponse sous une semaine.

## Ce que fait le widget

- Il ne fait de requête que vers son propre dossier `locales/` (langue du menu autre que le français), vers le service de traduction choisi quand le visiteur traduit la page, et vers le pixel de statistiques si vous l'avez configuré.
- Il n'écrit que dans le `localStorage` (réglages) et le `sessionStorage` (cache de traduction) du site.
- Il n'utilise `innerHTML` que pour ses propres pictogrammes, jamais pour du contenu venu de la page ou du réseau.
- Il respecte le nonce CSP de la page (`data-asw-nonce`).
