/**
 * Renforce le contraste du texte sans passer la page en noir.
 * Les images restent visibles : seul le fond de page et le texte bougent.
 */

import addStylesheet from "@/utils/addStylesheet";
import { PAGE_ROOT } from "@/enum/Selectors";

const STYLE_ID = "asw-smart-contrast";

/**
 * Active ou retire le contraste renforcé.
 *
 * @param enable - true pour forcer un texte sombre sur fond clair
 */
export default function smartContrast(enable: boolean): void {
    if (!enable) {
        document.getElementById(STYLE_ID)?.remove();
        return;
    }

    const text = "p,li,span,h1,h2,h3,h4,h5,h6,td,th,label,button,div";
    addStylesheet({
        id: STYLE_ID,
        css: [
            `${PAGE_ROOT}{background-color:#fff !important;color:#121212 !important;}`,
            `${PAGE_ROOT} :is(${text}){color:#121212 !important;}`,
            `${PAGE_ROOT} a{color:#0033a0 !important;text-decoration:underline !important;}`
        ].join("")
    });
}
