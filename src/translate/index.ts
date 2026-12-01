/**
 * Point d'entrée unique de la traduction de page, quel que soit le service.
 */

import { config } from "@/core/config";
import { getPrefs, updatePrefs } from "@/core/state";
import { track } from "@/core/stats";
import { restorePage, translatePage } from "./domTranslator";
import { googleRestore, googleSavedLanguage, googleTranslate } from "./google";
import { baseLanguage, PAGE_LANGUAGES } from "./languages";

export type TranslationStatus = "idle" | "working" | "done" | "error";

export interface TranslationState {
    status: TranslationStatus;
    lang: string;
    done: number;
    total: number;
    error: string;
}

const state: TranslationState = { status: "idle", lang: "", done: 0, total: 0, error: "" };
const listeners = new Set<(state: TranslationState) => void>();
const GOOGLE_BACK: Record<string, string> = { iw: "he", "zh-CN": "zh" };

/** Indique si la traduction de page est disponible sur ce site. */
export function translationEnabled(): boolean {
    if (config.translateProvider === "off") {
        return false;
    }
    return config.translateProvider === "google" || Boolean(config.translateUrl);
}

/** Langues proposées, sans celle de la page. */
export function translationLanguages(): [string, string][] {
    const page = baseLanguage(document.documentElement.getAttribute("lang"));
    const codes = config.translateLanguages.length ? config.translateLanguages : Object.keys(PAGE_LANGUAGES);
    return codes
        .filter((code) => code !== page)
        .map((code) => [code, PAGE_LANGUAGES[code] ?? code]);
}

/** État courant de la traduction. */
export function getTranslation(): Readonly<TranslationState> {
    return state;
}

/**
 * Prévient à chaque changement d'état.
 *
 * @param listener - Reçoit l'état
 * @returns Fonction de désabonnement
 */
export function onTranslation(listener: (state: TranslationState) => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

/**
 * Traduit la page et retient le choix pour les pages suivantes.
 *
 * @param lang - Langue cible
 * @param count - Compter l'action dans les statistiques (pas lors d'une reprise automatique)
 */
export async function translate(lang: string, count = true): Promise<void> {
    if (!translationEnabled() || !lang) {
        return;
    }
    emit({ status: "working", lang, done: 0, total: 0, error: "" });
    try {
        if (config.translateProvider === "google") {
            await googleTranslate(lang);
        } else {
            await translatePage(lang, (done, total) => emit({ done, total }));
        }
        updatePrefs({ translateTo: lang });
        if (count) {
            track("translate", lang);
        }
        emit({ status: "done" });
    } catch (error) {
        emit({ status: "error", error: error instanceof Error ? error.message : String(error) });
    }
}

/** Revient à la langue d'origine et oublie le choix. */
export async function restore(): Promise<void> {
    updatePrefs({ translateTo: undefined });
    if (config.translateProvider === "google") {
        await googleRestore();
    } else {
        await restorePage();
    }
    emit({ status: "idle", lang: "", done: 0, total: 0, error: "" });
}

/** Reprend la traduction choisie lors d'une page précédente. */
export function resumeTranslation(): void {
    if (!translationEnabled()) {
        return;
    }
    const saved = config.translateProvider === "google"
        ? googleSavedLanguage()
        : getPrefs().translateTo;
    if (!saved) {
        return;
    }
    void translate(GOOGLE_BACK[saved] ?? saved, false);
}

/**
 * Met à jour l'état et prévient les abonnés.
 *
 * @param patch - Champs modifiés
 */
function emit(patch: Partial<TranslationState>): void {
    Object.assign(state, patch);
    listeners.forEach((listener) => listener(state));
}
