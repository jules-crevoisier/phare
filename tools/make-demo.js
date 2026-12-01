/**
 * Génère les pages du site de test (demo/*.html) à partir d'un gabarit commun.
 * Le site représente une commune fictive, « Valbrune ».
 *
 *   node tools/make-demo.js
 */

const fs = require("fs");
const path = require("path");

const NAV = [
    ["index.html", "Accueil"],
    ["demarches.html", "Démarches"],
    ["actualites.html", "Actualités"],
    ["application.html", "Espace agents"],
    ["accessibilite.html", "Accessibilité"]
];

function layout({ file, title, body, scripts = "" }) {
    const nav = NAV.map(([href, label]) =>
        `<li><a href="${href}"${href === file ? ' aria-current="page"' : ""}>${label}</a></li>`).join("\n                ");
    return `<!doctype html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title} – Ville de Valbrune</title>
    <meta name="description" content="Site de test du widget d'accessibilité : commune fictive de Valbrune.">
    <link rel="icon" href="assets/logo.svg">
    <link rel="stylesheet" href="assets/site.css">
    <!-- Widget d'accessibilité : une seule ligne à ajouter dans le layout du site. -->
    <script src="../dist/sienna.js" data-asw-statement="accessibilite.html" defer></script>
</head>
<body>
    <nav class="skip-links" aria-label="Accès rapide">
        <a href="#contenu">Aller au contenu</a>
        <a href="#menu">Aller au menu</a>
        <a href="#recherche">Aller à la recherche</a>
    </nav>

    <header>
    <div class="topbar">
        <div class="container">
            <span>Site de démonstration – commune fictive</span>
            <span><a href="tel:+33100000000">01 00 00 00 00</a> · Mairie ouverte du lundi au samedi</span>
        </div>
    </div>

    <div class="site-header">
        <div class="container">
            <a class="brand" href="index.html">
                <img src="assets/logo.svg" alt="" width="56" height="56">
                <span><strong>Ville de Valbrune</strong><span>Mairie et services publics</span></span>
            </a>
            <form class="search" role="search" action="index.html">
                <label class="sr-only" for="recherche">Rechercher sur le site</label>
                <input id="recherche" name="q" type="search" placeholder="Rechercher une démarche, un service…" autocomplete="off">
                <button type="submit">Rechercher</button>
            </form>
        </div>
    </div>
    </header>

    <nav class="main-nav" id="menu" aria-label="Menu principal">
        <div class="container">
            <ul>
                ${nav}
            </ul>
        </div>
    </nav>

    <main id="contenu" tabindex="-1">
        <div class="container">
${body}
        </div>
    </main>

    <footer class="site-footer">
        <div class="container">
            <div class="cols">
                <section aria-labelledby="f-mairie">
                    <h2 id="f-mairie">Mairie de Valbrune</h2>
                    <address>1 place de la République<br>99000 Valbrune (commune fictive)</address>
                    <p>Du lundi au vendredi de 8 h 30 à 17 h 30,<br>le samedi de 9 h à 12 h.</p>
                </section>
                <section aria-labelledby="f-liens">
                    <h2 id="f-liens">Liens utiles</h2>
                    <ul>
                        <li><a href="demarches.html">Toutes les démarches</a></li>
                        <li><a href="actualites.html">Actualités</a></li>
                        <li><a href="accessibilite.html">Accessibilité : partiellement conforme</a></li>
                    </ul>
                </section>
                <section aria-labelledby="f-suivre">
                    <h2 id="f-suivre">Nous suivre</h2>
                    <ul>
                        <li><a href="#contenu">Lettre d'information</a></li>
                        <li><a href="#contenu">Flux RSS des actualités</a></li>
                    </ul>
                </section>
            </div>
            <p class="legal">© 2026 Ville de Valbrune – site fictif réalisé pour tester un widget d'accessibilité. Aucune démarche réelle n'est traitée.</p>
        </div>
    </footer>
    <script src="assets/site.js" defer></script>${scripts}
</body>
</html>
`;
}

const pages = {};

