/**
 * Réglages d'intégration. Ils viennent de window.PhareConfig (ou PrismeConfig, SiennaConfig),
 * puis des attributs data-asw-* de la balise script (prioritaires).
 */

export type Side = "left" | "right";
export type TranslateProvider = "google" | "libretranslate" | "endpoint" | "off";

export interface Config {
    /** Langue du menu. Par défaut, celle de la page. */
    lang: string;
    /** Côté de l'écran où se place le bouton. */
    position: Side;
    /** Décalage du bouton par rapport au bord, en pixels : [horizontal, vertical]. */
    offset: [number, number];
    /** Diamètre du bouton, en pixels. */
    size: number;
    /** Couleur principale du widget (bouton, éléments actifs). */
    color: string;
    /** Lien vers la déclaration d'accessibilité du site. */
    statementUrl: string;
    /** Raccourci clavier d'ouverture, au format "Ctrl+Alt+A". Vide pour désactiver. */
    shortcut: string;
    /** Service de traduction de la page. */
    translateProvider: TranslateProvider;
    /** Adresse du service (LibreTranslate ou point d'accès maison). */
    translateUrl: string;
    /** Clé d'API éventuelle, envoyée au service de traduction. */
    translateKey: string;
    /** Langues proposées à la traduction (codes ISO). Vide = liste par défaut. */
    translateLanguages: string[];
    /** Adresse d'un fichier de police OpenDyslexic (woff2). */
    dyslexicFontUrl: string;
    /** Dossier des fichiers de langue du menu. Par défaut, à côté du script. */
    localesUrl: string;
    /** Nonce CSP à poser sur les balises style injectées. */
    nonce: string;
    /** Adresse du pixel de statistiques. Vide = aucune statistique. */
    statsUrl: string;
}

export const config: Config = {
    lang: "",
    position: "right",
    offset: [20, 20],
    size: 56,
    color: "#1f3a8a",
    statementUrl: "",
    shortcut: "Ctrl+Alt+A",
    translateProvider: "google",
    translateUrl: "",
    translateKey: "",
    translateLanguages: [],
    dyslexicFontUrl: "",
    localesUrl: "",
    nonce: "",
    statsUrl: ""
};

/** Script qui a chargé le widget, mémorisé au démarrage (currentScript n'existe plus ensuite). */
const currentScript = document.currentScript as HTMLScriptElement | null;

/**
 * Lit un attribut data-asw-* sur la balise script du widget.
 *
 * @param name - Nom sans le préfixe, par exemple "position"
 * @returns Valeur, ou undefined si absente
 */
function attr(name: string): string | undefined {
    const script = currentScript
        ?? document.querySelector<HTMLScriptElement>(`script[data-asw-${name}]`);
    return script?.getAttribute(`data-asw-${name}`) ?? undefined;
}

/**
 * Assemble la configuration finale à partir des deux sources.
 *
 * @returns Configuration complète
 */
export function readConfig(): Config {
    const external = (window.PhareConfig ?? window.PrismeConfig ?? window.SiennaConfig ?? {}) as Partial<Config>;
    const merged: Config = { ...config, ...definedOnly(external) };

    const side = attr("position") ?? merged.position;
    merged.position = String(side).includes("left") ? "left" : "right";

    const offset = parseNumbers(attr("offset"));
    if (offset.length) {
        merged.offset = [offset[0], offset[1] ?? offset[0]];
    }
    const size = Number(attr("size"));
    if (size > 0) {
        merged.size = Math.min(96, Math.max(40, size));
    }

    merged.lang = attr("lang") ?? merged.lang;
    merged.color = attr("color") ?? merged.color;
    merged.statementUrl = attr("statement") ?? merged.statementUrl;
    merged.shortcut = attr("shortcut") ?? merged.shortcut;
    merged.translateUrl = attr("translate-url") ?? attr("translate-endpoint") ?? merged.translateUrl;
    merged.translateKey = attr("translate-key") ?? merged.translateKey;
    merged.dyslexicFontUrl = attr("dyslexic-font") ?? merged.dyslexicFontUrl;
    merged.localesUrl = attr("locales") ?? merged.localesUrl ?? "";
    merged.statsUrl = attr("stats") ?? merged.statsUrl ?? "";

    const languages = attr("translate-languages");
    if (languages) {
        merged.translateLanguages = languages.split(",").map((code) => code.trim()).filter(Boolean);
    }

    const provider = attr("translate") ?? attr("translate-provider") ?? external.translateProvider;
    merged.translateProvider = readProvider(provider, merged.translateUrl);

    merged.nonce = attr("nonce")
        ?? merged.nonce
        ?? "";
    if (!merged.nonce) {
        merged.nonce = document.querySelector<HTMLElement>("script[nonce]")?.nonce ?? "";
    }

    if (!merged.localesUrl && currentScript?.src) {
        merged.localesUrl = new URL("locales/", currentScript.src).href;
    }

    Object.assign(config, merged);
    return config;
}

/**
 * Choisit le service de traduction. Une adresse fournie sans service explicite
 * désigne un serveur LibreTranslate.
 *
 * « off » supprime la traduction : ni bouton, ni script Google, ni requête.
 *
 * @param raw - Valeur demandée
 * @param url - Adresse configurée
 * @returns Service connu
 */
function readProvider(raw: unknown, url: string): TranslateProvider {
    // Accepte aussi translateProvider: false en JavaScript, et "false", "none", "0" en attribut.
    const value = raw === undefined || raw === null ? "" : String(raw).trim().toLowerCase();
    if (value === "google" || value === "libretranslate" || value === "endpoint" || value === "off") {
        return value;
    }
    if (value === "none" || value === "false" || value === "0" || value === "non") {
        return "off";
    }
    return url ? "libretranslate" : "google";
}

/**
 * Découpe une liste de nombres séparés par des virgules.
 *
 * @param raw - Texte comme "20,30"
 * @returns Nombres valides
 */
function parseNumbers(raw: string | undefined): number[] {
    if (!raw) {
        return [];
    }
    return raw.split(",").map(Number).filter((value) => Number.isFinite(value));
}

/**
 * Retire les champs non définis pour ne pas écraser les valeurs par défaut.
 *
 * @param source - Objet partiel
 * @returns Copie sans undefined
 */
function definedOnly<T extends object>(source: T): Partial<T> {
    return Object.fromEntries(
        Object.entries(source).filter(([, value]) => value !== undefined && value !== null)
    ) as Partial<T>;
}
