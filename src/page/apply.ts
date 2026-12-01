/**
 * Applique les réglages à la page, et les maintient quand la page change
 * (rendu Angular, navigation Turbo, contenu chargé en Ajax).
 */

import { debounce, isWidgetNode, setPageStyle } from "@/core/dom";
import { Settings } from "@/core/state";
import { applyFontScale, getFontScale, refreshFontScale } from "./fontScale";
import { buildPageCss } from "./styles";
import { scanMedia, setMediaStopped } from "@/features/media";
import { setSpeech } from "@/features/speech";
import { setOverlays } from "@/features/overlays";

const STYLE_ID = "asw-page-style";
const SPEAKING_CSS = "[data-asw-speaking]{outline:3px solid #ffbf00!important;outline-offset:3px!important;background-color:rgba(255,235,59,.35)!important}";

let current: Readonly<Settings> | null = null;
let observer: MutationObserver | null = null;

/**
 * Applique un jeu de réglages complet.
 *
 * @param settings - Réglages en vigueur
 */
export function applySettings(settings: Readonly<Settings>): void {
    const previous = current;
    current = settings;

    const css = buildPageCss(settings);
    setPageStyle(STYLE_ID, settings.speech ? `${css}\n${SPEAKING_CSS}` : css);

    if (!previous || previous.fontScale !== settings.fontScale || getFontScale() !== settings.fontScale) {
        applyFontScale(settings.fontScale);
    }
    if (!previous || previous.stopAnimations !== settings.stopAnimations) {
        setMediaStopped(settings.stopAnimations);
    }
    setSpeech(settings.speech);
    setOverlays({ guide: settings.guide, mask: settings.mask, tooltips: settings.tooltips });
    watchPage(settings.fontScale !== 1 || settings.stopAnimations);
}

/** Réapplique ce qui dépend du DOM, après une navigation complète (Turbo). */
export function reapply(): void {
    if (!current) {
        return;
    }
    const settings = current;
    current = null;
    // Le body a pu être remplacé : l'ancien observateur ne voit plus rien.
    observer?.disconnect();
    observer = null;
    applySettings(settings);
}

/**
 * Surveille l'ajout de contenu, seulement quand un réglage en dépend.
 *
 * @param needed - true si un réglage doit suivre le nouveau contenu
 */
function watchPage(needed: boolean): void {
    if (!needed) {
        observer?.disconnect();
        observer = null;
        return;
    }
    if (observer) {
        return;
    }
    const refresh = debounce(() => {
        observer?.takeRecords();
        refreshFontScale();
        scanMedia();
        // Nos propres écritures ont pu produire des mutations : on les ignore.
        observer?.takeRecords();
    }, 200);
    observer = new MutationObserver((mutations) => {
        const relevant = mutations.some((mutation) => Array.from(mutation.addedNodes).some((node) =>
            !isWidgetNode(node) && (node.nodeType === Node.TEXT_NODE ? Boolean(node.nodeValue?.trim()) : node instanceof HTMLElement)
        ));
        if (relevant) {
            refresh();
        }
    });
    observer.observe(document.body, { childList: true, subtree: true });
}
