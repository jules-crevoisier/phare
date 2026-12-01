/**
 * Pictogrammes du menu, dessinés au trait sur une grille de 24 px.
 * Ils sont décoratifs : le texte du bouton porte toujours le sens.
 */

const PATHS: Record<string, string> = {
    access: "<circle cx='12' cy='4.5' r='2'/><path d='M4 8.5l8 1.5 8-1.5M12 10v4.5M12 14.5l-3.5 7M12 14.5l3.5 7'/>",
    close: "<path d='M6 6l12 12M18 6L6 18'/>",
    reset: "<path d='M3 12a9 9 0 1 0 3-6.7L3 8'/><path d='M3 3v5h5'/>",
    minus: "<path d='M5 12h14'/>",
    plus: "<path d='M12 5v14M5 12h14'/>",
    back: "<path d='M15 18l-6-6 6-6'/>",
    chevron: "<path d='M9 6l6 6-6 6'/>",
    external: "<path d='M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5'/>",
    check: "<path d='M5 12.5l4.5 4.5L19 7.5'/>",
    eye: "<path d='M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z'/><circle cx='12' cy='12' r='3'/>",
    ear: "<path d='M6 9a6 6 0 0 1 12 0c0 3.5-3 4.5-3 7.5a3.5 3.5 0 0 1-6.5 1.5'/><path d='M9.5 9.5a2.5 2.5 0 0 1 5 0c0 1.5-1.5 2-1.5 3'/>",
    letters: "<path d='M3 18l4.5-12L12 18M4.8 13.5h5.4'/><path d='M14 11.5a3 3 0 0 1 6 .5V18M20 15c-1-1.2-6-1.5-6 1 0 2.5 5 2 6 0'/>",
    target: "<circle cx='12' cy='12' r='9'/><circle cx='12' cy='12' r='5'/><circle cx='12' cy='12' r='1'/>",
    zapOff: "<path d='M13 2L5 13h6l-1 9 4-5.5M17.5 13H19l-2.5 3.5M3 3l18 18'/>",
    bulb: "<path d='M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z'/>",
    hand: "<path d='M8 11V5a1.5 1.5 0 0 1 3 0v5M11 10V3.5a1.5 1.5 0 0 1 3 0V10M14 10V5a1.5 1.5 0 0 1 3 0v6M17 9a1.5 1.5 0 0 1 3 0v4.5c0 4-2.5 7.5-7 7.5-2.5 0-4-1-5.5-3L4.5 14a1.5 1.5 0 0 1 2.3-2L8 13'/>",
    textSize: "<path d='M3 7V5h11v2M8.5 5v14M6.5 19h4M14 13v-1.5h7V13M17.5 11.5V19M16 19h3'/>",
    lineHeight: "<path d='M11 6h10M11 12h10M11 18h10M4 8l2.5-3L9 8M4 16l2.5 3L9 16M6.5 5v14'/>",
    spacing: "<path d='M2 12h4M18 12h4M4 10l-2 2 2 2M20 10l2 2-2 2M8 17l2-10h1l2 10M8.8 13.5h3.4M15 7v10'/>",
    font: "<path d='M4 20L10 4h1l6 16M6.5 14h8M17 20h4M2 20h4'/>",
    alignLeft: "<path d='M4 6h16M4 10h10M4 14h16M4 18h10'/>",
    alignCenter: "<path d='M4 6h16M7 10h10M4 14h16M7 18h10'/>",
    alignRight: "<path d='M4 6h16M10 10h10M4 14h16M10 18h10'/>",
    bold: "<path d='M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z'/>",
    ban: "<circle cx='12' cy='12' r='9'/><path d='M5.6 5.6l12.8 12.8'/>",
    contrast: "<circle cx='12' cy='12' r='9'/><path d='M12 3v18' /><path d='M12 3a9 9 0 0 1 0 18z' fill='currentColor'/>",
    moon: "<path d='M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z'/>",
    sun: "<circle cx='12' cy='12' r='4'/><path d='M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'/>",
    invert: "<rect x='3' y='3' width='18' height='18' rx='3'/><path d='M3 21L21 3' /><path d='M21 3v15a3 3 0 0 1-3 3H3z' fill='currentColor'/>",
    drop: "<path d='M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z'/>",
    dropHalf: "<path d='M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z'/><path d='M12 3v17a6 6 0 0 1-6-6c0-4.5 6-11 6-11z' fill='currentColor'/>",
    dropFull: "<path d='M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z' fill='currentColor'/>",
    speaker: "<path d='M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12'/>",
    ruler: "<path d='M2 12h20'/><path d='M2 8h20M2 16h20' opacity='.35'/>",
    mask: "<rect x='2' y='3' width='20' height='18' rx='2'/><path d='M2 9h20M2 15h20' /><path d='M3 4h18v4H3zM3 16h18v4H3z' fill='currentColor' opacity='.45' stroke='none'/>",
    tooltip: "<path d='M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-6l-2 3-2-3H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z'/><path d='M8 9h8M8 12h5'/>",
    link: "<path d='M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1'/><path d='M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1'/>",
    heading: "<path d='M5 4v16M15 4v16M5 12h10M18 20v-7l-2 1'/>",
    focus: "<path d='M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3'/><rect x='8' y='8' width='8' height='8' rx='1'/>",
    cursor: "<path d='M5 3l14 8-6 1.5L10 19z'/><path d='M13 12.5l5 5'/>",
    pause: "<circle cx='12' cy='12' r='9'/><path d='M10 9v6M14 9v6'/>",
    imageOff: "<path d='M3 3l18 18M21 15V5a2 2 0 0 0-2-2H9M3 7v12a2 2 0 0 0 2 2h12'/><path d='M3 16l5-5 4 4M14 10l1-1 6 6'/>",
    structure: "<path d='M4 5h7M4 12h7M4 19h7M15 5h5M17 12h3M17 19h3M15 5v14'/>",
    globe: "<circle cx='12' cy='12' r='9'/><path d='M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18'/>",
    settings: "<circle cx='12' cy='12' r='3'/><path d='M12 2v3M12 19v3M4.9 4.9L7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1'/>",
    eyeOff: "<path d='M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3 3.8M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2'/>",
    keyboard: "<rect x='2' y='6' width='20' height='12' rx='2'/><path d='M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10'/>"
};

/**
 * Renvoie le SVG d'un pictogramme, masqué des technologies d'assistance.
 *
 * @param name - Nom du pictogramme
 * @returns Balise svg sous forme de texte
 */
export function icon(name: string): string {
    return `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${PATHS[name] ?? ""}</svg>`;
}

/**
 * Crée un élément span contenant le pictogramme.
 *
 * @param name - Nom du pictogramme
 * @returns Élément prêt à insérer
 */
export function iconElement(name: string): HTMLSpanElement {
    const span = document.createElement("span");
    span.className = "ico-wrap";
    span.innerHTML = icon(name);
    return span;
}
