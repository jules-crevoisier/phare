<script setup lang="ts">
/**
 * Page d'accueil du site, sur la grille de celle de Colombe. Les blocs de code
 * (installation) viennent de docs/index.md par un emplacement nommé, pour profiter
 * de la coloration et du bouton « Copier » de VitePress.
 */
import { withBase } from 'vitepress'
import PrismMark from './PrismMark.vue'
import ShotFrame from './ShotFrame.vue'
import '../landing.css'

const repoUrl = 'https://github.com/jules-crevoisier/prisme'

/** Ouvre le vrai widget, chargé sur chaque page du site. */
function tryIt(): void {
  (window as Window & { Prisme?: { open: () => void } }).Prisme?.open()
}

const selfFacts = [
  {
    title: 'Un vrai dialogue, au sens de l’APG',
    text: 'À l’ouverture, le focus entre dans le menu et y reste ; Échap le ferme et le rend au bouton. Le reste de la page devient inerte.'
  },
  {
    title: 'Des contrôles que les lecteurs d’écran connaissent',
    text: 'Groupes de choix parcourus aux flèches, interrupteurs, boutons à bascule : uniquement des motifs ARIA standard, sans rôle inventé.'
  },
  {
    title: 'Chaque changement est annoncé',
    text: '« Contraste sombre : activé », « Taille du texte 120 % » : une zone de statut prévient sans déplacer le focus.'
  },
  {
    title: 'Lisible partout',
    text: 'Contrastes AA en clair comme en sombre, cibles de 44 px, focus en double anneau, contraste élevé de Windows pris en charge.'
  },
  {
    title: 'Plein écran sur téléphone',
    text: 'À 320 px de large ou à 400 % de zoom, le menu occupe l’écran, sans défilement horizontal.'
  },
  {
    title: 'Vérifié à chaque modification',
    text: '33 tests de bout en bout : audit axe-core WCAG 2.2 AA, clavier, mobile, traduction. Zéro violation, ou la modification ne passe pas.'
  }
]

const tools = [
  { title: 'Taille du texte', text: 'De 80 à 200 %. Seul le texte grandit : la mise en page reste en place, même sur le contenu chargé ensuite.' },
  { title: 'Contrastes', text: 'Sombre, clair, élevé, inversé, niveaux de gris, saturation. Le menu garde ses propres couleurs.' },
  { title: 'Police et espacement', text: 'Police lisible ou adaptée à la dyslexie, interligne, espacement du critère WCAG 1.4.12.' },
  { title: 'Lecture vocale', text: 'Le bloc cliqué, ou l’élément atteint au clavier, est lu par la synthèse du navigateur. Rien ne quitte le poste.' },
  { title: 'Guide et masque de lecture', text: 'Une bande qui suit la ligne lue, à la souris comme au clavier, ou tout le reste de la page assombri.' },
  { title: 'Calme', text: 'Animations, GIF, vidéos et SVG animés arrêtés d’un geste. Images masquées si besoin.' },
  { title: 'Structure de la page', text: 'Titres, régions et liens, pour aller droit au bon endroit.' },
  { title: 'Repères visuels', text: 'Liens et titres surlignés, focus renforcé, gros curseur, infobulles qui affichent les descriptions.' },
  { title: 'Traduction', text: 'Un bouton à part traduit toute la page, par Google ou par votre propre serveur.' }
]

const profiles = [
  { name: 'Malvoyance', text: 'Texte à 130 %, contraste élevé, liens surlignés, focus renforcé, gros curseur.' },
  { name: 'Non-voyant', text: 'Lecture vocale, focus renforcé, titres surlignés.' },
  { name: 'Dyslexie', text: 'Police adaptée, espacement, interligne 1,75, guide de lecture.' },
  { name: 'TDAH', text: 'Masque de lecture, animations arrêtées, couleurs adoucies.' },
  { name: 'Épilepsie', text: 'Animations arrêtées, couleurs adoucies.' },
  { name: 'Troubles cognitifs', text: 'Titres et liens surlignés, police lisible, infobulles, animations arrêtées.' },
  { name: 'Handicap moteur', text: 'Focus renforcé, gros curseur, texte à 120 %.' }
]

