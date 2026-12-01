/**
 * Contrastes et filtres de couleur.
 * Le filtre est posé sur le contenu de la page, jamais sur le widget.
 */

import addStylesheet from "@/utils/addStylesheet";
import { generateCSS, generateCSSFromConfig } from "@/utils/cssGenerator";
import { FILTERS } from "@/enum/Filters";
import { PAGE_ROOT } from "@/enum/Selectors";

const STYLE_ID = "asw-filter-style";

/**
 * Active un filtre de couleur, ou retire le filtre en cours.
 *
 * @param contrast - Clé du filtre, ou false pour revenir à l'affichage d'origine
 */
export default function enableContrast(contrast?: string | false | null): void {
    document.getElementById(STYLE_ID)?.remove();
    document.documentElement.classList.remove("aws-filter");

    const filter = contrast ? FILTERS[contrast] : undefined;
    if (!filter) {
        return;
    }

    if (filter.styles && "filter" in filter.styles) {
        addStylesheet({
            id: STYLE_ID,
            css: `${PAGE_ROOT}{${generateCSS(filter.styles)}}`
        });
        return;
    }

    addStylesheet({
        id: STYLE_ID,
        css: generateCSSFromConfig({ ...filter, selector: "html.aws-filter" })
    });
    document.documentElement.classList.add("aws-filter");
}
