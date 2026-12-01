<script setup lang="ts">
/**
 * Page d'accueil de Prisme : accroche, essai en direct, installation,
 * chiffres clés, fonctions, engagements d'accessibilité, origine du projet.
 */
import { withBase } from 'vitepress'

const repoUrl = 'https://github.com/jules-crevoisier/prisme'

/** Ouvre le vrai widget chargé sur la page. */
function tryIt(): void {
  const prisme = (window as Window & { Prisme?: { open: () => void } }).Prisme
  prisme?.open()
}

const stats = [
  { value: '25 Ko', label: 'compressé, sans dépendance' },
  { value: '0', label: 'erreur axe-core WCAG 2.2 AA' },
  { value: '33', label: 'tests de bout en bout' },
  { value: '50', label: 'langues pour le menu' }
]

const features = [
  { tone: 'vermilion', title: 'Sept profils', text: 'Malvoyance, non-voyant, dyslexie, TDAH, épilepsie, troubles cognitifs, handicap moteur. Un clic, puis des réglages fins.' },
  { tone: 'ochre', title: 'Texte', text: 'Taille de 80 à 200 % sans zoomer la mise en page, interligne, espacement WCAG 1.4.12, police lisible ou dyslexie.' },
  { tone: 'sage', title: 'Couleurs', text: 'Contrastes sombre, clair et élevé, inversion, niveaux de gris, saturation. Le menu garde ses propres couleurs.' },
  { tone: 'ink', title: 'Lecture', text: 'Lecture vocale sur le poste, guide et masque de lecture qui suivent la souris et le clavier, infobulles, gros curseur.' },
  { tone: 'vermilion', title: 'Navigation', text: 'Liste des titres, régions et liens de la page pour y aller directement. Liens, titres et focus mis en évidence.' },
  { tone: 'ochre', title: 'Traduction', text: 'Un bouton séparé traduit toute la page : Google sans clé, ou votre LibreTranslate pour que rien ne sorte de chez vous.' },
  { tone: 'sage', title: 'Statistiques sobres', text: 'Un pixel invisible compte les usages, sans cookie ni identifiant. Do Not Track respecté.' },
  { tone: 'ink', title: 'Partout', text: 'HTML, Symfony et Turbo, Angular, React, Vue. Shadow DOM : le site ne casse pas le menu, le menu ne touche pas au site.' }
]

const promises = [
  'Dialogue modal au sens de l\'APG : le focus entre, reste, et revient au bouton.',
  'Choix aux flèches (radiogroup), interrupteurs role="switch", boutons aria-pressed.',
  'Chaque changement annoncé aux lecteurs d\'écran.',
  'Cibles de 44 px, focus en double anneau, contrastes AA en clair comme en sombre.',
  'Plein écran à 320 px et à 400 % de zoom, contraste élevé de Windows pris en charge.',
  'Raccourci Ctrl + Alt + A, ignoré pendant la saisie.'
]
</script>

