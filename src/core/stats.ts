/**
 * Statistiques d'utilisation, par pixel invisible.
 *
 * Chaque action utile (ouverture du menu, outil activé, profil, traduction)
 * appelle l'adresse configurée (un GIF de 1 × 1 px, par exemple), avec l'action
 * en paramètres. Le serveur n'a qu'à compter les appels.
 *
 * Respect de la vie privée : aucun cookie (credentials: "omit", y compris vers
 * le site lui-même), aucun identifiant,
 * aucune adresse de page (seulement le nom du site), pas de référent, et rien
 * n'est envoyé si le navigateur demande de ne pas être suivi (DNT ou GPC).
 */

import { config } from "@/core/config";

const SESSION_FLAG = "asw-stats-load";

/**
 * Envoie un événement.
 *
 * @param event - Action, par exemple "open" ou "setting"
 * @param key - Objet de l'action, par exemple "fontScale"
 * @param value - Nouvelle valeur, par exemple "1.2"
 */
export function track(event: string, key = "", value = ""): void {
    if (!config.statsUrl || optedOut()) {
        return;
    }
    const params = new URLSearchParams({ e: event, s: location.hostname });
    if (key) {
        params.set("k", key);
    }
    if (value) {
        params.set("v", value);
    }
    params.set("l", document.documentElement.lang || "");
    // Empêche le navigateur ou un proxy de servir le pixel depuis son cache.
    params.set("r", Math.random().toString(36).slice(2, 10));

    const separator = config.statsUrl.includes("?") ? "&" : "?";
    // Une simple requête GET vers le pixel, sans aucun cookie, même vers le site
    // lui-même (une balise img enverrait le cookie de session de l'application).
    // no-cors : la réponse est ignorée, aucun en-tête CORS n'est nécessaire.
    void fetch(`${config.statsUrl}${separator}${params.toString()}`, {
        method: "GET",
        mode: "no-cors",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        cache: "no-store",
        keepalive: true
    }).catch(() => undefined);
}

/** Compte un affichage du widget, une seule fois par session de navigation. */
export function trackLoad(): void {
    try {
        if (sessionStorage.getItem(SESSION_FLAG)) {
            return;
        }
        sessionStorage.setItem(SESSION_FLAG, "1");
    } catch {
        // Stockage bloqué : on compte quand même ce chargement.
    }
    track("load");
}

/** Indique si le visiteur a demandé à ne pas être suivi. */
function optedOut(): boolean {
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    return nav.doNotTrack === "1" || nav.globalPrivacyControl === true;
}
