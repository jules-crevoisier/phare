/**
 * Réinstalle le widget quand le framework remplace le DOM
 * (Turbo, routeur Angular, ou tout rendu client).
 */

import { WIDGET_HOST_ID } from "@/enum/Selectors";
import { userSettings } from "@/globals/userSettings";
import disableAnimatedImages from "@/tools/disableAnimatedImages";
import { applyAllSettings } from "@/runtime/applySettings";
import { renderWidget } from "@/views/widget/widget";

let observer: MutationObserver | null = null;
let pending = false;

/** Surveille le document et les événements Turbo. */
export function startPageObserver(): void {
    if (observer) {
        return;
    }

    document.addEventListener("turbo:load", recover);
    document.addEventListener("turbo:render", recover);

    observer = new MutationObserver(recover);
    observer.observe(document.documentElement, { childList: true, subtree: true });
}

/** Arrête la surveillance. À appeler quand le widget est détruit. */
export function stopPageObserver(): void {
    observer?.disconnect();
    observer = null;
    document.removeEventListener("turbo:load", recover);
    document.removeEventListener("turbo:render", recover);
}

/**
 * Remonte le widget s'il a disparu, et regèle les GIF ajoutés après coup.
 */
function recover(): void {
    if (pending) {
        return;
    }
    pending = true;
    requestAnimationFrame(() => {
        pending = false;
        settle();
    });
}

/** Applique la reprise une fois le frame courant terminé. */
function settle(): void {
    if (!document.body) {
        return;
    }
    if (!document.getElementById(WIDGET_HOST_ID)) {
        renderWidget();
        applyAllSettings();
        return;
    }
    if (userSettings.states?.["stop-gifs"]) {
        disableAnimatedImages(true);
    }
}
