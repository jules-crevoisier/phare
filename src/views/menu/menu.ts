/**
 * Ouverture du menu. Le premier appel construit le panneau, les suivants le basculent.
 */

import renderMenu from "./renderMenu";
import toggleMenu, { showMenu } from "./toggleMenu";
import translateWidget from "./translateWidget";

export let $menu: HTMLElement | undefined;

/** Ouvre le menu, ou le ferme s'il est déjà visible. */
export function openMenu(): void {
    if (!$menu) {
        $menu = renderMenu();
    }
    if ($menu.hidden) {
        showMenu(true);
    } else {
        toggleMenu();
    }
    translateWidget();
}

/** Oublie le panneau après la destruction du widget. */
export function clearMenu(): void {
    $menu = undefined;
}

/** Indique si le panneau est visible. */
export function isMenuOpen(): boolean {
    return Boolean($menu && !$menu.hidden);
}
