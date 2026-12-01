/**
 * Applique l'ensemble des réglages enregistrés.
 * Une seule voie, utilisée au chargement, après un profil, et après une navigation.
 */

import { pluginConfig } from "@/globals/pluginConfig";
import { userSettings } from "@/globals/userSettings";
import adjustFontSize from "@/tools/adjustFontSize";
import enableContrast from "@/tools/enableContrast";
import renderTools from "@/views/menu/renderTools";
import { getWidgetHost, queryWidget, queryWidgetAll } from "@/runtime/widgetHost";

/**
 * Réapplique taille, contraste, outils et l'état visuel des boutons.
 */
export function applyAllSettings(): void {
    const states = userSettings.states ?? {};
    const scale = readScale(states.fontSize);

    adjustFontSize(scale);
    enableContrast(typeof states.contrast === "string" ? states.contrast : false);
    renderTools();
    paintControls(states, scale);
}

/**
 * Lit un facteur de zoom compris entre 0,1 et 2.
 *
 * @param value - Valeur stockée
 * @returns Facteur utilisable
 */
function readScale(value: string | number | boolean | undefined): number {
    const scale = typeof value === "number" ? value : 1;
    return Math.min(2, Math.max(0.1, scale));
}

/**
 * Met à jour le pourcentage affiché et les boutons actifs.
 *
 * @param states - Réglages courants
 * @param scale - Facteur de zoom affiché
 */
function paintControls(
    states: Record<string, string | number | boolean>,
    scale: number
): void {
    queryWidgetAll(".asw-btn").forEach((button) => {
        button.classList.remove("asw-selected");
        button.setAttribute("aria-pressed", "false");
    });
    paintTextSize(scale);
    paintSwitch(states.oversized);
    paintCycle("[data-key='contrast-plus']", Boolean(states.contrast));
    paintCycle("[data-key='text-align']", Boolean(states["text-align"]));

    Object.entries(states).forEach(([key, value]) => {
        if (!value || key === "fontSize") {
            return;
        }
        const selected = key === "contrast" || key === "text-align" ? String(value) : key;
        const button = queryWidget(`[data-key="${selected}"]`);
        button?.classList.add("asw-selected");
        button?.setAttribute("aria-pressed", "true");
    });
}

/**
 * Affiche le pourcentage sur le bouton de taille quand le zoom n'est pas à 100 %.
 *
 * @param scale - Facteur de zoom
 */
function paintTextSize(scale: number): void {
    const bigger = queryWidget("[data-key='bigger-text']");
    if (!bigger) {
        return;
    }
    const active = scale !== 1;
    bigger.classList.toggle("asw-selected", active);
    bigger.setAttribute("aria-pressed", active ? "true" : "false");
    const percent = bigger.querySelector(".asw-scale");
    if (percent instanceof HTMLElement) {
        percent.hidden = !active;
        percent.textContent = `${Math.round(scale * 100)}%`;
    }
}

/**
 * Allume l'interrupteur du widget agrandi, et la classe sur l'hôte.
 *
 * @param enabled - true si le widget doit être plus grand
 */
function paintSwitch(enabled: string | number | boolean | undefined): void {
    const on = Boolean(enabled);
    getWidgetHost()?.classList.toggle("asw-oversized", on);
    const launcher = queryWidget<HTMLElement>(".asw-menu-btn");
    if (launcher) {
        const size = on ? Math.round(pluginConfig.size * 1.3) : pluginConfig.size;
        launcher.style.width = `${size}px`;
        launcher.style.height = `${size}px`;
    }
    const button = queryWidget("#asw-oversized");
    button?.setAttribute("aria-checked", on ? "true" : "false");
}

/**
 * Marque un bouton qui représente un cycle, pas une clé fixe.
 *
 * @param selector - Bouton visé
 * @param active - true si une valeur du cycle est en cours
 */
function paintCycle(selector: string, active: boolean): void {
    const button = queryWidget(selector);
    button?.classList.toggle("asw-selected", active);
    button?.setAttribute("aria-pressed", active ? "true" : "false");
}
