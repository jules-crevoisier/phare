/**
 * Démarre le widget quand le document est prêt.
 * La configuration vient de window.SiennaConfig, puis des attributs data-asw-*.
 */

import sienna, { SiennaApi } from "./sienna";
import { PluginConfig, TranslateProvider } from "./globals/pluginConfig";
import { getScriptDataAttribute } from "./utils/getScriptDataAttribute";
import observeHTMLLang from "./utils/observeHTMLLang";
import { loadLanguages } from "@/i18n/Languages";
import { getDefaultLanguage } from "./i18n/getDefaultLanguage";

declare global {
    interface Window {
        SiennaConfig?: Partial<PluginConfig>;
        Sienna?: SiennaApi;
        SiennaPlugin?: SiennaApi;
        __SIENNA_BOOTED__?: boolean;
    }
}

async function initialize(): Promise<void> {
    if (document.readyState !== "complete" && document.readyState !== "interactive") {
        return;
    }
    document.removeEventListener("readystatechange", initialize);
    if (window.__SIENNA_BOOTED__) {
        return;
    }
    window.__SIENNA_BOOTED__ = true;

    await loadLanguages();
    const api = sienna(readConfig());
    window.Sienna = api;
    window.SiennaPlugin = api;

    if (!getScriptDataAttribute("disable-observe-lang") && !window.SiennaConfig?.lang) {
        observeHTMLLang();
    }
}

/**
 * Assemble la configuration d'intégration.
 *
 * @returns Options passées au widget
 */
function readConfig(): Partial<PluginConfig> {
    const external = window.SiennaConfig ?? {};
    const offset = readOffset() ?? external.offset;
    const provider = readProvider(external.translateProvider);
    const nonce = getScriptDataAttribute("csp-nonce")
        ?? external.cspNonce
        ?? document.querySelector("script[nonce]")?.getAttribute("nonce")
        ?? "";

    return {
        lang: getScriptDataAttribute("lang") ?? external.lang ?? getDefaultLanguage(),
        position: getScriptDataAttribute("position") ?? external.position,
        offset,
        size: readSize() ?? external.size,
        statementUrl: getScriptDataAttribute("statement") ?? external.statementUrl ?? "",
        translateEndpoint: getScriptDataAttribute("translate-endpoint") ?? external.translateEndpoint ?? "",
        translateProvider: provider,
        translateApiKey: getScriptDataAttribute("translate-key") ?? external.translateApiKey ?? "",
        cspNonce: nonce
    };
}

/**
 * Lit un décalage `x,y`.
 *
 * @returns Paire de nombres, ou undefined
 */
function readOffset(): number[] | undefined {
    const raw = getScriptDataAttribute("offset");
    if (!raw) {
        return undefined;
    }
    const values = raw.split(",").map(Number).filter((value) => Number.isFinite(value));
    return values.length ? values : undefined;
}

/**
 * Lit la taille du bouton.
 *
 * @returns Taille en pixels, ou undefined
 */
function readSize(): number | undefined {
    const raw = getScriptDataAttribute("size");
    const size = raw ? Number(raw) : Number.NaN;
    return Number.isFinite(size) ? size : undefined;
}

/**
 * Choisit le prestataire de traduction.
 *
 * @param fallback - Valeur de window.SiennaConfig
 * @returns Prestataire connu
 */
function readProvider(fallback?: TranslateProvider): TranslateProvider {
    const raw = getScriptDataAttribute("translate-provider") ?? fallback ?? "libretranslate";
    if (raw === "endpoint" || raw === "mymemory" || raw === "libretranslate") {
        return raw;
    }
    return "libretranslate";
}

if (document.readyState === "complete" || document.readyState === "interactive") {
    void initialize();
} else {
    document.addEventListener("readystatechange", () => {
        void initialize();
    });
}
