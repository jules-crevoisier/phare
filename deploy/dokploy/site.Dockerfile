# Site de Prisme (présentation, documentation, démonstration) pour Dokploy.
# Deux étapes : construction (Node 22, npm ci, npm run docs:build) puis service
# statique minimal avec Caddy. Contexte de build : la racine du dépôt.

FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Le site est servi à la racine de son domaine (et non sous /prisme/ comme sur GitHub Pages).
ENV PRISME_BASE=/
RUN npm run docs:build \
 && test -f docs/.vitepress/dist/index.html \
 && test -f docs/.vitepress/dist/dist/prisme.js

FROM caddy:2-alpine AS runtime
# Utilisateur non privilégié ; Caddy écoute sur :8080, la capability de bind est inutile.
RUN apk add --no-cache libcap \
 && setcap -r /usr/bin/caddy \
 && apk del libcap \
 && addgroup -g 10001 site \
 && adduser -D -u 10001 -G site -h /srv/site -s /sbin/nologin site
WORKDIR /srv/site
COPY --from=build --chown=site:site /app/docs/.vitepress/dist ./
COPY --chown=site:site deploy/dokploy/Caddyfile /etc/caddy/Caddyfile
USER site
EXPOSE 8080
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]
