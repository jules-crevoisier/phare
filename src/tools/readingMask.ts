/**
 * Masque de lecture : assombrit la page sauf une bande autour du pointeur.
 */

import { ensureWidgetHost, stampNonce } from "@/runtime/widgetHost";

const STYLE_ID = "asw-reading-mask-style";
const MASK_CSS = `
.asw-mask { position: fixed; left: 0; right: 0; pointer-events: none; background: rgba(0,0,0,.65); z-index: 2147483645; }
.asw-mask-top { top: 0; }
.asw-mask-bottom { bottom: 0; }
`;

let onMove: ((event: MouseEvent) => void) | null = null;

/**
 * Affiche ou retire le masque de lecture.
 *
 * @param enable - true pour suivre le pointeur
 */
export default function readingMask(enable = false): void {
    const root = ensureWidgetHost();
    root.querySelector(`#${STYLE_ID}`)?.remove();
    root.querySelector(".asw-mask-layer")?.remove();
    unbind();

    if (enable) {
        mountMask(root);
    }
}

/**
 * Construit les deux bandes du masque.
 *
 * @param root - Racine shadow du widget
 */
function mountMask(root: ShadowRoot): void {
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = MASK_CSS;
    stampNonce(style);

    const layer = document.createElement("div");
    layer.className = "asw-mask-layer";
    layer.innerHTML = `<div class="asw-mask asw-mask-top"></div><div class="asw-mask asw-mask-bottom"></div>`;
    const top = layer.querySelector<HTMLElement>(".asw-mask-top");
    const bottom = layer.querySelector<HTMLElement>(".asw-mask-bottom");
    const band = 48;

    onMove = (event: MouseEvent) => {
        if (!top || !bottom) {
            return;
        }
        top.style.height = `${Math.max(event.clientY - band, 0)}px`;
        bottom.style.height = `${Math.max(window.innerHeight - event.clientY - band, 0)}px`;
    };

    document.addEventListener("mousemove", onMove, { passive: true });
    root.append(style, layer);
}

/** Retire l'écoute du pointeur. */
function unbind(): void {
    if (!onMove) {
        return;
    }
    document.removeEventListener("mousemove", onMove);
    onMove = null;
}
