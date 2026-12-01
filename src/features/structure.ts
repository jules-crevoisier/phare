/**
 * Structure de la page : titres, régions et liens, pour s'y rendre
 * directement depuis le menu.
 */

import { isWidgetNode } from "@/core/dom";

export interface StructureItem {
    label: string;
    detail: string;
    level: number;
    element: HTMLElement;
}

const LANDMARKS: Record<string, string> = {
    header: "banner", nav: "navigation", main: "main", aside: "complementary",
    footer: "contentinfo", form: "form", search: "search"
};

/**
 * Titres de la page, dans l'ordre du document.
 *
 * @returns Titres visibles
 */
export function getHeadings(): StructureItem[] {
    return visible("h1,h2,h3,h4,h5,h6,[role=heading]").map((element) => {
        const level = Number(element.getAttribute("aria-level") ?? element.tagName.slice(1)) || 2;
        return { label: text(element), detail: `H${level}`, level, element };
    });
}

/**
 * Régions de la page (bannière, navigation, contenu principal…).
 *
 * @returns Régions visibles, avec leur rôle
 */
export function getLandmarks(): StructureItem[] {
    const selector = "header,nav,main,aside,footer,form[aria-label],form[aria-labelledby],search,[role=banner],[role=navigation],[role=main],[role=complementary],[role=contentinfo],[role=search],[role=region][aria-label],section[aria-label],section[aria-labelledby]";
    return visible(selector)
        .filter((element) => {
            const tag = element.tagName.toLowerCase();
            // Un header ou footer imbriqué dans un article n'est pas une région de page.
            return !((tag === "header" || tag === "footer") && !element.getAttribute("role")
                && element.parentElement?.closest("article,aside,main,nav,section"));
        })
        .map((element) => ({
            label: accessibleName(element),
            detail: element.getAttribute("role") ?? LANDMARKS[element.tagName.toLowerCase()] ?? "region",
            level: 1,
            element
        }));
}

/**
 * Liens de la page, sans doublons d'adresse et de texte.
 *
 * @returns Liens visibles
 */
export function getLinks(): StructureItem[] {
    const seen = new Set<string>();
    return visible("a[href]").flatMap((element) => {
        const label = accessibleName(element);
        const href = (element as HTMLAnchorElement).href;
        const key = `${label}|${href}`;
        if (!label || seen.has(key)) {
            return [];
        }
        seen.add(key);
        return [{ label, detail: shortUrl(href), level: 1, element }];
    });
}

/**
 * Amène le focus sur un élément, même s'il n'est pas focusable par nature,
 * et le fait défiler à l'écran.
 *
 * @param element - Destination
 */
export function goTo(element: HTMLElement): void {
    if (!element.matches("a[href],button,input,select,textarea,[tabindex]")) {
        element.setAttribute("tabindex", "-1");
    }
    element.scrollIntoView({ block: "center", behavior: "auto" });
    element.focus({ preventScroll: true });
}

/**
 * Éléments correspondants, visibles, hors widget. L'attribut inert posé par
 * le menu lui-même pendant son ouverture ne compte pas.
 *
 * @param selector - Sélecteur CSS
 * @returns Éléments
 */
function visible(selector: string): HTMLElement[] {
    return Array.from(document.body.querySelectorAll<HTMLElement>(selector)).filter((element) => {
        if (isWidgetNode(element) || element.closest("[hidden],[aria-hidden='true'],[inert]:not([data-asw-inert])")) {
            return false;
        }
        return element.getClientRects().length > 0;
    });
}

/**
 * Nom accessible approché : aria-label, aria-labelledby, puis contenu.
 *
 * @param element - Élément
 * @returns Nom lisible
 */
function accessibleName(element: HTMLElement): string {
    const label = element.getAttribute("aria-label");
    if (label) {
        return label.trim();
    }
    const ids = element.getAttribute("aria-labelledby");
    if (ids) {
        const named = ids.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ").trim();
        if (named) {
            return named;
        }
    }
    if (/^(header|nav|main|aside|footer|form|search|section)$/i.test(element.tagName) || element.hasAttribute("role")) {
        const heading = element.querySelector("h1,h2,h3,h4,h5,h6");
        return heading ? text(heading) : "";
    }
    const image = element.querySelector("img[alt]");
    return text(element) || image?.getAttribute("alt")?.trim() || element.getAttribute("title") || "";
}

/**
 * Texte d'un élément, sur une ligne et raccourci.
 *
 * @param element - Élément
 * @returns Texte
 */
function text(element: Element): string {
    const value = ((element as HTMLElement).innerText ?? element.textContent ?? "").replace(/\s+/g, " ").trim();
    return value.length > 90 ? `${value.slice(0, 87)}…` : value;
}

/**
 * Adresse lisible : chemin seul pour un lien interne, domaine sinon.
 *
 * @param href - Adresse complète
 * @returns Adresse raccourcie
 */
function shortUrl(href: string): string {
    try {
        const url = new URL(href);
        if (url.origin === location.origin) {
            return url.pathname + url.hash;
        }
        return url.hostname;
    } catch {
        return href;
    }
}
