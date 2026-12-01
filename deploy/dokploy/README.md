# Site de Prisme sur Dokploy

1. Dans un projet Dokploy : **Create Service → Compose**.
2. **Source** : fournisseur **Git**, `https://github.com/jules-crevoisier/prisme.git`, branche `main`
   (ou fournisseur **GitHub** pour redéployer à chaque push).
3. **Compose Path** : `deploy/dokploy/docker-compose.yml`, type `docker-compose`.
4. **Domains** : le domaine voulu (par exemple `prisme.exemple.fr`), service `site`, port `8080`,
   HTTPS activé.
5. **Deploy**.

Vérification : la page d'accueil répond, et `/dist/prisme.js` aussi (le widget est chargé sur
chaque page du site).
