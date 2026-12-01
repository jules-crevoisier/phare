/**
 * Aligne le texte courant de la page.
 */

import { injectToolCSS } from "@/utils/cssGenerator";

const TARGETS = "p,li,h1,h2,h3,h4,h5,h6,td,th,dd,blockquote,figcaption,label";

const ALIGNS: Record<string, string> = {
    "align-left": "left",
    "align-center": "center",
    "align-right": "right"
};

/**
 * Applique un alignement, ou le retire.
 *
 * @param value - Clé d'alignement, ou false
 */
export default function alignText(value: string | false): void {
    const align = typeof value === "string" ? ALIGNS[value] : undefined;
    injectToolCSS({
        id: "text-align",
        enable: Boolean(align),
        css: align ? `${TARGETS}{text-align:${align} !important;}` : ""
    });
}
