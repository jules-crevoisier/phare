/**
 * Petits outils DOM partagés par le widget.
 */

import { config } from "@/core/config";

export const HOST_ID = "asw-widget-host";

/** Sélecteur de tous les éléments de la page, sauf l'hôte du widget. */
export const PAGE = `body :not(#${HOST_ID})`;

/**
 * Éléments qui affichent des icônes par une police : on ne change jamais leur police
 * ni leur graisse, sinon les pictogrammes deviennent des carrés.
 */
export const ICON_FONTS = [
    "[class*='icon']", "[class*='Icon']", ".fa", "[class^='fa-']", "[class*=' fa-']",
    ".material-icons", "[class*='material-symbols']", ".glyphicon", ".bi", "[class^='bi-']",
    ".mdi", ".ion", ".octicon", ".feather", ".bx", ".ri", "[aria-hidden='true']", "i:empty"
].map((selector) => `:not(${selector})`).join("");

/** Balises dont le contenu n'est jamais du texte lisible. */
export const SKIP_TAGS = new Set([
    "SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "SVG", "MATH", "IFRAME", "OBJECT", "CANVAS", "VIDEO", "AUDIO"
]);

/**
 * Indique si un nœud fait partie du widget (hôte ou contenu shadow).
 *
 * @param node - Nœud à tester
 * @returns true pour un nœud du widget
 */
export function isWidgetNode(node: Node | null): boolean {
    const root = node?.getRootNode();
    if (root instanceof ShadowRoot && root.host.id === HOST_ID) {
        return true;
    }
    return node instanceof Element && node.closest(`#${HOST_ID}`) !== null;
}

/**
 * Indique si un événement vient du widget.
 *
 * @param event - Événement de la page
 * @returns true si le widget est sur son chemin
 */
export function fromWidget(event: Event): boolean {
    return event.composedPath().some((node) => node instanceof HTMLElement && node.id === HOST_ID);
}

/**
 * Crée ou remplace une feuille de style du widget dans le head de la page.
 * Elle est recréée si le framework l'a retirée (Turbo, routeur).
 *
 * @param id - Identifiant unique de la feuille
 * @param css - Contenu ; vide pour la retirer
 */
export function setPageStyle(id: string, css: string): void {
    let style = document.getElementById(id) as HTMLStyleElement | null;
    if (!css) {
        style?.remove();
        return;
    }
    if (!style) {
        style = document.createElement("style");
        style.id = id;
        if (config.nonce) {
            style.nonce = config.nonce;
        }
    }
    if (style.textContent !== css) {
        style.textContent = css;
    }
    if (!style.isConnected) {
        (document.head ?? document.documentElement).appendChild(style);
    }
}

/**
 * Crée un élément avec ses attributs et ses enfants.
 *
 * @param tag - Balise
 * @param attrs - Attributs ; une valeur false ou undefined est ignorée
 * @param children - Texte ou éléments enfants
 * @returns Élément prêt à insérer
 */
export function h<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    attrs: Record<string, string | number | boolean | undefined> = {},
    ...children: (Node | string | null | undefined | false)[]
): HTMLElementTagNameMap[K] {
    const element = document.createElement(tag);
    for (const [name, value] of Object.entries(attrs)) {
        if (value === false || value === undefined) {
            continue;
        }
        element.setAttribute(name, value === true ? "" : String(value));
    }
    for (const child of children) {
        if (child) {
            element.append(child);
        }
    }
    return element;
}

/**
 * Regroupe des appels rapprochés en un seul, au prochain temps mort.
 *
 * @param fn - Fonction à appeler
 * @param delay - Attente en millisecondes
 * @returns Fonction différée
 */
export function debounce(fn: () => void, delay: number): () => void {
    let timer = 0;
    return () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(fn, delay);
    };
}