const integrationFacts = [
  {
    title: 'Une balise, des attributs',
    text: 'Position, couleur, raccourci, lien vers votre déclaration d’accessibilité : tout se règle avec des attributs data-asw-*.',
    link: '/guide/configuration',
    label: 'Toutes les options'
  },
  {
    title: 'Symfony, Turbo, Angular',
    text: 'Le widget survit au remplacement du body par Turbo et suit les vues des applications à une page.',
    link: '/guide/installation',
    label: 'Installation par framework'
  },
  {
    title: 'Traduction chez vous',
    text: 'Branchez un serveur LibreTranslate ou une route Symfony : le texte de vos pages ne sort pas de votre réseau.',
    link: '/guide/traduction',
    label: 'Choisir le service de traduction'
  },
  {
    title: 'Des statistiques qui n’espionnent pas',
    text: 'Un pixel invisible compte les outils utilisés, sans cookie ni identifiant. Do Not Track respecté.',
    link: '/guide/statistiques',
    label: 'Statistiques d’utilisation'
  }
]

const comparison = [
  { label: 'Licence', prisme: 'MIT, libre', sienna: 'MIT, libre', saas: 'Abonnement' },
  { label: 'Hébergement', prisme: 'Chez vous, un fichier', sienna: 'Chez vous ou CDN', saas: 'Chez l’éditeur' },
  { label: 'Poids', prisme: '25 Ko compressés', sienna: '203 Ko minifiés', saas: 'Variable, plusieurs scripts' },
  { label: 'Traduction de la page', prisme: 'Google ou votre serveur', sienna: '—', saas: 'Souvent en option payante' },
  { label: 'Données envoyées', prisme: 'Aucune par défaut', sienna: '—', saas: 'Selon l’éditeur' }
]
</script>

