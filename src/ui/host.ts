/**
 * Hôte du widget : un élément vide de taille nulle, attaché au body,
 * dont le Shadow DOM isole le menu du CSS du site (et inversement).
 * data-turbo-permanent le préserve lors des navigations Symfony Turbo.
 */

import { HOST_ID } from "@/core/dom";

let host: HTMLElement | null = null;
let root: ShadowRoot | null = null;

/**
 * Crée l'hôte s'il n'existe pas, et le rattache au body s'il en a été retiré.
 *
 * @returns Racine shadow du widget
 */
export function mountHost(): ShadowRoot {
    if (!host) {
        host = document.getElementById(HOST_ID) ?? document.createElement("div");
        host.id = HOST_ID;
        host.setAttribute("data-turbo-permanent", "");
        host.setAttribute("translate", "no");
        host.className = "notranslate";
        for (const [name, value] of [
            ["position", "fixed"], ["top", "0"], ["left", "0"], ["width", "0"], ["height", "0"],
            ["margin", "0"], ["padding", "0"], ["border", "0"], ["z-index", "2147483646"],
            ["display", "block"], ["visibility", "visible"], ["filter", "none"], ["transform", "none"]
        ]) {
            host.style.setProperty(name, value, "important");
        }
        root = host.shadowRoot ?? host.attachShadow({ mode: "open" });
    }
    if (!host.isConnected) {
        document.body.appendChild(host);
    }
    return root as ShadowRoot;
}

/** Indique si le widget est toujours dans la page. */
export function isMounted(): boolean {
    return Boolean(host?.isConnected);
}

/** Élément hôte. */
export function getHost(): HTMLElement | null {
    return host;
}

/** Racine shadow, pour y placer guide, masque et infobulles. */
export function getRoot(): ShadowRoot | null {
    return root;
}

/** Retire le widget de la page. */
export function unmountHost(): void {
    host?.remove();
    host = null;
    root = null;
}
