/**
 * Traduit les réglages en une seule feuille de style pour la page.
 * Tout ce qui peut se faire en CSS se fait ici : c'est instantané
 * et le navigateur l'applique aussi au contenu ajouté plus tard.
 */

import { config } from "@/core/config";
import { HOST_ID, ICON_FONTS, PAGE } from "@/core/dom";
import { ColorMode, Settings } from "@/core/state";

const NOT_MEDIA = ":not(img):not(picture):not(video):not(canvas):not(svg):not(svg *):not(iframe)";

/** Filtre CSS de chaque mode de couleur, et le filtre inverse pour garder le menu lisible. */
const FILTERS: Partial<Record<ColorMode, [string, string]>> = {
    high: ["contrast(1.35)", "contrast(0.75)"],
    invert: ["invert(1) hue-rotate(180deg)", "invert(1) hue-rotate(180deg)"],
    mono: ["grayscale(1)", "none"],
    "low-sat": ["saturate(0.4)", "saturate(2.5)"],
    "high-sat": ["saturate(2)", "saturate(0.5)"]
};

/** Couleurs des deux thèmes de contraste : fond, texte, liens, bordures, titres. */
const THEMES: Partial<Record<ColorMode, string[]>> = {
    dark: ["#000", "#fff", "#ffeb3b", "#bdbdbd", "#66e0ff"],
    light: ["#fff", "#000", "#0033cc", "#424242", "#1a1a1a"]
};

/**
 * Curseur agrandi : flèche noire bordée de blanc, visible sur tous les fonds.
 * Le point chaud reste en haut à gauche, comme un curseur normal.
 */
const CURSOR = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 24 24'%3E%3Cpath d='M4 2l15 11-6.5 1 4 7.5-3 1.5-4-7.5L4 20z' fill='%23000' stroke='%23fff' stroke-width='1.5' stroke-linejoin='round'/%3E%3C/svg%3E\") 4 2";
const POINTER = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 24 24'%3E%3Cpath d='M9 2.5a1.5 1.5 0 0 1 3 0V10l1-.2a1.5 1.5 0 0 1 2 1.2l1-.2a1.5 1.5 0 0 1 2 1.2l.5-.1a1.5 1.5 0 0 1 2 1.4V17c0 3-2 5.5-5.5 5.5h-2c-2 0-3.3-.8-4.5-2.4l-3.6-5a1.6 1.6 0 0 1 2.4-2.1L9 14.5z' fill='%23000' stroke='%23fff' stroke-width='1.3' stroke-linejoin='round'/%3E%3C/svg%3E\") 10 2";

/**
 * Construit la feuille de style de la page.
 *
 * @param s - Réglages en vigueur
 * @returns CSS, vide si rien n'est actif
 */
export function buildPageCss(s: Readonly<Settings>): string {
    const rules: string[] = [];
    const text = `${PAGE}${ICON_FONTS}`;

    if (s.lineHeight) {
        rules.push(`${PAGE}{line-height:${s.lineHeight}!important}`);
    }
    if (s.textSpacing) {
        // Valeurs du critère WCAG 1.4.12 (espacement du texte).
        rules.push(`${PAGE}{letter-spacing:.12em!important;word-spacing:.16em!important}`);
        rules.push(`${PAGE}:is(p,li,dd,blockquote){margin-bottom:2em!important}`);
    }
    if (s.font === "readable") {
        rules.push(`${text}{font-family:Verdana,"Atkinson Hyperlegible",Tahoma,"Segoe UI",Arial,sans-serif!important}`);
    }
    if (s.font === "dyslexic") {
        if (config.dyslexicFontUrl) {
            rules.push(`@font-face{font-family:"OpenDyslexic";src:url("${config.dyslexicFontUrl}");font-display:swap}`);
        }
        rules.push(`${text}{font-family:"OpenDyslexic","Comic Sans MS","Comic Neue",Verdana,sans-serif!important}`);
    }
    if (s.bold) {
        rules.push(`${text}${NOT_MEDIA}{font-weight:700!important}`);
    }
    if (s.align) {
        rules.push(`${PAGE}${NOT_MEDIA}{text-align:${s.align}!important}`);
    }

    rules.push(...colorRules(s.color));

    if (s.links) {
        rules.push(`${PAGE}:is(a[href],[role=link]){background:#ffeb3b!important;color:#000!important;text-decoration:underline 2px!important;outline:2px solid #000!important;outline-offset:1px}`);
        rules.push(`${PAGE}:is(a[href],[role=link]) *{color:#000!important}`);
    }
    if (s.headings) {
        rules.push(`${PAGE}:is(h1,h2,h3,h4,h5,h6,[role=heading]){outline:3px solid ${config.color}!important;outline-offset:4px!important;border-radius:2px}`);
    }
    if (s.focus) {
        rules.push(`${PAGE}:focus,${PAGE}:focus-visible{outline:4px solid #000!important;outline-offset:2px!important;box-shadow:0 0 0 2px #fff,0 0 0 8px #ffbf00!important;z-index:1}`);
    }
    if (s.cursor) {
        rules.push(`html,body,${PAGE}{cursor:${CURSOR},auto!important}`);
        rules.push(`${PAGE}:is(a[href],button,[role=button],label,select,summary,[onclick]),${PAGE}:is(a[href],button) *{cursor:${POINTER},pointer!important}`);
    }
    if (s.stopAnimations) {
        rules.push(`html,${PAGE},${PAGE}::before,${PAGE}::after{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:0s!important;transition-delay:0s!important;scroll-behavior:auto!important}`);
    }
    if (s.hideImages) {
        rules.push(`${PAGE}:is(img,picture,video,canvas,figure>svg,[role=img]:not(svg)){visibility:hidden!important}`);
        rules.push(`${PAGE}{background-image:none!important}`);
    }

    return rules.join("\n");
}

/**
 * Règles du mode de couleur : filtre global, ou palette forcée pour les contrastes.
 *
 * @param mode - Mode choisi
 * @returns Règles CSS
 */
function colorRules(mode: ColorMode): string[] {
    const filter = FILTERS[mode];
    if (filter) {
        const rules = [`html{filter:${filter[0]}!important}`];
        if (filter[1] !== "none") {
            // Le menu reçoit le filtre inverse : il garde ses vraies couleurs.
            rules.push(`#${HOST_ID}{--asw-counter-filter:${filter[1]}}`);
        }
        if (mode === "invert") {
            rules.push(`${PAGE}:is(img,picture,video,iframe,[style*='background-image']){filter:invert(1) hue-rotate(180deg)!important}`);
        }
        return rules;
    }

    const theme = THEMES[mode];
    if (!theme) {
        return [];
    }
    const [background, color, link, border, heading] = theme;
    return [
        `html,body,${PAGE}${NOT_MEDIA}{background-color:${background}!important;background-image:none!important;color:${color}!important;border-color:${border}!important;text-shadow:none!important;box-shadow:none!important}`,
        `${PAGE}:is(a[href],a[href] *,[role=link]){color:${link}!important;text-decoration:underline!important}`,
        `${PAGE}:is(h1,h2,h3,h4,h5,h6){color:${heading}!important}`,
        `${PAGE}:is(input,textarea,select,button){border:1px solid ${color}!important}`,
        `${PAGE}::placeholder{color:${border}!important;opacity:1!important}`,
        `${PAGE} svg:not([fill='none']){fill:currentColor}`
    ];
}