<template>
  <div class="pr">
    <!-- ─── Ouverture ─────────────────────────────────────────────── -->
    <section class="pr-hero" aria-labelledby="pr-hero-title">
      <div class="pr-wrap pr-hero-grid">
        <PrismMark class="pr-hero-mark" />
        <div class="pr-hero-text">
          <p class="stamp pr-rise">Widget libre · MIT</p>
          <h1 id="pr-hero-title" class="pr-display pr-rise">
            Chaque visiteur règle la page <em>à sa vue</em>.
          </h1>
          <p class="pr-lede pr-rise">
            Prisme ajoute à vos sites et applications un menu d’accessibilité complet :
            taille du texte, contrastes, police adaptée à la dyslexie, lecture vocale,
            traduction de la page. Une ligne à ajouter, rien à héberger ailleurs.
          </p>
          <div class="pr-actions pr-rise">
            <button type="button" class="pr-btn pr-btn--primary" @click="tryIt">Essayer sur cette page</button>
            <a class="pr-btn pr-btn--ghost" :href="withBase('/guide/installation')">Installer</a>
          </div>
          <ul class="pr-signals pr-rise" aria-label="En bref">
            <li>25 Ko, sans dépendance</li>
            <li>WCAG 2.2 AA vérifié</li>
            <li>Aucune donnée envoyée par défaut</li>
            <li>Raccourci <kbd>Ctrl</kbd> <kbd>Alt</kbd> <kbd>A</kbd></li>
          </ul>
        </div>
      </div>

      <div class="pr-wrap pr-hero-shot">
        <ShotFrame
          class="pr-only-desktop"
          src="/img/accueil.png"
          alt="Le site d’une commune avec le menu Prisme ouvert à droite : réglages du menu, puis les profils Malvoyance, Non-voyant, Dyslexie et TDAH."
          :width="2880"
          :height="1800"
          eager
        />
        <ShotFrame
          class="pr-only-mobile"
          device="phone"
          src="/img/mobile.png"
          alt="Le menu Prisme sur téléphone, en plein écran : réglages du menu, puis les profils."
          :width="780"
          :height="1688"
          eager
        />
      </div>
    </section>

    <!-- ─── Origine ───────────────────────────────────────────────── -->
    <section class="pr-section pr-origin" aria-labelledby="pr-origin-title">
      <div class="pr-wrap pr-split">
        <div>
          <p class="stamp">Pourquoi Prisme existe</p>
          <h2 id="pr-origin-title" class="pr-title">
            Les menus d’accessibilité <em>se louent</em>. Celui-ci se garde.
          </h2>
        </div>
        <div class="pr-prose">
          <p>
            Les sites publics affichent souvent un petit bouton bleu qui ouvre un menu
            d’accessibilité. Derrière, il y a presque toujours un service sur abonnement,
            chargé depuis les serveurs de l’éditeur, qui voit passer chaque page.
          </p>
          <p>
            Pour des applications internes, en Symfony ou en Angular, ce n’était pas
            envisageable. Le projet libre le plus proche, Sienna, avait les bonnes idées
            mais pesait 200 Ko et n’avait pas été pensé pour des applications qui changent de vue sans recharger la page.
          </p>
          <p class="pr-prose-strong">
            Prisme le reprend entièrement, avec une règle : un menu d’accessibilité doit être
            irréprochable lui-même, et ne rien envoyer à personne sans qu’on le lui demande.
          </p>
        </div>
      </div>
    </section>

    <!-- ─── Accessible lui-même ───────────────────────────────────── -->
    <section class="pr-section pr-night" aria-labelledby="pr-self-title">
      <div class="pr-wrap">
        <div class="pr-head">
          <p class="stamp stamp--night">Accessible lui-même</p>
          <h2 id="pr-self-title" class="pr-title">
            Un menu d’accessibilité <em>qui l’est vraiment</em>.
          </h2>
          <p class="pr-lede">
            Trop de ces menus piègent le clavier ou restent muets pour les lecteurs d’écran.
            Prisme suit les motifs du W3C, et le prouve à chaque modification.
          </p>
        </div>
        <ul class="pr-facts">
          <li v-for="fact in selfFacts" :key="fact.title" class="pr-fact">
            <h3>{{ fact.title }}</h3>
            <p>{{ fact.text }}</p>
          </li>
        </ul>
        <p class="pr-night-more">
          <a :href="withBase('/guide/accessibilite')">Les engagements et leurs limites connues</a>
        </p>
      </div>
    </section>

    <!-- ─── Pour les visiteurs ────────────────────────────────────── -->
    <section class="pr-section" aria-labelledby="pr-tools-title">
      <div class="pr-wrap">
        <div class="pr-head">
          <p class="stamp">Pour les visiteurs</p>
          <h2 id="pr-tools-title" class="pr-title">
            La page s’adapte, <em>pas l’inverse</em>.
          </h2>
          <p class="pr-lede">
            Chacun règle ce dont il a besoin, et retrouve ses réglages à la visite suivante.
            Rien à installer, aucun compte à créer.
          </p>
        </div>

        <figure class="pr-figure">
          <ShotFrame
            src="/img/dyslexie.png"
            alt="Un article avec le profil Dyslexie : police adaptée, lettres et mots espacés, et une bande translucide qui souligne la ligne lue."
            :width="2880"
            :height="1800"
          />
          <figcaption>Le profil Dyslexie : police adaptée, espacement, et un guide qui suit la ligne lue.</figcaption>
        </figure>

        <ul class="pr-index">
          <li v-for="tool in tools" :key="tool.title">
            <h3>{{ tool.title }}</h3>
            <p>{{ tool.text }}</p>
          </li>
        </ul>

        <div class="pr-pair">
          <figure class="pr-figure">
            <ShotFrame
              src="/img/contraste.png"
              alt="Le même article en contraste sombre : fond noir, texte blanc, liens jaunes soulignés."
              :width="2880"
              :height="1800"
            />
            <figcaption>Contraste sombre : toute la page, d’un seul geste.</figcaption>
          </figure>
          <figure class="pr-figure">
            <ShotFrame
              src="/img/structure.png"
              alt="La vue Structure de la page : onglets Titres, Régions et Liens, puis la liste des titres de l’article."
              :width="2880"
              :height="1800"
            />
            <figcaption>La structure de la page, pour aller droit au bon titre.</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <!-- ─── Profils ───────────────────────────────────────────────── -->
    <section class="pr-section pr-apps" aria-labelledby="pr-profiles-title">
      <div class="pr-wrap pr-apps-grid">
        <div>
          <p class="stamp">Profils</p>
          <h2 id="pr-profiles-title" class="pr-title pr-title--sm">
            Un geste pour commencer, <em>puis le réglage fin</em>.
          </h2>
          <p class="pr-lede">
            Un profil active plusieurs réglages d’un coup. Chacun peut ensuite les ajuster
            un par un : ses choix passent par-dessus ceux du profil.
          </p>
          <dl class="pr-apps-list">
            <div v-for="profile in profiles" :key="profile.name">
              <dt>{{ profile.name }}</dt>
              <dd>{{ profile.text }}</dd>
            </div>
          </dl>
        </div>
        <figure class="pr-figure">
          <ShotFrame
            src="/img/langues.png"
            alt="Le bouton de traduction ouvert : recherche de langue, version originale, puis English, Deutsch, Español."
            :width="2880"
            :height="1800"
          />
          <figcaption>La traduction a son propre bouton, avec une recherche de langue.</figcaption>
        </figure>
      </div>
    </section>

    <!-- ─── Pour les intégrateurs ─────────────────────────────────── -->
    <section class="pr-section pr-admin" aria-labelledby="pr-admin-title">
      <div class="pr-wrap">
        <div class="pr-head">
          <p class="stamp">Pour les équipes</p>
          <h2 id="pr-admin-title" class="pr-title">
            Une ligne dans le gabarit, <em>et c’est tout</em>.
          </h2>
          <p class="pr-lede">
            Le script se charge en différé et vit dans un Shadow DOM : il ne bloque pas la
            page, le CSS du site ne le casse pas, et il ne touche pas au CSS du site.
          </p>
        </div>

        <div class="pr-admin-grid">
          <div class="pr-admin-code">
            <h3 class="pr-subtitle">Installer</h3>
            <div class="vp-doc pr-code">
              <slot name="install" />
            </div>
            <p class="pr-requirements">
              Navigateurs : Chrome et Edge 90+, Firefox 90+, Safari 14+. Aucun polyfill.
            </p>
          </div>
          <ul class="pr-admin-facts">
            <li v-for="fact in integrationFacts" :key="fact.title">
              <h3>{{ fact.title }}</h3>
              <p>{{ fact.text }}</p>
              <a :href="withBase(fact.link)">{{ fact.label }}</a>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- ─── Comparaison ───────────────────────────────────────────── -->
    <section class="pr-section" aria-labelledby="pr-compare-title">
      <div class="pr-wrap">
        <div class="pr-head">
          <p class="stamp">Comparaison</p>
          <h2 id="pr-compare-title" class="pr-title pr-title--sm">
            Prisme, Sienna, les services sur abonnement.
          </h2>
          <p class="pr-lede">
            Seulement ce que nous pouvons vérifier. Les services commerciaux offrent aussi
            un support et des audits ; Prisme fait le choix du libre et de l’auto-hébergement.
          </p>
        </div>
        <ul class="pr-compare-cards">
          <li v-for="row in comparison" :key="row.label">
            <h3>{{ row.label }}</h3>
            <dl>
              <div class="pr-compare-us"><dt>Prisme</dt><dd>{{ row.prisme }}</dd></div>
              <div><dt>Sienna 2</dt><dd>{{ row.sienna }}</dd></div>
              <div><dt>Services sur abonnement</dt><dd>{{ row.saas }}</dd></div>
            </dl>
          </li>
        </ul>
        <div class="pr-table-scroll" role="region" aria-labelledby="pr-compare-title" tabindex="0">
          <table class="pr-table">
            <thead>
              <tr>
                <th scope="col"><span class="pr-sr">Critère</span></th>
                <th scope="col" class="pr-table-us">Prisme</th>
                <th scope="col">Sienna 2</th>
                <th scope="col">Services sur abonnement</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in comparison" :key="row.label">
                <th scope="row">{{ row.label }}</th>
                <td class="pr-table-us">{{ row.prisme }}</td>
                <td>{{ row.sienna }}</td>
                <td>{{ row.saas }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- ─── Logiciel libre ────────────────────────────────────────── -->
    <section class="pr-section pr-open" aria-labelledby="pr-open-title">
      <div class="pr-wrap pr-open-grid">
        <div>
          <p class="stamp">Logiciel libre</p>
          <h2 id="pr-open-title" class="pr-title">
            Libre, <em>et fait pour être repris</em>.
          </h2>
          <p class="pr-lede">
            Prisme est distribué sous licence MIT, comme Sienna dont il est issu : utilisez-le,
            modifiez-le, intégrez-le à vos produits. Les traductions du menu et les retours de
            personnes qui utilisent des aides techniques sont particulièrement bienvenus.
          </p>
          <div class="pr-actions">
            <a class="pr-btn pr-btn--primary" :href="withBase('/guide/')">Lire la documentation</a>
            <a class="pr-btn pr-btn--ghost" :href="repoUrl">Voir le code source</a>
            <a class="pr-btn pr-btn--ghost" :href="withBase('/demo/index.html')">Site de démonstration</a>
          </div>
        </div>
        <PrismMark class="pr-open-mark" />
      </div>
    </section>

    <!-- ─── Pied de page ──────────────────────────────────────────── -->
    <footer class="pr-footer">
      <div class="pr-wrap pr-footer-grid">
        <div class="pr-footer-brand">
          <p class="pr-footer-name">
            <img :src="withBase('/logo.svg')" alt="" width="28" height="28">
            Prisme
          </p>
          <p>Widget d’accessibilité libre, à ajouter en une ligne sur n’importe quel site.</p>
          <p>Ce site n’utilise ni cookie, ni statistiques, ni ressource externe.</p>
        </div>
        <nav aria-label="Documentation">
          <h2>Documentation</h2>
          <ul>
            <li><a :href="withBase('/guide/installation')">Installation</a></li>
            <li><a :href="withBase('/guide/configuration')">Configuration</a></li>
            <li><a :href="withBase('/guide/traduction')">Traduction</a></li>
            <li><a :href="withBase('/guide/accessibilite')">Accessibilité du widget</a></li>
          </ul>
        </nav>
        <nav aria-label="Projet">
          <h2>Projet</h2>
          <ul>
            <li><a :href="repoUrl">Code source</a></li>
            <li><a :href="`${repoUrl}/blob/main/CHANGELOG.md`">Journal des versions</a></li>
            <li><a :href="`${repoUrl}/blob/main/SECURITY.md`">Signaler une faille</a></li>
            <li><a :href="withBase('/contribuer')">Contribuer</a></li>
          </ul>
        </nav>
      </div>
      <div class="pr-wrap pr-footer-legal">
        <p>
          Distribué sous <a :href="`${repoUrl}/blob/main/LICENSE`">licence MIT</a>. Issu de
          <a href="https://github.com/bennyluk/Sienna-Accessibility-Widget">Sienna</a>, de Benny Luk.
          Polices Newsreader et Instrument Sans sous licence SIL OFL 1.1.
        </p>
      </div>
    </footer>
  </div>
</template>