<template>
  <div class="landing">
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-text">
        <p class="eyebrow"><span class="dot" aria-hidden="true"></span> Libre · MIT · 25 Ko</p>
        <h1 id="hero-title">L'accessibilité, <em>en une ligne</em> de code.</h1>
        <p class="lead">
          Prisme ajoute à n'importe quel site un menu d'accessibilité complet :
          profils, contrastes, lecture vocale, police dyslexie, traduction de la page.
          Il est lui-même conforme WCAG 2.2 AA, et il ne pèse rien.
        </p>
        <div class="actions">
          <button type="button" class="btn primary" @click="tryIt">Essayer sur cette page</button>
          <a class="btn" :href="withBase('/guide/installation')">Installer</a>
          <a class="btn ghost" :href="repoUrl">Code source</a>
        </div>
        <p class="hint">Ou appuyez sur <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>A</kbd>.</p>
      </div>
      <figure class="hero-shot">
        <div class="spectrum" aria-hidden="true"><span></span><span></span><span></span></div>
        <img :src="withBase('/img/panneau.png')" width="440" height="760" alt="Le menu Prisme ouvert : réglages du menu, profils Malvoyance, Dyslexie, TDAH, Épilepsie, puis les réglages du texte.">
      </figure>
    </section>

    <section class="install" aria-labelledby="install-title">
      <h2 id="install-title">Une balise, et c'est tout</h2>
      <p>Le script se charge en différé, ne bloque pas la page, et lit ses réglages dans ses attributs.</p>
      <div class="sheet"><slot name="install" /></div>
    </section>

    <section class="stats" aria-label="Chiffres clés">
      <dl>
        <div v-for="stat in stats" :key="stat.label">
          <dt>{{ stat.label }}</dt>
          <dd>{{ stat.value }}</dd>
        </div>
      </dl>
    </section>

    <section class="features" aria-labelledby="features-title">
      <h2 id="features-title">Tout ce qu'on attend d'un menu d'accessibilité</h2>
      <ul>
        <li v-for="feature in features" :key="feature.title" :class="feature.tone">
          <h3>{{ feature.title }}</h3>
          <p>{{ feature.text }}</p>
        </li>
      </ul>
    </section>

    <section class="split" aria-labelledby="shots-title">
      <h2 id="shots-title" class="sr-only">Captures</h2>
      <figure>
        <img :src="withBase('/img/contraste.png')" width="1280" height="800" loading="lazy" alt="Une page en contraste sombre : fond noir, texte blanc, liens jaunes ; le menu garde ses couleurs.">
        <figcaption>Contraste sombre appliqué à toute la page, menu intact.</figcaption>
      </figure>
      <figure>
        <img :src="withBase('/img/langues.png')" width="1280" height="800" loading="lazy" alt="Le bouton de traduction ouvert : recherche de langue, version originale, puis English, Deutsch, Español.">
        <figcaption>La traduction a son propre bouton, avec recherche de langue.</figcaption>
      </figure>
    </section>

    <section class="promise" aria-labelledby="promise-title">
      <div>
        <h2 id="promise-title">Accessible lui-même, et vérifié</h2>
        <p>Un menu d'accessibilité qui ne l'est pas, ça arrive souvent. Prisme est testé à chaque modification : audit axe-core, clavier, lecteur d'écran, mobile, contraste élevé.</p>
        <a class="btn" :href="withBase('/guide/accessibilite')">Voir les engagements</a>
      </div>
      <ul>
        <li v-for="item in promises" :key="item">{{ item }}</li>
      </ul>
    </section>

    <section class="origin" aria-labelledby="origin-title">
      <h2 id="origin-title">D'où vient Prisme</h2>
      <p>
        Prisme est né pour rendre accessibles des applications internes Symfony et Angular,
        avec un menu aussi complet que ceux des grands sites publics, mais libre et hébergé chez soi.
        Il part de <a href="https://github.com/bennyluk/Sienna-Accessibility-Widget">Sienna</a>, de Benny Luk,
        réécrit entièrement en version 3. Les deux sont publiés sous licence MIT.
      </p>
      <div class="actions">
        <a class="btn primary" :href="withBase('/guide/')">Lire la documentation</a>
        <a class="btn ghost" :href="withBase('/demo/index.html')">Ouvrir le site de démonstration</a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.landing {
  --gap: clamp(64px, 9vw, 120px);
  max-width: 1180px;
  margin: 0 auto;
  padding: 24px 24px 96px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

h1, h2, h3 {
  color: var(--vp-c-text-1);
  letter-spacing: -0.02em;
}

h2 {
  font-size: clamp(28px, 3.4vw, 40px);
  line-height: 1.1;
  margin: 0 0 16px;
}

/* ---------- Accroche ---------- */
.hero {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: 48px;
  align-items: center;
  padding-top: clamp(24px, 6vw, 72px);
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 20px;
  padding: 6px 14px;
  border: 1px solid var(--vp-c-border);
  border-radius: 999px;
  background: var(--vp-c-bg-elv);
  font-size: 14px;
  font-weight: 700;
  color: var(--vp-c-text-2);
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--prisme-sage);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--prisme-sage) 25%, transparent);
}

.hero h1 {
  margin: 0;
  font-size: clamp(42px, 6.4vw, 78px);
  line-height: 0.98;
  font-weight: 700;
  letter-spacing: -0.035em;
}

.hero h1 em {
  font-style: italic;
  color: var(--prisme-vermilion-text);
}

