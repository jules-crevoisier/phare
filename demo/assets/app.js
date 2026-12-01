/*
 * Mini application à une page, pour reproduire le comportement d'une appli Angular :
 * vues rendues côté client, routes par hash, contenu ajouté en continu.
 * Sert à vérifier que le widget suit le contenu dynamique (taille du texte, traduction, GIF).
 */

(function () {
    "use strict";

    var outlet = document.getElementById("app-outlet");
    var links = document.querySelectorAll("[data-route]");
    var live = document.getElementById("app-live");
    var feedTimer = null;

    var dossiers = [
        { ref: "ARR-2026-0412", objet: "Arrêté de circulation – rue des Tilleuls", service: "Voirie", statut: "Signé", date: "2026-11-28" },
        { ref: "ARR-2026-0409", objet: "Occupation du domaine public – marché de Noël", service: "Commerce", statut: "En relecture", date: "2026-11-26" },
        { ref: "ARR-2026-0405", objet: "Fermeture temporaire du gymnase Jean-Moulin", service: "Sports", statut: "Brouillon", date: "2026-11-24" },
        { ref: "ARR-2026-0398", objet: "Stationnement réservé – travaux réseau d'eau", service: "Voirie", statut: "Signé", date: "2026-11-19" },
        { ref: "ARR-2026-0391", objet: "Horaires d'ouverture de la médiathèque", service: "Culture", statut: "Publié", date: "2026-11-14" },
        { ref: "ARR-2026-0385", objet: "Délégation de signature – service État civil", service: "Ressources humaines", statut: "Publié", date: "2026-11-10" }
    ];

    var events = [
        "Nouveau dossier déposé par le service Voirie.",
        "L'arrêté ARR-2026-0409 a été envoyé en relecture juridique.",
        "Rappel : la commission de sécurité se réunit jeudi à 14 h.",
        "Le parapheur électronique contient 3 documents en attente.",
        "Publication au recueil des actes administratifs effectuée.",
        "Un commentaire a été ajouté sur l'arrêté ARR-2026-0405."
    ];

    var views = {
        accueil: function () {
            return '<h1 tabindex="-1">Tableau de bord</h1>' +
                '<p class="lead">Bonjour Camille. Voici l\'activité de votre service aujourd\'hui.</p>' +
                '<div class="kpis">' +
                kpi("12", "arrêtés en cours") + kpi("4", "à signer aujourd'hui") + kpi("37", "publiés ce mois-ci") + kpi("2", "recours en instruction") +
                "</div>" +
                '<h2>Activité en direct <span class="pulse" aria-hidden="true"></span></h2>' +
                '<p class="small-print">Cette liste s\'enrichit toutes les 5 secondes, comme une application connectée à un serveur.</p>' +
                '<ul class="feed" id="feed" aria-live="off"></ul>' +
                '<h2>Raccourcis</h2>' +
                '<p><button class="btn" type="button" id="new-arrete">Créer un arrêté</button> ' +
                '<button class="btn secondary" type="button" id="notify">Afficher une notification</button></p>';
        },
        dossiers: function () {
            var rows = dossiers.map(function (d) {
                return "<tr><td>" + d.ref + '</td><td><a href="#/dossiers">' + d.objet + "</a></td><td>" + d.service +
                    "</td><td>" + d.statut + '</td><td class="num"><time datetime="' + d.date + '">' + frenchDate(d.date) + "</time></td></tr>";
            }).join("");
            return '<h1 tabindex="-1">Dossiers</h1>' +
                '<div class="field"><label for="filter">Filtrer par objet ou service</label>' +
                '<input id="filter" type="search" autocomplete="off" placeholder="Ex. : voirie"></div>' +
                '<p id="count" role="status"></p>' +
                '<div class="table-wrap"><table><caption>Arrêtés du service, du plus récent au plus ancien</caption>' +
                '<thead><tr><th scope="col">Référence</th><th scope="col">Objet</th><th scope="col">Service</th><th scope="col">Statut</th><th scope="col" class="num">Date</th></tr></thead>' +
                '<tbody id="rows">' + rows + "</tbody></table></div>";
        },
        parametres: function () {
            return '<h1 tabindex="-1">Paramètres</h1>' +
                '<div class="tabs"><div role="tablist" aria-label="Paramètres du compte">' +
                '<button role="tab" id="t1" aria-controls="p1" aria-selected="true">Profil</button>' +
                '<button role="tab" id="t2" aria-controls="p2" aria-selected="false" tabindex="-1">Notifications</button>' +
                '<button role="tab" id="t3" aria-controls="p3" aria-selected="false" tabindex="-1">Signature</button></div>' +
                '<div role="tabpanel" id="p1" aria-labelledby="t1"><div class="field"><label for="nom">Nom affiché</label><input id="nom" value="Camille Durand" autocomplete="name"></div>' +
                '<div class="field"><label for="service">Service</label><select id="service"><option>Voirie</option><option>État civil</option><option>Culture</option></select></div></div>' +
                '<div role="tabpanel" id="p2" aria-labelledby="t2" hidden><p class="choice"><input type="checkbox" id="n1" checked><label for="n1">Recevoir un courriel pour chaque arrêté à signer</label></p>' +
                '<p class="choice"><input type="checkbox" id="n2"><label for="n2">Résumé hebdomadaire</label></p></div>' +
                '<div role="tabpanel" id="p3" aria-labelledby="t3" hidden><p>Votre certificat de signature expire le <strong>12 mars 2027</strong>.</p>' +
                '<button class="btn secondary" type="button" data-open-dialog="renew">Renouveler le certificat</button></div></div>';
        }
    };

    function kpi(value, label) {
        return '<div class="kpi"><strong>' + value + "</strong>" + label + "</div>";
    }

    function frenchDate(iso) {
        var parts = iso.split("-");
        var months = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
        return Number(parts[2]) + " " + months[Number(parts[1]) - 1] + " " + parts[0];
    }

    function toast(message) {
        var zone = document.getElementById("toasts");
        var item = document.createElement("div");
        item.className = "toast";
        item.textContent = message;
        zone.appendChild(item);
        live.textContent = message;
        window.setTimeout(function () { item.remove(); }, 6000);
    }

    function render() {
        var route = (location.hash.replace("#/", "") || "accueil").split("?")[0];
        if (!views[route]) {
            route = "accueil";
        }
        window.clearInterval(feedTimer);
        outlet.innerHTML = views[route]();
        links.forEach(function (link) {
            link.toggleAttribute("aria-current", link.dataset.route === route);
            if (link.dataset.route === route) {
                link.setAttribute("aria-current", "page");
            }
        });
        document.title = outlet.querySelector("h1").textContent + " – Espace agents – Valbrune";
        outlet.querySelector("h1").focus();

        if (route === "accueil") {
            var feed = document.getElementById("feed");
            var n = 0;
            var add = function () {
                var item = document.createElement("li");
                var time = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
                item.innerHTML = "<strong>" + time + "</strong> – " + events[n++ % events.length];
                feed.prepend(item);
            };
            add();
            add();
            feedTimer = window.setInterval(add, 5000);
            document.getElementById("notify").addEventListener("click", function () {
                toast("Votre arrêté a bien été enregistré.");
            });
            document.getElementById("new-arrete").addEventListener("click", function () {
                toast("Le formulaire de création s'ouvrira dans la version finale.");
            });
        }
        if (route === "dossiers") {
            var input = document.getElementById("filter");
            var count = document.getElementById("count");
            var update = function () {
                var query = input.value.toLowerCase();
                var visible = 0;
                document.querySelectorAll("#rows tr").forEach(function (row) {
                    var match = row.textContent.toLowerCase().indexOf(query) !== -1;
                    row.hidden = !match;
                    visible += match ? 1 : 0;
                });
                count.textContent = visible + " dossier(s) affiché(s)";
            };
            input.addEventListener("input", update);
            update();
        }
        if (route === "parametres") {
            // Les onglets et la modale sont branchés par site.js : on le relance sur la nouvelle vue.
            document.dispatchEvent(new Event("demo:rebind"));
        }
    }

    window.addEventListener("hashchange", render);
    render();
})();
