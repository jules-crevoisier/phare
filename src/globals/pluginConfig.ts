/**
 * Réglages du script. Ils viennent des attributs data-asw-* ou de window.SiennaConfig.
 */

export type TranslateProvider = "endpoint" | "libretranslate" | "mymemory";

export interface PluginConfig {
    lang: string;
    position: string;
    offset: number[];
    size: number;
    statementUrl: string;
    translateEndpoint: string;
    translateProvider: TranslateProvider;
    translateApiKey: string;
    cspNonce: string;
}

export const pluginConfig: PluginConfig = {
    lang: "en",
    position: "bottom-left",
    offset: [20, 20],
    size: 58,
    statementUrl: "",
    translateEndpoint: "",
    translateProvider: "libretranslate",
    translateApiKey: "",
    cspNonce: ""
};