.lead {
  max-width: 34em;
  margin: 24px 0 32px;
  font-size: clamp(18px, 1.6vw, 21px);
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.btn {
  display: inline-flex;
  align-items: center;
  min-height: 48px;
  padding: 0 22px;
  border: 2px solid var(--vp-c-text-1);
  border-radius: 12px;
  background: var(--vp-c-bg-elv);
  color: var(--vp-c-text-1);
  font: inherit;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  transition: transform .15s ease, box-shadow .15s ease;
}

.btn:hover {
  transform: translateY(-1px);
  box-shadow: 4px 4px 0 var(--prisme-ochre);
}

.btn.primary {
  background: var(--vp-button-brand-bg);
  border-color: var(--vp-button-brand-bg);
  color: var(--vp-button-brand-text);
}

.btn.primary:hover {
  box-shadow: 4px 4px 0 var(--prisme-vermilion);
}

.btn.ghost {
  border-color: var(--vp-c-border);
  background: transparent;
}

.hint {
  margin: 16px 0 0;
  font-size: 15px;
  color: var(--vp-c-text-2);
}

kbd {
  padding: 1px 6px;
  border: 1px solid var(--vp-c-border);
  border-bottom-width: 2px;
  border-radius: 5px;
  background: var(--vp-c-bg-elv);
  font: inherit;
  font-weight: 700;
}

.hero-shot {
  position: relative;
  margin: 0;
  justify-self: center;
}

.hero-shot img {
  position: relative;
  width: min(380px, 100%);
  height: auto;
  border-radius: 18px;
  border: 1px solid var(--vp-c-border);
  box-shadow: var(--prisme-shadow-float);
}

.spectrum {
  position: absolute;
  inset: 12% -12% auto 8%;
  height: 70%;
  display: grid;
  grid-template-rows: repeat(3, 1fr);
  transform: rotate(-8deg);
  opacity: .9;
}

.spectrum span:nth-child(1) { background: var(--prisme-vermilion); }
.spectrum span:nth-child(2) { background: var(--prisme-ochre); }
.spectrum span:nth-child(3) { background: var(--prisme-sage); }

.spectrum span {
  clip-path: polygon(0 40%, 100% 0, 100% 100%, 0 60%);
}

/* ---------- Installation ---------- */
.install {
  margin-top: var(--gap);
  text-align: center;
}

.install > p {
  margin: 0 auto 28px;
  max-width: 36em;
  color: var(--vp-c-text-2);
  font-size: 18px;
}

.sheet {
  max-width: 820px;
  margin: 0 auto;
  text-align: left;
  border-radius: 16px;
  box-shadow: var(--prisme-shadow-sheet);
}

.sheet :deep(.vp-code-group),
.sheet :deep(div[class*='language-']) {
  margin: 0 !important;
}

/* ---------- Chiffres ---------- */
.stats {
  margin-top: var(--gap);
  padding: 32px;
  border-radius: 20px;
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
}

.stats dl {
  margin: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 24px;
}

.stats div {
  display: flex;
  flex-direction: column-reverse;
  gap: 4px;
  padding-left: 16px;
  border-left: 3px solid var(--prisme-ochre);
}

.stats div:nth-child(2) { border-color: var(--prisme-vermilion); }
.stats div:nth-child(3) { border-color: var(--prisme-sage); }

.stats dd {
  margin: 0;
  font-size: clamp(32px, 4vw, 48px);
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.03em;
}

.stats dt {
  font-size: 15px;
  opacity: .85;
}

/* ---------- Fonctions ---------- */
.features {
  margin-top: var(--gap);
}

.features ul {
  list-style: none;
  margin: 32px 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.features li {
  position: relative;
  padding: 24px 22px 22px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg-elv);
  box-shadow: var(--prisme-shadow-sheet);
  overflow: hidden;
}

.features li::before {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  height: 5px;
  background: var(--tone);
}

.features li.vermilion { --tone: var(--prisme-vermilion); }
.features li.ochre { --tone: var(--prisme-ochre); }
.features li.sage { --tone: var(--prisme-sage); }
.features li.ink { --tone: var(--vp-c-text-1); }

.features h3 {
  margin: 0 0 8px;
  font-size: 19px;
}

.features p {
  margin: 0;
  font-size: 15.5px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

/* ---------- Captures ---------- */
.split {
  margin-top: var(--gap);
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.split figure {
  margin: 0;
}

.split img {
  width: 100%;
  height: auto;
  border-radius: 14px;
  border: 1px solid var(--vp-c-border);
  box-shadow: var(--prisme-shadow-sheet);
}

.split figcaption {
  margin-top: 10px;
  font-size: 15px;
  color: var(--vp-c-text-2);
}

/* ---------- Engagements ---------- */
.promise {
  margin-top: var(--gap);
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: 48px;
  align-items: start;
}

.promise p {
  margin: 0 0 24px;
  font-size: 18px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.promise ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 10px;
}

.promise li {
  padding: 14px 18px 14px 48px;
  position: relative;
  border-radius: 12px;
  background: var(--vp-c-bg-elv);
  border: 1px solid var(--vp-c-divider);
  line-height: 1.5;
}

.promise li::before {
  content: "";
  position: absolute;
  left: 18px;
  top: 18px;
  width: 14px;
  height: 8px;
  border-left: 3px solid var(--prisme-sage);
  border-bottom: 3px solid var(--prisme-sage);
  transform: rotate(-45deg);
}

/* ---------- Origine ---------- */
.origin {
  margin-top: var(--gap);
  padding: clamp(28px, 5vw, 56px);
  border-radius: 24px;
  border: 1px solid var(--vp-c-border);
  background:
    linear-gradient(100deg, color-mix(in srgb, var(--prisme-vermilion) 12%, transparent), transparent 40%),
    var(--vp-c-bg-elv);
}

.origin p {
  max-width: 44em;
  margin: 0 0 28px;
  font-size: 18px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.origin a:not(.btn) {
  color: var(--vp-c-text-1);
  font-weight: 700;
}

@media (max-width: 960px) {
  .hero, .promise {
    grid-template-columns: 1fr;
  }
  .features ul {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .stats dl {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .features ul, .split {
    grid-template-columns: 1fr;
  }
  .spectrum {
    display: none;
  }
}
</style>
