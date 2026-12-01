/**
 * Point d'entrée du widget. Une instance par page, une API publique.
 */

import { renderWidget, updateWidgetPosition } from "@/views/widget/widget";
import { clearMenu } from "@/views/menu/menu";
import { applyAllSettings } from "@/runtime/applySettings";
import { startPageObserver, stopPageObserver } from "@/runtime/pageObserver";
import { destroyWidgetHost } from "@/runtime/widgetHost";
import { setPageInert } from "@/runtime/menuA11y";
import { pluginConfig, PluginConfig } from "@/globals/pluginConfig";
import { getSavedUserSettings, userSettings } from "@/globals/userSettings";
import changeLanguage, {
    getPageTranslationStatus,
    restoreOriginalPage,
    setPageTranslationEnabled,
    shutdownTranslation
} from "./i18n/changeLanguageWithPageTranslation";

export interface SiennaApi {
    init: (options?: Partial<PluginConfig>) => void;
    refresh: () => void;
    destroy: () => void;
    changeLanguage: (lang: string, translatePage?: boolean) => Promise<void>;
    updateWidgetPosition: (position?: string) => void;
    setPageTranslationEnabled: (enabled: boolean) => void;
    getPageTranslationStatus: () => Record<string, string | number | boolean | null>;
    restoreOriginalPage: () => Promise<void>;
}

/**
 * Démarre le widget avec les options déjà fusionnées dans pluginConfig.
 *
 * @param options - Réglages d'intégration
 * @returns API publique
 */
export default function sienna(options: Partial<PluginConfig> = {}): SiennaApi {
    Object.assign(pluginConfig, definedOnly(options));
    const saved = getSavedUserSettings();
    userSettings.lang = saved.lang ?? pluginConfig.lang;
    userSettings.position = saved.position;
    userSettings.fontSize = saved.fontSize;
    userSettings.states = saved.states ?? {};
    if (saved.position) {
        pluginConfig.position = saved.position;
    }

    const storedToggle = readStoredFlag("sienna-translate-page-enabled");
    const pageTranslation = storedToggle === null
        ? Boolean(pluginConfig.translateEndpoint)
        : storedToggle;
    setPageTranslationEnabled(pageTranslation);

    refresh();
    return api;
}

/** Réaffiche le widget et réapplique les réglages après un changement de route. */
function refresh(): void {
    renderWidget();
    applyAllSettings();
    startPageObserver();
}

/**
 * Fusionne une nouvelle configuration et réapplique les réglages.
 *
 * @param options - Champs à remplacer
 */
function init(options: Partial<PluginConfig> = {}): void {
    Object.assign(pluginConfig, definedOnly(options));
    refresh();
}

/** Retire le widget, ses feuilles de style et la traduction de page. */
function destroy(): void {
    setPageInert(false);
    stopPageObserver();
    void shutdownTranslation();
    document.querySelectorAll("style[id^='asw-']").forEach((node) => node.remove());
    document.documentElement.classList.remove("asw-scaled", "aws-filter");
    document.documentElement.style.removeProperty("--asw-font-scale");
    clearMenu();
    destroyWidgetHost();
}

/**
 * Ignore les champs non fournis pour ne pas effacer la configuration.
 *
 * @param options - Options partielles
 * @returns Objet sans valeurs undefined
 */
function definedOnly(options: Partial<PluginConfig>): Partial<PluginConfig> {
    return Object.fromEntries(
        Object.entries(options).filter(([, value]) => value !== undefined)
    ) as Partial<PluginConfig>;
}

/**
 * Lit un booléen mémorisé, sans lever d'erreur si le stockage est bloqué.
 *
 * @param key - Clé de stockage
 * @returns true, false, ou null si rien n'est enregistré
 */
function readStoredFlag(key: string): boolean | null {
    try {
        const value = localStorage.getItem(key);
        if (value === null) {
            return null;
        }
        return value === "true";
    } catch {
        return null;
    }
}

const api: SiennaApi = {
    init,
    refresh,
    destroy,
    changeLanguage,
    updateWidgetPosition,
    setPageTranslationEnabled,
    getPageTranslationStatus,
    restoreOriginalPage
};
