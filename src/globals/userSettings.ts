/**
 * Réglages choisis par le visiteur, mémorisés par origine.
 */

import { getStorageData, saveStorageData } from "@/storage";

export type SettingValue = string | number | boolean;

export interface UserSettings {
    lang?: string;
    position?: string;
    fontSize?: number;
    states: Record<string, SettingValue>;
}

export let userSettings: UserSettings = {
    lang: undefined,
    position: undefined,
    states: {}
};

export const STORAGE_KEY = "asw-user-settings";

/**
 * Fusionne un morceau d'état et le sauvegarde.
 *
 * @param state - Clés à écrire
 */
export function setUserStateSettings(state: Record<string, SettingValue>): void {
    userSettings.states = {
        ...userSettings.states,
        ...state
    };
    saveUserSettings();
}

/** Écrit les réglages dans le stockage local, ou un cookie si le stockage est bloqué. */
export function saveUserSettings(): void {
    saveStorageData(STORAGE_KEY, userSettings);
}

/**
 * Relit les réglages. Un stockage vide ou illisible donne un objet neutre.
 *
 * @returns Réglages sauvegardés
 */
export function getSavedUserSettings(): UserSettings {
    const saved: unknown = getStorageData(STORAGE_KEY);
    if (!saved || typeof saved !== "object") {
        return { states: {} };
    }
    const record = saved as Partial<UserSettings>;
    return {
        lang: typeof record.lang === "string" ? record.lang : undefined,
        position: typeof record.position === "string" ? record.position : undefined,
        fontSize: typeof record.fontSize === "number" ? record.fontSize : undefined,
        states: record.states && typeof record.states === "object" ? record.states : {}
    };
}
