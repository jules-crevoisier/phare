/**
 * Démarrage du widget, une seule fois par page.
 *
 * Intégration :
 *   <script src="phare.js" data-asw-lang="fr" data-asw-position="right" defer></script>
 * ou window.PhareConfig = { ... } avant le script.
 * L'API est exposée sous window.Phare, et sous window.Prisme et window.Sienna (anciens noms).
 */

import { config, readConfig } from "@/core/config";
import { DEFAULTS, getPrefs, getSettings, loadState, resetSettings, subscribe } from "@/core/state";
import { setLanguage } from "@/i18n";
import { applySettings, reapply } from "@/page/apply";
import { isMounted, unmountHost } from "@/ui/host";
import { closePanel, destroyUI, openPanel, renderUI } from "@/ui/panel";
import { restore, resumeTranslation, translate } from "@/translate";
import { debounce, setPageStyle } from "@/core/dom";
import { trackLoad } from "@/core/stats";

export interface PhareApi {
    open: () => void;
    close: () => void;
    reset: () => void;
    translate: (lang: string) => Promise<void>;
    restoreTranslation: () => Promise<void>;
    destroy: () => void;
    version: string;
}

let bodyObserver: MutationObserver | null = null;

/** Lance le widget dès que le body existe. */
async function boot(): Promise<void> {
    if (window.Phare) {
        // Script réexécuté (Turbo, chargement en double) : on remonte juste ce qui manque.
        recover();
        return;
    }
    window.Phare = api;
    // Anciens noms du projet, gardés pour les intégrations existantes.
    window.Prisme = api;
    window.Sienna = api;
    readConfig();
    loadState();
    const lang = getPrefs().lang || config.lang || document.documentElement.lang || navigator.language;
    await setLanguage(lang);

    applySettings(getSettings());
    subscribe(applySettings);
    renderUI();
    resumeTranslation();
    watchNavigation();
    trackLoad();
    document.dispatchEvent(new CustomEvent("phare:ready", { detail: api }));
}

/**
 * Remonte le widget et réapplique les réglages quand le framework a
 * remplacé le body (Turbo Drive) ou retiré l'hôte.
 */
function recover(): void {
    if (!document.body) {
        return;
    }
    if (!isMounted()) {
        renderUI();
    }
    reapply();
    if (bodyObserver) {
        bodyObserver.disconnect();
        bodyObserver.observe(document.body, { childList: true });
    }
}

/** Surveille les navigations sans rechargement (Turbo, routeurs, rendus Ajax). */
function watchNavigation(): void {
    const check = debounce(recover, 50);
    document.addEventListener("turbo:load", check);
    document.addEventListener("turbo:render", check);
    window.addEventListener("pageshow", check);
    // Le body peut être remplacé (Turbo) ou ses enfants vidés (rendu côté client).
    new MutationObserver(check).observe(document.documentElement, { childList: true });
    bodyObserver = new MutationObserver(() => {
        if (!isMounted()) {
            check();
        }
    });
    bodyObserver.observe(document.body, { childList: true });
}

/** Retire complètement le widget et ses effets de la page. */
function destroy(): void {
    void restore();
    applySettings(DEFAULTS);
    setPageStyle("asw-page-style", "");
    destroyUI();
    unmountHost();
    bodyObserver?.disconnect();
    delete window.Phare;
    delete window.Prisme;
    delete window.Sienna;
}

const api: PhareApi = {
    open: openPanel,
    close: () => closePanel(),
    reset: resetSettings,
    translate,
    restoreTranslation: restore,
    destroy,
    version: "3.0.0"
};

declare global {
    interface Window {
        Phare?: PhareApi;
        Prisme?: PhareApi;
        Sienna?: PhareApi;
    }
}

if (document.body) {
    void boot();
} else {
    document.addEventListener("DOMContentLoaded", () => void boot(), { once: true });
}