pages["index.html"] = {
    title: "Accueil",
    body: `
            <div class="ticker" aria-hidden="true"><p>Info travaux : la rue des Tilleuls est fermée à la circulation du 1er au 19 décembre · Marché de Noël sur la place de la République du 12 au 24 décembre · Collecte des sapins le 8 janvier</p></div>

            <section class="hero" aria-labelledby="titre">
                <div>
                    <h1 id="titre">Bienvenue à Valbrune</h1>
                    <p class="lead">Vos démarches en ligne, l'actualité de la commune et tous les services de la mairie, accessibles à toutes et à tous.</p>
                    <p><a class="btn" href="demarches.html">Faire une démarche</a> <a class="btn secondary" href="actualites.html">Lire l'actualité</a></p>
                </div>
                <img class="banner" src="assets/hero.svg" alt="Illustration : l'hôtel de ville de Valbrune entouré d'immeubles, sous un soleil d'hiver." width="600" height="340">
            </section>

            <div class="alert warning" role="note" style="margin-top:2rem">
                <h2 style="margin:0 0 .25rem;font-size:1.1rem">Alerte météo</h2>
                <p style="margin:0">Vigilance orange <abbr title="neige et verglas">N/V</abbr> jusqu'à demain 6 h. Les navettes scolaires sont suspendues ce matin.</p>
            </div>

            <h2>Démarches les plus demandées</h2>
            <div class="grid">
                ${card("Acte de naissance", "Recevez une copie intégrale ou un extrait par courrier, gratuitement.", "État civil", "demarches.html")}
                ${card("Inscription scolaire", "Inscrivez votre enfant en maternelle ou en élémentaire pour la rentrée 2027.", "Éducation", "demarches.html")}
                ${card("Carte d'identité", "Prenez rendez-vous pour une carte d'identité ou un passeport.", "Titres", "demarches.html")}
                ${card("Signaler un problème", "Nid-de-poule, éclairage en panne, dépôt sauvage : prévenez les services.", "Cadre de vie", "demarches.html")}
            </div>

            <h2>À la une</h2>
            <div class="grid">
                ${news("assets/news-1.svg", "Trois arbres stylisés sur une pelouse.", "Le parc des Saules s'agrandit", "28 novembre 2026", "Environnement")}
                ${news("assets/news-2.svg", "", "Nouveau guichet numérique à la mairie", "24 novembre 2026", "Services")}
                ${news("assets/news-3.svg", "Diagramme en barres montrant une hausse.", "Budget participatif : les résultats", "20 novembre 2026", "Vie locale")}
            </div>

            <h2>La commune en images</h2>
            <div class="carousel" data-carousel aria-roledescription="carrousel" aria-label="Photos de la commune">
                <div class="slides">
                    <div role="group" aria-roledescription="diapositive" aria-label="1 sur 3"><figure><img src="assets/hero.svg" alt="Vue de l'hôtel de ville." width="600" height="340" style="width:100%"><figcaption>L'hôtel de ville, rénové en 2024.</figcaption></figure></div>
                    <div role="group" aria-roledescription="diapositive" aria-label="2 sur 3"><figure><img src="assets/news-1.svg" alt="Le parc des Saules." width="400" height="220" style="width:100%"><figcaption>Le parc des Saules au printemps.</figcaption></figure></div>
                    <div role="group" aria-roledescription="diapositive" aria-label="3 sur 3"><figure><img src="assets/news-3.svg" alt="Graphique du budget participatif." width="400" height="220" style="width:100%"><figcaption>Les projets lauréats du budget participatif.</figcaption></figure></div>
                </div>
                <div class="controls">
                    <button class="btn secondary" type="button" data-carousel-prev>Précédente</button>
                    <button class="btn secondary" type="button" data-carousel-toggle aria-pressed="false">Mettre en pause</button>
                    <button class="btn secondary" type="button" data-carousel-next>Suivante</button>
                    <p data-carousel-status class="sr-only" aria-live="polite"></p>
                </div>
            </div>

            <h2>Animation de test</h2>
            <figure>
                <img src="assets/animation.gif" alt="Animation : un rectangle bleu traverse l'image de gauche à droite." width="240" height="96">
                <figcaption>Un GIF animé, pour vérifier l'outil « Arrêter les animations ». <span class="pulse" aria-hidden="true"></span></figcaption>
            </figure>

            <h2>Questions fréquentes</h2>
            <details><summary>Comment obtenir une attestation de domicile ?</summary><p>La mairie ne délivre plus d'attestation de domicile depuis 2000. Un justificatif de moins de trois mois (facture d'énergie, avis d'imposition) suffit dans la plupart des démarches.</p></details>
            <details><summary>Où déposer mes encombrants ?</summary><p>La déchetterie intercommunale, chemin des Prés, est ouverte du mardi au samedi. Un enlèvement à domicile est possible sur rendez-vous pour les personnes de plus de 70 ans ou en situation de handicap.</p></details>
            <details><summary>Le widget d'accessibilité enregistre-t-il mes données ?</summary><p>Non. Vos réglages sont gardés dans votre navigateur uniquement. La traduction automatique, si vous l'utilisez, envoie le texte de la page au service de traduction.</p></details>
`
};

