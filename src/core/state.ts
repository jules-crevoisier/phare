/**
 * Réglages choisis par le visiteur.
 * Les profils posent des valeurs de base, les choix manuels passent par-dessus.
 * Tout est mémorisé par origine dans le stockage local.
 */

import { track } from "@/core/stats";

export type ColorMode = "" | "dark" | "light" | "high" | "invert" | "mono" | "low-sat" | "high-sat";
export type FontMode = "" | "readable" | "dyslexic";
export type AlignMode = "" | "left" | "center" | "right";

export interface Settings {
    fontScale: number;
    lineHeight: number;
    textSpacing: boolean;
    font: FontMode;
    align: AlignMode;
    bold: boolean;
    color: ColorMode;
    links: boolean;
    headings: boolean;
    focus: boolean;
    cursor: boolean;
    guide: boolean;
    mask: boolean;
    tooltips: boolean;
    stopAnimations: boolean;
    hideImages: boolean;
    speech: boolean;
}

export type SettingKey = keyof Settings;

export interface WidgetPrefs {
    lang?: string;
    position?: "left" | "right";
    large?: boolean;
    hidden?: boolean;
    translateTo?: string;
}

export const DEFAULTS: Readonly<Settings> = Object.freeze({
    fontScale: 1,
    lineHeight: 0,
    textSpacing: false,
    font: "",
    align: "",
    bold: false,
    color: "",
    links: false,
    headings: false,
    focus: false,
    cursor: false,
    guide: false,
    mask: false,
    tooltips: false,
    stopAnimations: false,
    hideImages: false,
    speech: false
});

/** Réglages imposés par chaque profil. */
export const PROFILES: Record<string, Partial<Settings>> = {
    vision: { fontScale: 1.3, color: "high", links: true, focus: true, cursor: true },
    blind: { speech: true, focus: true, headings: true },
    dyslexia: { font: "dyslexic", textSpacing: true, lineHeight: 1.75, guide: true },
    adhd: { mask: true, stopAnimations: true, color: "low-sat" },
    epilepsy: { stopAnimations: true, color: "low-sat" },
    cognitive: { headings: true, links: true, font: "readable", tooltips: true, stopAnimations: true },
    motor: { focus: true, cursor: true, fontScale: 1.2 }
};

export const PROFILE_IDS = Object.keys(PROFILES);

interface Stored {
    v: 3;
    manual: Partial<Settings>;
    profiles: string[];
    prefs: WidgetPrefs;
}

const STORAGE_KEY = "asw-settings";

let manual: Partial<Settings> = {};
let profiles: string[] = [];
let prefs: WidgetPrefs = {};
let effective: Settings = { ...DEFAULTS };
const listeners = new Set<(settings: Settings) => void>();

/** Réglages en vigueur, profils et choix manuels compris. */
export function getSettings(): Readonly<Settings> {
    return effective;
}

/** Préférences du widget lui-même (langue, position, taille). */
export function getPrefs(): Readonly<WidgetPrefs> {
    return prefs;
}

/** Profils actuellement actifs. */
export function getProfiles(): readonly string[] {
    return profiles;
}

/**
 * Prévient à chaque changement de réglage.
 *
 * @param listener - Reçoit les réglages en vigueur
 * @returns Fonction de désabonnement
 */
export function subscribe(listener: (settings: Settings) => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

/**
 * Modifie un ou plusieurs réglages à la main.
 *
 * @param patch - Valeurs à écrire
 */
export function update(patch: Partial<Settings>): void {
    manual = { ...manual, ...patch };
    for (const [key, value] of Object.entries(patch)) {
        track("setting", key, String(value));
    }
    commit();
}

/**
 * Active ou coupe un profil. Le couper efface aussi les choix manuels
 * qui portaient sur ses réglages, pour revenir à un état prévisible.
 *
 * @param id - Identifiant du profil
 * @param active - État voulu
 */
export function setProfile(id: string, active: boolean): void {
    if (!PROFILES[id]) {
        return;
    }
    track("profile", id, active ? "on" : "off");
    profiles = profiles.filter((profile) => profile !== id);
    if (active) {
        profiles.push(id);
    } else {
        for (const key of Object.keys(PROFILES[id]) as SettingKey[]) {
            delete manual[key];
        }
    }
    commit();
}

/**
 * Change une préférence du widget.
 *
 * @param patch - Préférences à écrire
 */
export function updatePrefs(patch: Partial<WidgetPrefs>): void {
    prefs = { ...prefs, ...patch };
    save();
}

/** Revient aux réglages d'origine, sans toucher aux préférences du widget. */
export function resetSettings(): void {
    track("reset");
    manual = {};
    profiles = [];
    commit();
}

/** Indique si au moins un réglage diffère des valeurs par défaut. */
export function hasActiveSettings(): boolean {
    return (Object.keys(DEFAULTS) as SettingKey[]).some((key) => effective[key] !== DEFAULTS[key]);
}

/** Charge l'état mémorisé. À appeler une fois au démarrage. */
export function loadState(): void {
    const stored = read();
    manual = stored?.manual ?? {};
    profiles = (stored?.profiles ?? []).filter((id) => PROFILES[id]);
    // Le bouton masqué ne l'est que jusqu'au prochain chargement de page : jamais mémorisé.
    prefs = { ...stored?.prefs, hidden: false };
    effective = compute();
}

/** Recalcule, sauvegarde et prévient les abonnés. */
function commit(): void {
    effective = compute();
    save();
    listeners.forEach((listener) => listener(effective));
}

/**
 * Fusionne défauts, profils puis choix manuels, en ne gardant que des valeurs valides.
 *
 * @returns Réglages en vigueur
 */
function compute(): Settings {
    const result: Settings = { ...DEFAULTS };
    const layers = [...profiles.map((id) => PROFILES[id]), manual];
    for (const layer of layers) {
        for (const [key, value] of Object.entries(layer) as [SettingKey, unknown][]) {
            if (typeof value === typeof DEFAULTS[key]) {
                (result as unknown as Record<string, unknown>)[key] = value;
            }
        }
    }
    result.fontScale = Math.round(Math.min(2, Math.max(0.8, result.fontScale)) * 10) / 10;
    return result;
}

/** Lit le stockage local sans jamais lever d'erreur. */
function read(): Stored | null {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) as Stored : null;
        return parsed?.v === 3 ? parsed : null;
    } catch {
        return null;
    }
}

/** Écrit le stockage local ; un stockage bloqué n'empêche pas le widget de marcher. */
function save(): void {
    try {
        const data: Stored = { v: 3, manual, profiles, prefs: { ...prefs, hidden: undefined } };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
        // Navigation privée ou stockage plein : les réglages durent le temps de la page.
    }
}
