/**
 * Lecture vocale : lit le bloc de texte cliqué, ou l'élément qui reçoit
 * le focus au clavier, avec la synthèse vocale du navigateur.
 * Aucune donnée ne quitte le poste.
 */

import { fromWidget, isWidgetNode } from "@/core/dom";

const BLOCKS = "p,li,h1,h2,h3,h4,h5,h6,td,th,dt,dd,label,legend,caption,figcaption,blockquote,summary,a,button,[role=button],[role=link],[role=heading]";
const MARK = "data-asw-speaking";

let enabled = false;
let speaking: Element | null = null;

/** Indique si le navigateur sait lire à voix haute. */
export function speechSupported(): boolean {
    return "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
}

/**
 * Active ou coupe la lecture vocale.
 *
 * @param enable - État voulu
 */
export function setSpeech(enable: boolean): void {
    if (enable === enabled || !speechSupported()) {
        return;
    }
    enabled = enable;
    if (enable) {
        document.addEventListener("click", onClick, true);
        document.addEventListener("focusin", onFocus, true);
        document.addEventListener("keydown", onKey, true);
        return;
    }
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("focusin", onFocus, true);
    document.removeEventListener("keydown", onKey, true);
    stop();
}

/**
 * Lit un texte, en coupant la lecture précédente.
 *
 * @param text - Texte à prononcer
 * @param element - Élément à signaler pendant la lecture
 */
export function speak(text: string, element: Element | null = null): void {
    if (!speechSupported() || !text) {
        return;
    }
    stop();
    const utterance = new SpeechSynthesisUtterance(text.slice(0, 1500));
    utterance.lang = document.documentElement.lang || navigator.language;
    utterance.rate = 0.95;
    if (element) {
        speaking = element;
        element.setAttribute(MARK, "");
        utterance.onend = () => element.removeAttribute(MARK);
        utterance.onerror = () => element.removeAttribute(MARK);
    }
    window.speechSynthesis.speak(utterance);
}

/** Coupe la lecture en cours. */
export function stop(): void {
    if (speechSupported()) {
        window.speechSynthesis.cancel();
    }
    speaking?.removeAttribute(MARK);
    speaking = null;
}

/**
 * Lit le bloc de texte cliqué. Le clic garde son effet normal.
 *
 * @param event - Clic sur la page
 */
function onClick(event: MouseEvent): void {
    if (fromWidget(event) || !(event.target instanceof Element)) {
        return;
    }
    const selection = window.getSelection()?.toString().trim();
    if (selection) {
        speak(selection);
        return;
    }
    const block = event.target.closest(BLOCKS) ?? event.target;
    speak(readable(block), block);
}

/**
 * Lit l'élément qui reçoit le focus au clavier.
 *
 * @param event - Focus déplacé
 */
function onFocus(event: FocusEvent): void {
    const target = event.target;
    if (!(target instanceof HTMLElement) || isWidgetNode(target) || !target.matches(":focus-visible")) {
        return;
    }
    speak(readable(target), target);
}

/**
 * Échap coupe la lecture sans autre effet.
 *
 * @param event - Touche pressée
 */
function onKey(event: KeyboardEvent): void {
    if (event.key === "Escape" && speaking) {
        stop();
    }
}

/**
 * Texte à lire pour un élément : son nom accessible, puis son contenu,
 * avec le rôle des champs et des liens pour savoir à quoi on a affaire.
 *
 * @param element - Élément cible
 * @returns Phrase à prononcer
 */
function readable(element: Element): string {
    const label = element.getAttribute("aria-label")
        ?? labelledBy(element)
        ?? fieldLabel(element)
        ?? (element instanceof HTMLImageElement ? element.alt : null)
        ?? (element as HTMLElement).innerText
        ?? element.textContent
        ?? "";
    const value = element instanceof HTMLInputElement && !["checkbox", "radio", "submit", "button"].includes(element.type)
        ? element.value
        : "";
    return `${label} ${value}`.replace(/\s+/g, " ").trim();
}

/**
 * Texte des éléments cités par aria-labelledby.
 *
 * @param element - Élément cible
 * @returns Texte, ou null
 */
function labelledBy(element: Element): string | null {
    const ids = element.getAttribute("aria-labelledby");
    if (!ids) {
        return null;
    }
    return ids.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ").trim() || null;
}

/**
 * Étiquette d'un champ de formulaire.
 *
 * @param element - Élément cible
 * @returns Texte de l'étiquette, ou null
 */
function fieldLabel(element: Element): string | null {
    if (!(element instanceof HTMLInputElement || element instanceof HTMLSelectElement || element instanceof HTMLTextAreaElement)) {
        return null;
    }
    const text = Array.from(element.labels ?? []).map((label) => label.textContent ?? "").join(" ").trim();
    return text || element.getAttribute("placeholder") || element.getAttribute("title");
}
