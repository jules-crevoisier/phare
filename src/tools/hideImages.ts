/**
 * Masque les images et les vidéos de la page, en conservant leur place.
 */

import { injectToolCSS } from "@/utils/cssGenerator";

/**
 * Cache ou réaffiche les médias.
 *
 * @param enable - true pour masquer
 */
export default function hideImages(enable = false): void {
    injectToolCSS({
        id: "hide-images",
        enable,
        css: enable ? "img,video,canvas{visibility:hidden !important;}" : ""
    });
}
