/**
 * Cherche la définition du mot sélectionné.
 * L'anglais passe par une API publique, les autres langues par le Wiktionnaire.
 */

import { getWidgetShadow } from "@/runtime/widgetHost";
import { userSettings } from "@/globals/userSettings";
import { WIDGET_HOST_ID } from "@/enum/Selectors";
import { t } from "@/i18n/translate";

let enabled = false;
let card: HTMLElement | null = null;
let requestId = 0;

/**
 * Active ou coupe la recherche au surlignage d'un mot.
 *
 * @param enable - true pour écouter la sélection
 */
export default function dictionary(enable: boolean): void {
    if (enable === enabled) {
        return;
    }
    enabled = enable;
    if (enable) {
        document.addEventListener("mouseup", onSelect);
        return;
    }
    document.removeEventListener("mouseup", onSelect);
    requestId += 1;
    if (card) {
        card.hidden = true;
    }
}

/** Lit le mot sélectionné et lance la recherche. */
function onSelect(): void {
    const selection = window.getSelection();
    const word = selection?.toString().trim() ?? "";
    const node = selection?.anchorNode;
    const insideWidget = node instanceof Element
        ? node.closest(`#${WIDGET_HOST_ID}`)
        : node?.parentElement?.closest(`#${WIDGET_HOST_ID}`);
    if (insideWidget || !/^[\p{L}'’-]{2,32}$/u.test(word)) {
        return;
    }
    const box = ensureCard();
    if (!box) {
        return;
    }
    const wordEl = box.querySelector(".asw-dict-word");
    const defEl = box.querySelector(".asw-dict-def");
    if (wordEl) {
        wordEl.textContent = word;
    }
    if (defEl) {
        defEl.textContent = t("Looking up…");
    }
    box.hidden = false;
    placeCard(box, selection);
    const current = ++requestId;
    void lookup(word).then((definition) => {
        if (current === requestId && defEl) {
            defEl.textContent = definition || t("No definition found");
        }
    });
}

/**
 * Interroge le dictionnaire adapté à la langue du widget.
 *
 * @param word - Mot isolé
 * @returns Définition, ou une chaîne vide
 */
async function lookup(word: string): Promise<string> {
    const lang = (userSettings.lang || "en").toLowerCase();
    const english = lang === "en" || lang.startsWith("en-");
    const url = english
        ? `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`
        : `https://${lang.split("-")[0]}.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(word)}`;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            return "";
        }
        return readDefinition(await response.json());
    } catch {
        return "";
    }
}

/**
 * Extrait la première définition d'une réponse inconnue.
 *
 * @param payload - JSON du dictionnaire
 * @returns Texte de la définition
 */
function readDefinition(payload: unknown): string {
    if (Array.isArray(payload)) {
        return fromDictionaryApi(payload[0]);
    }
    if (!isRecord(payload)) {
        return "";
    }
    for (const value of Object.values(payload)) {
        if (!Array.isArray(value)) {
            continue;
        }
        for (const entry of value) {
            const text = fromWiktionary(entry);
            if (text) {
                return text;
            }
        }
    }
    return "";
}

/**
 * Lit une entrée de dictionaryapi.dev.
 *
 * @param entry - Premier objet du tableau
 * @returns Définition
 */
function fromDictionaryApi(entry: unknown): string {
    if (!isRecord(entry) || !Array.isArray(entry.meanings)) {
        return "";
    }
    const meaning = entry.meanings[0];
    if (!isRecord(meaning) || !Array.isArray(meaning.definitions)) {
        return "";
    }
    const definition = meaning.definitions[0];
    return isRecord(definition) && typeof definition.definition === "string" ? definition.definition : "";
}

/**
 * Lit une entrée du Wiktionnaire.
 *
 * @param entry - Sens du mot
 * @returns Définition
 */
function fromWiktionary(entry: unknown): string {
    if (!isRecord(entry) || !Array.isArray(entry.definitions)) {
        return "";
    }
    const definition = entry.definitions[0];
    if (!isRecord(definition) || typeof definition.definition !== "string") {
        return "";
    }
    return definition.definition.replace(/<[^>]*>/g, "").trim();
}

/**
 * @param value - Valeur à tester
 * @returns true si c'est un objet simple
 */
function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

/**
 * Crée la carte de définition dans le shadow.
 *
 * @returns Carte prête
 */
function ensureCard(): HTMLElement | null {
    const shadow = getWidgetShadow();
    if (!shadow) {
        return null;
    }
    if (card?.isConnected) {
        return card;
    }
    card = document.createElement("div");
    card.className = "asw-dict";
    card.hidden = true;
    card.innerHTML = `<p class="asw-dict-word"></p><p class="asw-dict-def"></p><button type="button" class="asw-dict-close">${t("Close")}</button>`;
    card.querySelector(".asw-dict-close")?.addEventListener("click", () => {
        if (card) {
            card.hidden = true;
        }
    });
    shadow.appendChild(card);
    return card;
}

/**
 * Place la carte sous la sélection.
 *
 * @param box - Carte
 * @param selection - Sélection courante
 */
function placeCard(box: HTMLElement, selection: Selection | null): void {
    const range = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
    const rect = range?.getBoundingClientRect();
    const left = rect ? Math.min(rect.left, window.innerWidth - 280) : 16;
    const top = rect ? rect.bottom + 8 : 16;
    box.style.left = `${Math.max(8, left)}px`;
    box.style.top = `${Math.max(8, top)}px`;
}