pages["demarches.html"] = {
    title: "Demande d'acte d'état civil",
    body: `
            <nav class="breadcrumb" aria-label="Fil d'Ariane"><ol><li><a href="index.html">Accueil</a></li><li><a href="demarches.html">Démarches</a></li><li aria-current="page">Acte d'état civil</li></ol></nav>
            <h1>Demande d'acte d'état civil</h1>
            <p class="lead">Recevez gratuitement une copie d'acte de naissance, de mariage ou de décès enregistré à Valbrune.</p>
            <p>Tous les champs sont obligatoires, sauf mention « facultatif ». Durée : 5 minutes environ.</p>

            <div id="error-summary" class="error-summary" tabindex="-1" hidden>
                <h2 style="margin-top:0">Le formulaire contient des erreurs</h2>
                <ul></ul>
            </div>
            <div id="form-success" class="success" tabindex="-1" hidden>
                <h2 style="margin-top:0">Demande envoyée</h2>
                <p>Votre numéro de suivi : <strong id="ref"></strong>. Vous recevrez l'acte par courrier sous 10 jours ouvrés.</p>
            </div>

            <form class="form" data-validate novalidate>
                <fieldset>
                    <legend>Acte demandé</legend>
                    <div class="field" role="radiogroup" aria-labelledby="type-label">
                        <span class="label" id="type-label">Type d'acte</span>
                        <p class="choice"><input type="radio" name="type" id="type-n" value="naissance" checked><label for="type-n">Naissance</label></p>
                        <p class="choice"><input type="radio" name="type" id="type-m" value="mariage"><label for="type-m">Mariage</label></p>
                        <p class="choice"><input type="radio" name="type" id="type-d" value="deces"><label for="type-d">Décès</label></p>
                    </div>
                    <div class="field">
                        <label for="format">Format</label>
                        <span class="help" id="format-help">La copie intégrale reprend toutes les mentions de l'acte.</span>
                        <select id="format" aria-describedby="format-help">
                            <option>Copie intégrale</option>
                            <option>Extrait avec filiation</option>
                            <option>Extrait sans filiation</option>
                            <option>Extrait plurilingue</option>
                        </select>
                    </div>
                    <div class="field">
                        <label for="date-acte">Date de l'événement</label>
                        <span class="help" id="date-help">Format attendu : jj/mm/aaaa.</span>
                        <input id="date-acte" type="date" aria-describedby="date-help date-acte-error" required data-required="Indiquez la date de l'événement.">
                        <p class="error" id="date-acte-error" hidden></p>
                    </div>
                </fieldset>

                <fieldset>
                    <legend>Personne concernée</legend>
                    <div class="field">
                        <label for="nom">Nom de naissance</label>
                        <input id="nom" autocomplete="family-name" aria-describedby="nom-error" required data-required="Indiquez le nom de naissance.">
                        <p class="error" id="nom-error" hidden></p>
                    </div>
                    <div class="field">
                        <label for="prenoms">Prénoms</label>
                        <span class="help" id="prenoms-help">Dans l'ordre de l'état civil, séparés par des virgules.</span>
                        <input id="prenoms" autocomplete="given-name" aria-describedby="prenoms-help prenoms-error" required data-required="Indiquez au moins un prénom.">
                        <p class="error" id="prenoms-error" hidden></p>
                    </div>
                </fieldset>

                <fieldset>
                    <legend>Vos coordonnées</legend>
                    <div class="field">
                        <label for="email">Adresse électronique</label>
                        <span class="help" id="email-help">Exemple : prenom.nom@exemple.fr</span>
                        <input id="email" type="email" autocomplete="email" aria-describedby="email-help email-error" required data-required="Indiquez votre adresse électronique." data-invalid="L'adresse électronique doit contenir un @, par exemple prenom.nom@exemple.fr.">
                        <p class="error" id="email-error" hidden></p>
                    </div>
                    <div class="field">
                        <label for="tel">Téléphone (facultatif)</label>
                        <input id="tel" type="tel" autocomplete="tel">
                    </div>
                    <div class="field">
                        <label for="adresse">Adresse postale d'envoi</label>
                        <textarea id="adresse" rows="3" autocomplete="street-address" aria-describedby="adresse-error" required data-required="Indiquez l'adresse où envoyer l'acte."></textarea>
                        <p class="error" id="adresse-error" hidden></p>
                    </div>
                    <div class="field">
                        <label for="motif">Motif de la demande (facultatif)</label>
                        <textarea id="motif" rows="4" placeholder="Par exemple : demande de passeport, mariage, succession…"></textarea>
                    </div>
                </fieldset>

                <div class="field">
                    <p class="choice"><input type="checkbox" id="rgpd" required aria-describedby="rgpd-error" data-required="Acceptez le traitement de vos données pour continuer."><label for="rgpd">J'accepte que mes données soient utilisées pour traiter ma demande.</label></p>
                    <p class="error" id="rgpd-error" hidden></p>
                </div>
                <button class="btn" type="submit">Envoyer la demande</button>
            </form>

            <h2>Autres démarches</h2>
            <div class="grid">
                ${card("Recensement citoyen", "Les jeunes de 16 ans doivent se faire recenser dans les 3 mois.", "Citoyenneté", "demarches.html")}
                ${card("Permis de construire", "Déposez votre dossier d'urbanisme en ligne.", "Urbanisme", "demarches.html")}
                ${card("Location de salle", "Réservez une salle municipale pour un événement associatif.", "Vie associative", "demarches.html")}
            </div>
`
};

