/**
 * Comportement de fenêtre modale du menu : Échap, focus, et page inerte.
 */

import { WIDGET_HOST_ID } from "@/enum/Selectors";
import { queryWidget } from "@/runtime/widgetHost";

const INERT_FLAG = "data-asw-inert";

/**
 * Empêche le reste de la page de recevoir le focus pendant que le menu est ouvert.
 *
 * @param active - true pendant l'ouverture du menu
 */
export function setPageInert(active: boolean): void {
    document.querySelectorAll("body > *").forEach((node) => {
        if (!(node instanceof HTMLElement) || node.id === WIDGET_HOST_ID) {
            return;
        }
        if (active && !node.hasAttribute("inert")) {
            node.setAttribute("inert", "");
            node.setAttribute(INERT_FLAG, "");
            return;
        }
        if (!active && node.hasAttribute(INERT_FLAG)) {
            node.removeAttribute("inert");
            node.removeAttribute(INERT_FLAG);
        }
    });
}

/**
 * Ferme le menu avec Échap, où que soit le focus dans le widget.
 *
 * @param root - Racine shadow
 * @param isOpen - Indique si le menu est visible
 * @param close - Ferme le menu
 */
export function bindEscape(
    root: ShadowRoot,
    isOpen: () => boolean,
    close: () => void
): void {
    root.addEventListener("keydown", (event: KeyboardEvent) => {
        if (event.key !== "Escape" || !isOpen()) {
            return;
        }
        event.preventDefault();
        close();
    });
}

/** Place le focus sur le dialogue, ou le rend au bouton à la fermeture. */
export function moveMenuFocus(open: boolean): void {
    if (open) {
        queryWidget<HTMLElement>(".asw-menu")?.focus();
        return;
    }
    queryWidget<HTMLElement>(".asw-menu-btn")?.focus();
}
