/**
 * Rend une grille de boutons dans l'ordre du tableau.
 */

interface MenuButtonLike {
    label: string;
    key: string;
    icon: string;
    className?: string;
}

/**
 * @param buttons - Définition des boutons
 * @param btnClass - Classe ajoutée à chaque bouton
 * @returns HTML des boutons
 */
export default function renderButtons(buttons: MenuButtonLike[], btnClass?: string): string {
    return buttons.map((button) => {
        const group = btnClass ? ` ${btnClass}` : "";
        const extra = button.className ? ` ${button.className}` : "";
        const scale = button.key === "bigger-text" ? `<span class="asw-scale" hidden>100%</span>` : "";
        return `<button class="asw-btn${group}${extra}" type="button" data-key="${button.key}" title="${button.label}" aria-pressed="false">${button.icon}<span class="asw-translate">${button.label}</span>${scale}</button>`;
    }).join("");
}
