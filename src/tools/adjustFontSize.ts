/**
 * Zoom de la page, hors widget.
 * Une feuille CSS survit aux re-rendus d'Angular et de Symfony Turbo.
 */

import addStylesheet from "@/utils/addStylesheet";
import { PAGE_ROOT } from "@/enum/Selectors";

const STYLE_ID = "asw-font-scale";

/**
 * Applique un zoom de page.
 *
 * @param multiply - Facteur, 1 pour la taille d'origine
 */
export default function adjustFontSize(multiply: number = 1): void {
    const scale = Number.isFinite(multiply) ? multiply : 1;
    document.documentElement.style.setProperty("--asw-font-scale", String(scale));
    document.documentElement.classList.toggle("asw-scaled", scale !== 1);

    if (scale === 1) {
        document.getElementById(STYLE_ID)?.remove();
        return;
    }

    addStylesheet({
        id: STYLE_ID,
        css: `html.asw-scaled ${PAGE_ROOT}{zoom:var(--asw-font-scale) !important;}`
    });
}
