/**
 * Traduction de page par le traducteur de sites de Google (sans clé, gratuit).
 * C'est la solution de lacity.gov. Attention : le texte de la page est envoyé
 * à Google, ce qui ne convient pas aux contenus confidentiels.
 */

import { config } from "@/core/config";
import { setPageStyle } from "@/core/dom";
import { baseLanguage } from "./languages";

declare global {
    interface Window {
        aswGoogleTranslateInit?: () => void;
        google?: {
            translate?: {
                TranslateElement: new (options: Record<string, unknown>, id: string) => unknown;
            };
        };
    }
}

const CONTAINER_ID = "asw-google-translate";
const SCRIPT_URL = "https://translate.google.com/translate_a/element.js?cb=aswGoogleTranslateInit";

/** Google utilise d'anciens codes pour quelques langues. */
const GOOGLE_CODES: Record<string, string> = { he: "iw", zh: "zh-CN", tl: "tl" };

let loading: Promise<HTMLSelectElement> | null = null;
let pageLanguage = "";

/**
 * Traduit la page dans la langue voulue.
 *
 * @param lang - Langue cible
 */
export async function googleTranslate(lang: string): Promise<void> {
    const combo = await load();
    choose(combo, GOOGLE_CODES[lang] ?? lang);
    await waitFor(() => document.documentElement.classList.contains("translated-ltr")
        || document.documentElement.classList.contains("translated-rtl"), 8000);
}

/** Revient au texte d'origine. */
export async function googleRestore(): Promise<void> {
    clearCookie();
    const combo = document.querySelector<HTMLSelectElement>(`#${CONTAINER_ID} select.goog-te-combo`);
    if (combo) {
        choose(combo, pageLanguage);
        await waitFor(() => !document.documentElement.className.includes("translated-"), 3000).catch(() => undefined);
    }
    if (document.documentElement.className.includes("translated-")) {
        // Dernier recours, documenté par Google : sans le cookie, la page se recharge en version originale.
        location.reload();
    }
}

/** Langue choisie lors d'une visite précédente (cookie googtrans). */
export function googleSavedLanguage(): string {
    const match = /(?:^|;\s*)googtrans=\/[^/]*\/([^;]+)/.exec(document.cookie);
    return match ? decodeURIComponent(match[1]) : "";
}

/**
 * Charge le script de Google une seule fois et attend sa liste de langues.
 *
 * @returns Liste déroulante cachée créée par Google
 */
function load(): Promise<HTMLSelectElement> {
    if (loading) {
        return loading;
    }
    pageLanguage = baseLanguage(document.documentElement.getAttribute("lang")) || "auto";
    setPageStyle("asw-google-style", [
        `#${CONTAINER_ID},.goog-te-banner-frame,iframe.skiptranslate,#goog-gt-tt,.goog-te-balloon-frame,.VIpgJd-ZVi9od-ORHb-OEVmcd,.VIpgJd-ZVi9od-aZ2wEe-wOHMyf{display:none!important}`,
        "body{top:0!important}",
        ".goog-text-highlight{background:none!important;box-shadow:none!important}",
        "font[style*='vertical-align']{vertical-align:inherit!important}"
    ].join("\n"));

    loading = new Promise<HTMLSelectElement>((resolve, reject) => {
        let container = document.getElementById(CONTAINER_ID);
        if (!container) {
            container = document.createElement("div");
            container.id = CONTAINER_ID;
            container.setAttribute("aria-hidden", "true");
            container.setAttribute("data-turbo-permanent", "");
            document.body.appendChild(container);
        }
        window.aswGoogleTranslateInit = () => {
            const TranslateElement = window.google?.translate?.TranslateElement;
            if (!TranslateElement) {
                reject(new Error("Google Translate indisponible"));
                return;
            }
            new TranslateElement({ pageLanguage, autoDisplay: false }, CONTAINER_ID);
            waitFor(() => document.querySelector(`#${CONTAINER_ID} select.goog-te-combo option[value]:not([value=''])`) !== null, 8000)
                .then(() => resolve(document.querySelector(`#${CONTAINER_ID} select.goog-te-combo`) as HTMLSelectElement))
                .catch(reject);
        };
        const script = document.createElement("script");
        script.src = SCRIPT_URL;
        script.async = true;
        if (config.nonce) {
            script.nonce = config.nonce;
        }
        script.onerror = () => reject(new Error("Google Translate bloqué (réseau ou CSP)"));
        document.head.appendChild(script);
    });
    loading.catch(() => {
        loading = null;
    });
    return loading;
}

/**
 * Sélectionne une langue dans la liste de Google, comme le ferait un clic.
 *
 * @param combo - Liste de Google
 * @param code - Code Google
 */
function choose(combo: HTMLSelectElement, code: string): void {
    combo.value = code;
    combo.dispatchEvent(new Event("change", { bubbles: true }));
}

/** Efface le cookie qui mémorise la langue chez Google, sur tous les domaines possibles. */
function clearCookie(): void {
    const expired = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
    document.cookie = expired;
    const parts = location.hostname.split(".");
    for (let i = 0; i < parts.length - 1; i++) {
        document.cookie = `${expired}; domain=.${parts.slice(i).join(".")}`;
    }
}

/**
 * Attend qu'une condition devienne vraie.
 *
 * @param test - Condition
 * @param timeout - Délai maximum en millisecondes
 */
function waitFor(test: () => boolean, timeout: number): Promise<void> {
    return new Promise((resolve, reject) => {
        const start = Date.now();
        const tick = (): void => {
            if (test()) {
                resolve();
            } else if (Date.now() - start > timeout) {
                reject(new Error("Délai dépassé"));
            } else {
                window.setTimeout(tick, 100);
            }
        };
        tick();
    });
}
