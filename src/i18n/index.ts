/**
 * Textes du menu. La clé est la phrase anglaise, qui sert aussi de repli.
 * Le français est inclus dans le script ; les autres langues sont chargées
 * à la demande depuis le dossier locales/, pour garder le script léger.
 */

import fr from "../locales/fr.json";
import { config } from "@/core/config";

type Dictionary = Record<string, string>;

/** Langues du menu, avec leur nom dans leur propre langue. */
export const MENU_LANGUAGES: Record<string, string> = {
    am: "አማርኛ", ar: "العربية", bg: "Български", bn: "বাংলা", cs: "Čeština", da: "Dansk",
    de: "Deutsch", el: "Ελληνικά", en: "English", es: "Español", fa: "فارسی", fi: "Suomi",
    fil: "Filipino", fr: "Français", he: "עברית", hi: "हिन्दी", hr: "Hrvatski", hu: "Magyar",
    id: "Bahasa Indonesia", it: "Italiano", ja: "日本語", ka: "ქართული", kn: "ಕನ್ನಡ", ko: "한국어",
    ku: "Kurdî", lb: "Lëtzebuergesch", ml: "മലയാളം", mn: "Монгол", ms: "Bahasa Melayu",
    my: "မြန်မာ", nl: "Nederlands", no: "Norsk", pa: "ਪੰਜਾਬੀ", pl: "Polski", pt: "Português",
    ro: "Română", ru: "Русский", si: "සිංහල", sk: "Slovenčina", sl: "Slovenščina", sv: "Svenska",
    sw: "Kiswahili", ta: "தமிழ்", te: "తెలుగు", th: "ไทย", tr: "Türkçe", ur: "اردو",
    vi: "Tiếng Việt", "zh-Hans": "简体中文", "zh-Hant": "繁體中文"
};

const RTL = new Set(["ar", "fa", "he", "ur", "ku"]);
const cache: Record<string, Dictionary> = { fr, en: {} };
let current = "en";
let dictionary: Dictionary = {};

/**
 * Traduit une phrase du menu.
 *
 * @param key - Phrase anglaise
 * @returns Phrase dans la langue du menu
 */
export function t(key: string): string {
    return dictionary[key] || key;
}

/** Langue actuelle du menu. */
export function getLanguage(): string {
    return current;
}

/** Sens d'écriture de la langue du menu. */
export function getDirection(): "rtl" | "ltr" {
    return RTL.has(current) ? "rtl" : "ltr";
}

/**
 * Ramène un code de langue quelconque (fr-FR, pt_BR, zh-TW) à une langue du menu.
 *
 * @param raw - Code fourni par la page ou le navigateur
 * @returns Code connu, ou "en"
 */
export function resolveLanguage(raw: string | undefined | null): string {
    if (!raw) {
        return "en";
    }
    const code = raw.replace("_", "-");
    if (MENU_LANGUAGES[code]) {
        return code;
    }
    const lower = code.toLowerCase();
    if (lower.startsWith("zh")) {
        return /tw|hk|mo|hant/.test(lower) ? "zh-Hant" : "zh-Hans";
    }
    const base = lower.split("-")[0];
    if (base === "nb" || base === "nn") {
        return "no";
    }
    if (base === "tl") {
        return "fil";
    }
    return MENU_LANGUAGES[base] ? base : "en";
}

/**
 * Change la langue du menu, en chargeant son fichier si besoin.
 * En cas d'échec réseau, le menu reste lisible en anglais.
 *
 * @param raw - Code de langue
 * @returns Code effectivement appliqué
 */
export async function setLanguage(raw: string): Promise<string> {
    const code = resolveLanguage(raw);
    if (!cache[code] && config.localesUrl) {
        try {
            const response = await fetch(`${config.localesUrl}${code}.json`);
            cache[code] = response.ok ? await response.json() as Dictionary : {};
        } catch {
            cache[code] = {};
        }
    }
    current = code;
    dictionary = cache[code] ?? {};
    return code;
}
