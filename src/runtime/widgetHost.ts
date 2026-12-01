/**
 * Hôte permanent du widget.
 * Le Shadow DOM isole le menu du CSS du site, et data-turbo-permanent
 * empêche Symfony Turbo de le supprimer à chaque navigation.
 */

import { pluginConfig } from "@/globals/pluginConfig";
import { WIDGET_HOST_ID } from "@/enum/Selectors";

let host: HTMLElement | null = null;
let shadow: ShadowRoot | null = null;

/** Élément hôte actuellement monté dans la page. */
export function getWidgetHost(): HTMLElement | null {
    return host;
}

/** Racine shadow du widget, une fois montée. */
export function getWidgetShadow(): ShadowRoot | null {
    return shadow;
}

/**
 * Cherche un élément dans le menu, jamais dans la page hôte.
 *
 * @param selector - Sélecteur CSS interne au widget
 * @returns Élément trouvé, ou null
 */
export function queryWidget<T extends Element = Element>(selector: string): T | null {
    const found = shadow?.querySelector(selector) ?? null;
    return found instanceof Element ? found as T : null;
}

/**
 * Cherche tous les éléments internes correspondant au sélecteur.
 *
 * @param selector - Sélecteur CSS interne au widget
 * @returns Liste, vide si le widget n'est pas monté
 */
export function queryWidgetAll(selector: string): Element[] {
    if (!shadow) {
        return [];
    }
    return Array.from(shadow.querySelectorAll(selector));
}

/**
 * Pose le nonce CSP sur une balise style, quand Symfony en fournit un.
 *
 * @param style - Balise style à autoriser
 */
export function stampNonce(style: HTMLStyleElement): void {
    if (pluginConfig.cspNonce) {
        style.setAttribute("nonce", pluginConfig.cspNonce);
    }
}

/**
 * Crée l'hôte s'il manque, et le rattache au body.
 *
 * @returns Racine shadow prête à recevoir le menu
 */
export function ensureWidgetHost(): ShadowRoot {
    const existing = document.getElementById(WIDGET_HOST_ID);
    host = existing ?? document.createElement("div");
    host.id = WIDGET_HOST_ID;
    host.setAttribute("data-turbo-permanent", "");
    host.setAttribute("data-asw-ignore", "");
    host.setAttribute("translate", "no");
    host.style.cssText = [
        "position:fixed",
        "inset:0",
        "z-index:2147483646",
        "pointer-events:none",
        "margin:0",
        "padding:0",
        "border:0",
        "background:transparent"
    ].join(";");

    shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

    if (!host.isConnected) {
        document.body.appendChild(host);
    }

    return shadow;
}

/** Retire le widget de la page. */
export function destroyWidgetHost(): void {
    host?.remove();
    host = null;
    shadow = null;
}
