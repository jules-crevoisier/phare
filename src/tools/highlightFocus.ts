/**
 * Met en évidence le focus clavier sur la page, sans toucher au widget.
 */

import { injectToolCSS } from "@/utils/cssGenerator";

/**
 * Active ou retire l'anneau de focus.
 *
 * @param enable - true pour forcer un contour visible
 */
export default function highlightFocus(enable = false): void {
    injectToolCSS({
        id: "highlight-focus",
        enable,
        css: enable
            ? ":focus-visible{outline:3px solid #ffbf00 !important;outline-offset:3px !important;}"
            : ""
    });
}
