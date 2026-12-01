/**
 * Affiche ou cache le panneau, et rend le reste de la page inerte.
 */

import { $menu, isMenuOpen } from "./menu";
import { moveMenuFocus, setPageInert } from "@/runtime/menuA11y";
import { queryWidget } from "@/runtime/widgetHost";

/**
 * Affiche ou cache le menu.
 *
 * @param open - true pour l'ouvrir
 */
export function showMenu(open: boolean): void {
    if (!$menu) {
        return;
    }
    $menu.hidden = !open;
    queryWidget(".asw-menu-btn")?.setAttribute("aria-expanded", open ? "true" : "false");
    setPageInert(open);
    moveMenuFocus(open);
}

/** Inverse l'état courant. */
export default function toggleMenu(): void {
    showMenu(!isMenuOpen());
}
