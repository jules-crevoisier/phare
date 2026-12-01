/**
 * Langues proposées pour traduire la page, avec leur nom dans leur langue.
 */

export const PAGE_LANGUAGES: Record<string, string> = {
    fr: "Français", en: "English", de: "Deutsch", es: "Español", it: "Italiano", pt: "Português",
    nl: "Nederlands", pl: "Polski", ro: "Română", cs: "Čeština", sk: "Slovenčina", hu: "Magyar",
    bg: "Български", hr: "Hrvatski", sl: "Slovenščina", el: "Ελληνικά", sv: "Svenska", da: "Dansk",
    fi: "Suomi", no: "Norsk", lt: "Lietuvių", lv: "Latviešu", et: "Eesti", uk: "Українська",
    ru: "Русский", tr: "Türkçe", ar: "العربية", he: "עברית", fa: "فارسی", ur: "اردو",
    hi: "हिन्दी", bn: "বাংলা", ta: "தமிழ்", zh: "中文 (简体)", "zh-TW": "中文 (繁體)", ja: "日本語",
    ko: "한국어", vi: "Tiếng Việt", th: "ไทย", id: "Bahasa Indonesia", ms: "Bahasa Melayu",
    tl: "Filipino", sw: "Kiswahili", am: "አማርኛ", so: "Soomaali", ps: "پښتو", ku: "Kurdî", sq: "Shqip",
    sr: "Српски", mk: "Македонски", hy: "Հայերեն", ka: "ქართული", wo: "Wolof", ln: "Lingála"
};

export const RTL_LANGUAGES = new Set(["ar", "he", "fa", "ur", "ps", "ku"]);

/**
 * Code de base d'une langue de page : "fr-FR" devient "fr", sauf le chinois traditionnel.
 *
 * @param raw - Attribut lang de la page
 * @returns Code court
 */
export function baseLanguage(raw: string | null | undefined): string {
    const code = (raw ?? "").trim();
    if (!code) {
        return "";
    }
    if (/^zh-(tw|hk|mo|hant)/i.test(code)) {
        return "zh-TW";
    }
    return code.split(/[-_]/)[0].toLowerCase();
}
