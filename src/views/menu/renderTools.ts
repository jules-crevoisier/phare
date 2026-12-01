/**
 * Applique chaque outil selon les clés réellement stockées.
 */

import { userSettings } from "@/globals/userSettings";
import stopAnimations from "@/tools/stopAnimations";
import readableFont from "@/tools/readableFont";
import bigCursor from "@/tools/bigCursor";
import highlightTitle from "@/tools/highlightTitle";
import readingGuide from "@/tools/readingGuide";
import readingMask from "@/tools/readingMask";
import highlightLinks from "@/tools/highlightLinks";
import highlightFocus from "@/tools/highlightFocus";
import hideImages from "@/tools/hideImages";
import alignText from "@/tools/alignText";
import adjustLetterSpacing from "@/tools/adjustLetterSpacing";
import adjustLineHeight from "@/tools/adjustLineHeight";
import adjustFontWeight from "@/tools/adjustFontWeight";
import screenReader from "@/tools/screenReader";
import disableAnimatedImages from "@/tools/disableAnimatedImages";
import smartContrast from "@/tools/smartContrast";
import tooltips from "@/tools/tooltips";
import dictionary from "@/tools/dictionary";

/** Relit les réglages et active ou coupe chaque outil. */
export default function renderTools(): void {
    const states = userSettings?.states ?? {};
    const align = states["text-align"];

    highlightTitle(Boolean(states["highlight-title"]));
    highlightLinks(Boolean(states["highlight-links"]));
    highlightFocus(Boolean(states["highlight-focus"]));
    adjustLetterSpacing(Boolean(states["text-spacing"] || states["letter-spacing"]));
    adjustLineHeight(Boolean(states["line-height"]));
    adjustFontWeight(Boolean(states["font-weight"]));
    readableFont(Boolean(states["readable-font"]));
    readingGuide(Boolean(states["readable-guide"]));
    readingMask(Boolean(states["reading-mask"]));
    stopAnimations(Boolean(states["stop-animations"]));
    bigCursor(Boolean(states["big-cursor"]));
    hideImages(Boolean(states["hide-images"]));
    alignText(typeof align === "string" ? align : false);
    screenReader(Boolean(states["text-to-speech"]));
    disableAnimatedImages(Boolean(states["stop-gifs"] || states["stop-animations"]));
    smartContrast(Boolean(states["smart-contrast"]));
    tooltips(Boolean(states.tooltips));
    dictionary(Boolean(states.dictionary));
}