pages["actualites.html"] = {
    title: "Le parc des Saules s'agrandit",
    body: `
            <nav class="breadcrumb" aria-label="Fil d'Ariane"><ol><li><a href="index.html">Accueil</a></li><li><a href="actualites.html">Actualités</a></li><li aria-current="page">Le parc des Saules s'agrandit</li></ol></nav>
            <div class="article">
                <article class="content">
                    <header>
                        <p><span class="tag">Environnement</span> · Publié le <time datetime="2026-11-28">28 novembre 2026</time> · Lecture : 4 min</p>
                        <h1>Le parc des Saules s'agrandit de deux hectares</h1>
                        <p class="lead">Après dix-huit mois de travaux, le plus grand espace vert de la commune ouvre une nouvelle partie au public le samedi 12 décembre.</p>
                    </header>
                    <figure>
                        <img src="assets/news-1.svg" alt="Trois arbres sur une grande pelouse, au bord d'un chemin." width="400" height="220" style="width:100%">
                        <figcaption>La nouvelle prairie fleurie, vue depuis l'entrée de la rue des Tilleuls. Illustration : Ville de Valbrune.</figcaption>
                    </figure>
                    <p>Le projet, voté en conseil municipal en 2024, transforme une ancienne friche industrielle en prairie fleurie, avec un verger partagé, une aire de jeux inclusive et un parcours sportif. Il a coûté 1,4 million d'euros, financés à 60 % par la région et l'<abbr title="Agence de l'environnement et de la maîtrise de l'énergie">ADEME</abbr>.</p>

                    <h2>Ce qui change pour les promeneurs</h2>
                    <p>Le parc passe de 5 à 7 hectares. Les nouvelles allées sont toutes accessibles en fauteuil roulant, avec une pente inférieure à 4 % et des bancs tous les 50 mètres.</p>
                    <ul>
                        <li>Une aire de jeux inclusive, avec balançoire nid et jeux sonores ;</li>
                        <li>un verger de 40 arbres fruitiers, en accès libre ;</li>
                        <li>des toilettes publiques adaptées, ouvertes de 8 h à 20 h ;</li>
                        <li>une boucle sportive de 1,2 km, éclairée jusqu'à 22 h.</li>
                    </ul>

                    <h3>Horaires d'ouverture</h3>
                    <div class="table-wrap">
                        <table>
                            <caption>Horaires du parc des Saules selon la saison</caption>
                            <thead><tr><th scope="col">Période</th><th scope="col">Ouverture</th><th scope="col">Fermeture</th></tr></thead>
                            <tbody>
                                <tr><th scope="row">Novembre à février</th><td>8 h</td><td>18 h</td></tr>
                                <tr><th scope="row">Mars, avril, septembre, octobre</th><td>7 h 30</td><td>20 h</td></tr>
                                <tr><th scope="row">Mai à août</th><td>7 h</td><td>22 h</td></tr>
                            </tbody>
                        </table>
                    </div>

                    <h2>Un chantier participatif</h2>
                    <p>Plus de 300 habitants ont participé aux ateliers de conception. Les élèves de l'école Jean-Moulin ont choisi les essences d'arbres, et l'association Valbrune Nature a recensé 42 espèces d'oiseaux sur le site.</p>
                    <blockquote>
                        <p>« Nous voulions un parc où chacun se sente chez soi, quel que soit son âge ou son handicap. »</p>
                        <footer>— Mme Léa Martin, adjointe à l'environnement (personnage fictif)</footer>
                    </blockquote>

                    <h3>Le budget en détail</h3>
                    <div class="table-wrap">
                        <table>
                            <caption>Répartition du financement, en euros</caption>
                            <thead><tr><th scope="col">Financeur</th><th scope="col" class="num">Montant</th><th scope="col" class="num">Part</th></tr></thead>
                            <tbody>
                                <tr><th scope="row">Région</th><td class="num">560 000</td><td class="num">40 %</td></tr>
                                <tr><th scope="row">ADEME</th><td class="num">280 000</td><td class="num">20 %</td></tr>
                                <tr><th scope="row">Commune</th><td class="num">420 000</td><td class="num">30 %</td></tr>
                                <tr><th scope="row">Mécénat</th><td class="num">140 000</td><td class="num">10 %</td></tr>
                            </tbody>
                            <tfoot><tr><th scope="row">Total</th><td class="num">1 400 000</td><td class="num">100 %</td></tr></tfoot>
                        </table>
                    </div>

                    <h2>Inauguration le 12 décembre</h2>
                    <p>Rendez-vous à 10 h à l'entrée nord. Au programme : visite guidée en langue des signes française, plantation d'un arbre par les enfants du conseil municipal des jeunes et goûter offert. Une boucle magnétique sera installée près de l'estrade.</p>
                    <p class="small-print">Texte en petits caractères : en cas d'intempéries, l'inauguration aura lieu à la salle des fêtes. Les informations de dernière minute seront publiées sur cette page avant 8 h.</p>

                    <h2>En savoir plus</h2>
                    <p>Consultez le <a href="#contenu">dossier de presse (PDF, 2,3 Mo)</a> ou écrivez au service des espaces verts : <a href="mailto:espaces-verts@valbrune.example">espaces-verts@valbrune.example</a>.</p>
                    <p lang="en">This paragraph is written in English: it lets you check that page translation and text-to-speech respect the language of each passage.</p>
                </article>
                <aside aria-labelledby="a-lire">
                    <h2 id="a-lire" style="margin-top:0">À lire aussi</h2>
                    <ul>
                        <li><a href="actualites.html">Budget participatif : les résultats</a></li>
                        <li><a href="actualites.html">Collecte des sapins le 8 janvier</a></li>
                        <li><a href="actualites.html">Nouveau guichet numérique à la mairie</a></li>
                    </ul>
                    <h2>Partager</h2>
                    <p><a href="mailto:?subject=Parc%20des%20Saules">Envoyer par courriel</a></p>
                </aside>
            </div>
`
};

