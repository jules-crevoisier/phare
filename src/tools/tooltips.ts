/**
 * Affiche le titre des éléments dans une bulle lisible.
 * Le title natif est retiré le temps de l'outil, pour éviter une double bulle.
 */

import { getWidgetShadow } from "@/runtime/widgetHost";
import { WIDGET_HOST_ID } from "@/enum/Selectors";

let enabled = false;
let bubble: HTMLElement | null = null;

/**
 * Active ou coupe les infobulles.
 *
 * @param enable - true pour afficher les titres au survol
 */
export default function tooltips(enable: boolean): void {
    if (enable === enabled) {
        return;
    }
    enabled = enable;
    if (enable) {
        document.addEventListener("pointerover", onOver, true);
        document.addEventListener("pointerout", hide, true);
        document.addEventListener("focusin", onOver, true);
        document.addEventListener("focusout", hide, true);
        return;
    }
    document.removeEventListener("pointerover", onOver, true);
    document.removeEventListener("pointerout", hide, true);
    document.removeEventListener("focusin", onOver, true);
    document.removeEventListener("focusout", hide, true);
    hide();
    document.querySelectorAll<HTMLElement>("[data-asw-title]").forEach((el) => {
        const title = el.dataset.aswTitle;
        if (title) {
            el.setAttribute("title", title);
        }
        delete el.dataset.aswTitle;
    });
}

/**
 * Montre la bulle pour l'élément survolé ou focalisé.
 *
 * @param event - Survol ou focus
 */
function onOver(event: Event): void {
    const target = event.target instanceof Element ? event.target : null;
    if (!target || target.closest(`#${WIDGET_HOST_ID}`)) {
        hide();
        return;
    }
    const carrier = target.closest<HTMLElement>("[title], [data-asw-title]");
    if (!carrier) {
        hide();
        return;
    }
    if (carrier.hasAttribute("title")) {
        carrier.dataset.aswTitle = carrier.getAttribute("title") ?? "";
        carrier.removeAttribute("title");
    }
    const text = carrier.dataset.aswTitle?.trim() ?? "";
    if (!text) {
        hide();
        return;
    }
    const tip = ensureBubble();
    if (!tip) {
        return;
    }
    tip.textContent = text;
    tip.hidden = false;
    const rect = carrier.getBoundingClientRect();
    tip.style.left = `${Math.max(8, rect.left)}px`;
    tip.style.top = `${Math.max(8, rect.top - 36)}px`;
}

/** Cache la bulle. */
function hide(): void {
    if (bubble) {
        bubble.hidden = true;
    }
}

/**
 * Crée la bulle dans le shadow, une seule fois.
 *
 * @returns Bulle, ou null si le widget n'est pas monté
 */
function ensureBubble(): HTMLElement | null {
    const shadow = getWidgetShadow();
    if (!shadow) {
        return null;
    }
    if (bubble?.isConnected) {
        return bubble;
    }
    bubble = document.createElement("div");
    bubble.className = "asw-tip";
    bubble.hidden = true;
    shadow.appendChild(bubble);
    return bubble;
}
