/**
 * Guide de lecture : deux bandes suivent le pointeur, dans le widget isolé.
 */

import template from "./readingGuide.html";
import css from "./readingGuide.css";
import { ensureWidgetHost, stampNonce } from "@/runtime/widgetHost";

let onMove: ((event: MouseEvent) => void) | null = null;

/**
 * Affiche ou retire le guide de lecture.
 *
 * @param enable - true pour suivre le pointeur
 */
export default function readingGuide(enable = false): void {
    const root = ensureWidgetHost();
    const guide = root.querySelector<HTMLElement>(".asw-rg-container");

    if (!enable) {
        guide?.remove();
        unbind();
        return;
    }

    if (guide) {
        return;
    }

    mountGuide(root);
}

/**
 * Insère le guide dans le shadow root et suit la souris.
 *
 * @param root - Racine shadow du widget
 */
function mountGuide(root: ShadowRoot): void {
    const guide = document.createElement("div");
    guide.className = "asw-rg-container";
    guide.style.pointerEvents = "none";
    guide.innerHTML = `<style>${css}</style>${template}`;
    guide.querySelectorAll("style").forEach((style) => {
        if (style instanceof HTMLStyleElement) {
            stampNonce(style);
        }
    });

    const top = guide.querySelector<HTMLElement>(".asw-rg-top");
    const bottom = guide.querySelector<HTMLElement>(".asw-rg-bottom");
    const margin = 20;

    onMove = (event: MouseEvent) => {
        if (!top || !bottom) {
            return;
        }
        top.style.height = `${Math.max(event.clientY - margin, 0)}px`;
        bottom.style.height = `${Math.max(window.innerHeight - event.clientY - margin * 2, 0)}px`;
    };

    document.addEventListener("mousemove", onMove, { passive: true });
    root.appendChild(guide);
}

/** Retire l'écoute du pointeur. */
function unbind(): void {
    if (!onMove) {
        return;
    }
    document.removeEventListener("mousemove", onMove);
    onMove = null;
}
