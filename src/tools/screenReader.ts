/**
 * Lecture vocale du texte cliqué, via la synthèse du navigateur.
 */

import { WIDGET_HOST_ID } from "@/enum/Selectors";
import { userSettings } from "@/globals/userSettings";

let listening = false;

/**
 * Active ou coupe la lecture au clic.
 *
 * @param enable - true pour lire le texte cliqué
 */
export default function screenReader(enable = false): void {
    if (enable && !listening) {
        document.addEventListener("click", onClick, true);
        listening = true;
        return;
    }
    if (!enable && listening) {
        document.removeEventListener("click", onClick, true);
        window.speechSynthesis?.cancel();
        listening = false;
    }
}

/**
 * Lit le texte de l'élément cliqué, sauf dans le widget.
 *
 * @param event - Clic sur la page
 */
function onClick(event: MouseEvent): void {
    if (event.composedPath().some((node) => node instanceof HTMLElement && node.id === WIDGET_HOST_ID)) {
        return;
    }
    const target = event.target;
    if (!(target instanceof Element)) {
        return;
    }
    const text = (target.textContent ?? "").replace(/\s+/g, " ").trim();
    if (text) {
        speak(text.slice(0, 400));
    }
}

/**
 * Prononce un texte dans la langue de la page ou du widget.
 *
 * @param text - Phrase à lire
 */
function speak(text: string): void {
    if (!("speechSynthesis" in window)) {
        return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = userSettings.lang || document.documentElement.lang || "en";
    window.speechSynthesis.speak(utterance);
}
