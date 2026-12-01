/**
 * Briques du menu : tuiles à bascule, groupes de choix, interrupteurs.
 * Chacune suit le motif ARIA correspondant (APG) et se met à jour
 * via une fonction sync appelée à chaque changement d'état.
 */

import { h } from "@/core/dom";
import { t } from "@/i18n";
import { icon, iconElement } from "./icons";

export type Sync = () => void;

/**
 * Tuile à bascule (bouton aria-pressed).
 *
 * @param label - Libellé anglais
 * @param iconName - Pictogramme
 * @param isOn - Lit l'état courant
 * @param toggle - Inverse l'état
 * @param hint - Précision affichée sous le libellé
 * @returns Élément et fonction de mise à jour
 */
export function toggleTile(
    label: string,
    iconName: string,
    isOn: () => boolean,
    toggle: () => void,
    hint?: string
): [HTMLButtonElement, Sync] {
    const button = h("button", { type: "button", class: "tile", "aria-pressed": "false" });
    const state = h("span", { class: "state" });
    state.innerHTML = icon("check");
    const text = h("span", {}, t(label));
    if (hint) {
        text.append(h("small", {}, t(hint)));
    }
    button.append(state, iconElement(iconName), text);
    button.addEventListener("click", toggle);
    return [button, () => button.setAttribute("aria-pressed", String(isOn()))];
}

export interface Choice {
    value: string;
    label: string;
    icon?: string;
}

/**
 * Groupe de choix exclusifs : radiogroup, flèches pour se déplacer,
 * un seul arrêt de tabulation sur le choix actif (APG Radio Group).
 *
 * @param name - Libellé anglais du groupe
 * @param choices - Choix possibles
 * @param read - Valeur courante
 * @param write - Enregistre une valeur
 * @param variant - "segmented" pour une barre, "grid" pour des tuiles
 * @returns Élément et fonction de mise à jour
 */
export function radioGroup(
    name: string,
    choices: Choice[],
    read: () => string,
    write: (value: string) => void,
    variant: "segmented" | "grid" = "segmented"
): [HTMLElement, Sync] {
    const group = h("div", { role: "radiogroup", "aria-label": t(name), class: variant });
    const radios = choices.map((choice) => {
        const radio = h("button", { type: "button", role: "radio", "aria-checked": "false", "data-value": choice.value });
        if (variant === "grid") {
            radio.className = "tile";
            const state = h("span", { class: "state" });
            state.innerHTML = icon("check");
            radio.append(state);
        }
        if (choice.icon) {
            radio.append(iconElement(choice.icon));
        }
        radio.append(h("span", {}, t(choice.label)));
        radio.addEventListener("click", () => {
            write(choice.value);
        });
        group.append(radio);
        return radio;
    });

    group.addEventListener("keydown", (event) => {
        const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
        let step = keys[event.key];
        if (event.key === "Home" || event.key === "End") {
            step = 0;
        }
        if (step === undefined) {
            return;
        }
        event.preventDefault();
        const rtl = getComputedStyle(group).direction === "rtl" && event.key.startsWith("Arrow") && /Left|Right/.test(event.key);
        const index = radios.indexOf(event.target as HTMLButtonElement);
        let next = (index + (rtl ? -step : step) + radios.length) % radios.length;
        if (event.key === "Home") {
            next = 0;
        }
        if (event.key === "End") {
            next = radios.length - 1;
        }
        radios[next].focus();
        write(choices[next].value);
    });

    const sync = (): void => {
        const value = read();
        const active = radios.find((radio) => radio.dataset.value === value) ?? radios[0];
        radios.forEach((radio) => {
            const checked = radio === active && radio.dataset.value === value;
            radio.setAttribute("aria-checked", String(checked));
            radio.tabIndex = radio === active ? 0 : -1;
        });
    };
    return [group, sync];
}

/**
 * Interrupteur (role switch) avec son libellé visible.
 *
 * @param label - Libellé anglais
 * @param iconName - Pictogramme
 * @param isOn - Lit l'état
 * @param toggle - Inverse l'état
 * @returns Ligne complète et fonction de mise à jour
 */
export function switchRow(
    label: string,
    iconName: string,
    isOn: () => boolean,
    toggle: () => void
): [HTMLElement, Sync] {
    const id = `asw-sw-${Math.random().toString(36).slice(2, 8)}`;
    const button = h("button", { type: "button", role: "switch", class: "switch", "aria-checked": "false", "aria-labelledby": id });
    button.addEventListener("click", toggle);
    const row = h("div", { class: "row" },
        h("span", { class: "row-label", id }, iconElement(iconName), t(label)),
        button
    );
    return [row, () => button.setAttribute("aria-checked", String(isOn()))];
}

/**
 * Ligne avec un libellé à gauche et un contrôle à droite.
 *
 * @param label - Libellé anglais
 * @param iconName - Pictogramme
 * @param control - Contrôle
 * @param id - Identifiant du libellé, pour aria-labelledby
 * @returns Ligne
 */
export function row(label: string, iconName: string, control: HTMLElement, id?: string): HTMLElement {
    return h("div", { class: "row" },
        h("span", { class: "row-label", id }, iconElement(iconName), t(label)),
        control
    );
}

/**
 * Section titrée du menu.
 *
 * @param title - Titre anglais
 * @param children - Contenu
 * @returns Section
 */
export function section(title: string, ...children: (HTMLElement | null | false)[]): HTMLElement {
    const id = `asw-s-${title.toLowerCase().replace(/[^a-z]+/g, "-")}`;
    return h("section", { class: "section", "aria-labelledby": id },
        h("h3", { id }, t(title)),
        ...children
    );
}