pages["application.html"] = {
    title: "Espace agents",
    body: `
            <p class="alert" role="note">Cette page imite une application interne (Angular ou Symfony avec Turbo) : le contenu est rendu en JavaScript, change de vue sans recharger la page, et s'enrichit toutes les 5 secondes.</p>
            <div class="app" style="margin-top:1.5rem">
                <nav aria-label="Menu de l'application">
                    <ul>
                        <li><a href="#/accueil" data-route="accueil">Tableau de bord</a></li>
                        <li><a href="#/dossiers" data-route="dossiers">Dossiers</a></li>
                        <li><a href="#/parametres" data-route="parametres">Paramètres</a></li>
                    </ul>
                </nav>
                <div id="app-outlet"></div>
            </div>
            <div class="toast-zone" id="toasts"></div>
            <p class="sr-only" id="app-live" role="status"></p>
            <dialog id="renew" aria-labelledby="renew-title">
                <h2 id="renew-title" style="margin-top:0">Renouveler le certificat</h2>
                <p>Un code à usage unique sera envoyé sur votre téléphone professionnel.</p>
                <p><button class="btn" type="button" data-close>Envoyer le code</button> <button class="btn secondary" type="button" data-close>Annuler</button></p>
            </dialog>
`,
    scripts: `\n    <script src="assets/app.js" defer></script>`
};

