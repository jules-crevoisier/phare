/**
 * Change la langue du widget et, si le visiteur l'a demandé,
 * traduit la page via le seul pipeline PageTranslator.
 */

import { saveUserSettings, userSettings } from "@/globals/userSettings";
import { pluginConfig } from "@/globals/pluginConfig";
import { LANGUAGES } from "./Languages";
import { t } from "./translate";
import translateWidget from "@/views/menu/translateWidget";
import { queryWidget, queryWidgetAll } from "@/runtime/widgetHost";
import { PageTranslator, createPageTranslator } from "@/translation/PageTranslator";

let pageTranslator: PageTranslator | null = null;
let translationEnabled = false;

/**
 * Traduit les libellés du widget, puis la page si l'option est active.
 *
 * @param newLang - Code de langue du widget
 * @param translatePage - true pour traduire aussi le site
 */
export async function changeLanguage(newLang: string, translatePage = false): Promise<void> {
    const code = resolveLanguage(newLang);
    userSettings.lang = code;

    const select = queryWidget<HTMLSelectElement>("#asw-language");
    if (select) {
        select.value = code;
    }

    translateWidget();
    refreshPositionLabels();
    saveUserSettings();

    if (translatePage && translationEnabled) {
        await translateHostPage(code);
    }
}

/**
 * Active ou coupe la traduction de page. La couper restaure le texte d'origine.
 *
 * @param enabled - Nouvel état
 */
export function setPageTranslationEnabled(enabled: boolean): void {
    translationEnabled = enabled;
    const toggle = queryWidget<HTMLInputElement>("#asw-translate-page");
    if (toggle) {
        toggle.checked = enabled;
    }
    if (!enabled && pageTranslator) {
        void restoreOriginalPage();
    }
}

/**
 * État courant de la traduction de page.
 *
 * @returns Statut sérialisable
 */
export function getPageTranslationStatus(): Record<string, string | number | boolean | null> {
    if (!pageTranslator) {
        return { available: false, enabled: translationEnabled, supported: typeof fetch === "function" };
    }
    return {
        available: true,
        enabled: translationEnabled,
        supported: true,
        ...pageTranslator.getTranslationStatus()
    };
}

/** Restaure le texte d'origine de la page. */
export async function restoreOriginalPage(): Promise<void> {
    if (!pageTranslator) {
        return;
    }
    await pageTranslator.restoreOriginalPage();
    setStatus(t("Original language restored"));
}

/** Oublie le traducteur. Appelé à la destruction du widget. */
export async function shutdownTranslation(): Promise<void> {
    await pageTranslator?.restoreOriginalPage();
    pageTranslator = null;
}

/**
 * Ramène un code au catalogue du widget.
 *
 * @param lang - Code demandé
 * @returns Code connu, ou anglais
 */
function resolveLanguage(lang: string): string {
    const match = LANGUAGES.find((item) => item.code.toLowerCase() === String(lang || "").toLowerCase());
    return match?.code ?? "en";
}

/** Retraduit les options de position, qui ne sont pas des nœuds `.asw-translate`. */
function refreshPositionLabels(): void {
    queryWidgetAll("#asw-button-position option").forEach((option) => {
        const key = option.getAttribute("data-translate");
        if (key) {
            option.textContent = t(key);
        }
    });
}

/**
 * Lance la traduction de la page et affiche le résultat dans le menu.
 *
 * @param code - Langue cible
 */
async function translateHostPage(code: string): Promise<void> {
    setStatus(t("Translating..."));
    try {
        const translator = await getTranslator();
        await translator.translatePage(code);
        const done = translator.getTranslationStatus().currentLanguage === code
            || translator.getTranslationStatus().currentLanguage === null;
        setStatus(t(done ? "Translation complete" : "Translation error"));
    } catch {
        setStatus(t("Translation error"));
    }
}

/**
 * Crée le traducteur une fois. L'endpoint du site prime sur les API publiques.
 *
 * @returns Traducteur prêt
 */
async function getTranslator(): Promise<PageTranslator> {
    if (!pageTranslator) {
        const provider = pluginConfig.translateEndpoint ? "endpoint" : pluginConfig.translateProvider;
        pageTranslator = await createPageTranslator(provider);
    }
    return pageTranslator;
}

/**
 * Affiche un message dans le bloc de statut du menu.
 *
 * @param message - Texte déjà traduit
 */
function setStatus(message: string): void {
    const box = queryWidget<HTMLElement>("#asw-translation-status");
    const text = queryWidget("#asw-translation-status-text");
    if (box) {
        box.style.display = "block";
    }
    if (text) {
        text.textContent = message;
    }
}

export default changeLanguage;