pages["accessibilite.html"] = {
    title: "Déclaration d'accessibilité",
    body: `
            <nav class="breadcrumb" aria-label="Fil d'Ariane"><ol><li><a href="index.html">Accueil</a></li><li aria-current="page">Accessibilité</li></ol></nav>
            <h1>Déclaration d'accessibilité</h1>
            <p>La Ville de Valbrune (commune fictive) s'engage à rendre ses sites internet accessibles conformément à l'article 47 de la loi n° 2005-102 du 11 février 2005.</p>
            <p>Cette déclaration d'accessibilité s'applique au site de démonstration du widget d'accessibilité.</p>

            <h2>État de conformité</h2>
            <p>Ce site est <strong>partiellement conforme</strong> avec le référentiel général d'amélioration de l'accessibilité (<abbr title="Référentiel général d'amélioration de l'accessibilité">RGAA</abbr>), version 4.1.2, en raison des non-conformités énumérées ci-dessous.</p>

            <h2>Résultats des tests</h2>
            <p>L'audit interne réalisé le 1er décembre 2026 révèle que 92 % des critères du RGAA sont respectés.</p>

            <h2>Contenus non accessibles</h2>
            <h3>Non-conformités</h3>
            <ul>
                <li>Le bandeau d'information défilant de la page d'accueil ne peut pas être mis en pause sans le widget (critère 13.8).</li>
                <li>Le GIF animé de démonstration n'a pas de contrôle de pause (critère 13.8).</li>
            </ul>
            <h3>Le widget d'accessibilité</h3>
            <p>Le widget en bas de page permet d'adapter l'affichage : taille du texte, contraste, police adaptée à la dyslexie, lecture vocale, traduction… Il complète l'accessibilité du site mais ne la remplace pas : le site doit rester utilisable avec les réglages de votre navigateur et de vos aides techniques.</p>
            <p>Raccourci clavier pour l'ouvrir : <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>A</kbd>.</p>

            <h2>Établissement de cette déclaration</h2>
            <p>Cette déclaration a été établie le 1er décembre 2026.</p>
            <h3>Technologies utilisées</h3>
            <ul><li>HTML5</li><li>CSS</li><li>JavaScript</li></ul>
            <h3>Environnement de test</h3>
            <div class="table-wrap">
                <table>
                    <caption>Combinaisons de lecteurs d'écran et de navigateurs testées</caption>
                    <thead><tr><th scope="col">Lecteur d'écran</th><th scope="col">Navigateur</th></tr></thead>
                    <tbody>
                        <tr><td>NVDA 2025.3</td><td>Firefox</td></tr>
                        <tr><td>JAWS 2025</td><td>Chrome</td></tr>
                        <tr><td>VoiceOver (macOS 15)</td><td>Safari</td></tr>
                    </tbody>
                </table>
            </div>

            <h2>Retour d'information et contact</h2>
            <p>Si vous n'arrivez pas à accéder à un contenu ou à un service, vous pouvez contacter la mairie pour être orienté vers une alternative accessible ou obtenir le contenu sous une autre forme.</p>
            <ul>
                <li>Courriel : <a href="mailto:accessibilite@valbrune.example">accessibilite@valbrune.example</a></li>
                <li>Adresse : Mairie de Valbrune, 1 place de la République, 99000 Valbrune</li>
            </ul>

            <h2>Voies de recours</h2>
            <p>Si vous constatez un défaut d'accessibilité vous empêchant d'accéder à un contenu ou une fonctionnalité du site, que vous nous le signalez et que vous ne parvenez pas à obtenir une réponse de notre part, vous êtes en droit de faire parvenir vos doléances ou une demande de saisine au Défenseur des droits.</p>
`
};

function card(title, text, tag, href) {
    return `<article class="card"><div class="body"><span class="tag">${tag}</span><h3><a href="${href}">${title}</a></h3><p>${text}</p></div></article>`;
}

function news(img, alt, title, date, tag) {
    return `<article class="card"><img src="${img}" alt="${alt}" width="400" height="220" style="width:100%"><div class="body"><span class="tag">${tag}</span><h3><a href="actualites.html">${title}</a></h3><p class="meta">Publié le ${date}</p></div></article>`;
}

const dir = path.join(__dirname, "..", "demo");
for (const [file, page] of Object.entries(pages)) {
    fs.writeFileSync(path.join(dir, file), layout({ file, ...page }));
    console.log(`demo/${file}`);
}
