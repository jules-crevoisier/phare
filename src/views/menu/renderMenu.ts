/**
 * Construit le panneau UserWay et branche ses commandes.
 * Le panneau est créé caché : openMenu l'affiche.
 */

import template from "./menuWithTranslation.html";
import css from "./menu.css";
import MenuButtons from "./menuButtons";
import renderButtons from "./renderButtons";
import reset from "./reset";
import toggleMenu from "./toggleMenu";
import { ILanguage, LANGUAGES } from "../../i18n/Languages";
import { t } from "../../i18n/translate";
import changeLanguage from "@/i18n/changeLanguageWithPageTranslation";
import { pluginConfig } from "@/globals/pluginConfig";
import { userSettings, saveUserSettings } from "@/globals/userSettings";
import { $widget, updateWidgetPosition } from "../widget/widget";
import ProfileManager from "@/profiles/ProfileManager";
import { applyAllSettings } from "@/runtime/applySettings";
import { bindEscape } from "@/runtime/menuA11y";
import { WIDGET_HOST_ID } from "@/enum/Selectors";
import { getWidgetShadow, stampNonce } from "@/runtime/widgetHost";

const POSITIONS = [
    ["bottom-left", "Bottom Left"],
    ["bottom-right", "Bottom Right"],
    ["top-left", "Top Left"],
    ["top-right", "Top Right"],
    ["center-left", "Center Left"],
    ["center-right", "Center Right"]
] as const;

const FLAGS: Record<string, string> = {
    en: "🇺🇸", fr: "🇫🇷", es: "🇪🇸", de: "🇩🇪", it: "🇮🇹", pt: "🇵🇹",
    nl: "🇳🇱", ar: "🇸🇦", ru: "🇷🇺", zh: "🇨🇳", "zh-Hans": "🇨🇳", "zh-Hant": "🇹🇼",
    ja: "🇯🇵", ko: "🇰🇷", pl: "🇵🇱", tr: "🇹🇷", sv: "🇸🇪", da: "🇩🇰", no: "🇳🇴"
};

let shortcutBound = false;

/** Construit le menu dans le shadow root. */
export default function renderMenu(): HTMLElement {
    const container = document.createElement("div");
    container.className = "asw-menu-root";
    container.innerHTML = `<style>${css}</style>${template}`;
    container.querySelectorAll("style").forEach((style) => {
        if (style instanceof HTMLStyleElement) {
            stampNonce(style);
        }
    });

    const menu = container.querySelector(".asw-menu");
    if (!(menu instanceof HTMLElement)) {
        return container;
    }

    placeMenu(menu, pluginConfig.position || "bottom-left");
    fillButtons(menu);
    bindLanguage(menu);
    bindProfiles(menu);
    bindOversized(menu);
    bindPosition(menu);
    bindTools(menu);
    bindStructure(menu);
    bindStatement(menu);
    bindChrome(container);
    bindShortcut();

    container.hidden = true;
    $widget.appendChild(container);
    applyAllSettings();
    return container;
}

/**
 * Aligne le panneau du même côté que le bouton.
 *
 * @param menu - Dialogue
 * @param position - Position du bouton
 */
function placeMenu(menu: HTMLElement, position: string): void {
    const onRight = position.includes("right");
    menu.style.right = onRight ? "0px" : "auto";
    menu.style.left = onRight ? "auto" : "0px";
}

/**
 * Remplit la grille des quinze outils.
 *
 * @param menu - Dialogue
 */
function fillButtons(menu: HTMLElement): void {
    const tools = menu.querySelector(".tools");
    if (tools) {
        tools.innerHTML = renderButtons(MenuButtons);
    }
}

/**
 * Liste des langues du widget, repliée comme sur UserWay.
 *
 * @param menu - Dialogue
 */
function bindLanguage(menu: HTMLElement): void {
    const toggle = menu.querySelector("#asw-language-toggle");
    const list = menu.querySelector("#asw-language-list");
    if (!(toggle instanceof HTMLButtonElement) || !(list instanceof HTMLElement)) {
        return;
    }
    paintLanguage(menu);
    list.innerHTML = LANGUAGES.map((lang: ILanguage) =>
        `<button type="button" data-lang="${lang.code}">${FLAGS[lang.code] ?? ""} ${lang.label}</button>`
    ).join("");
    toggle.addEventListener("click", () => setOpen(toggle, list, list.hidden));
    list.querySelectorAll("button").forEach((button) => {
        button.addEventListener("click", () => {
            const code = button instanceof HTMLElement ? button.dataset.lang : "";
            if (!code) {
                return;
            }
            void changeLanguage(code, false);
            paintLanguage(menu);
            setOpen(toggle, list, false);
        });
    });
}

/**
 * Affiche la langue courante sur la ligne du haut.
 *
 * @param menu - Dialogue
 */
function paintLanguage(menu: HTMLElement): void {
    const code = userSettings.lang || "en";
    const lang = LANGUAGES.find((item) => item.code === code) ?? LANGUAGES.find((item) => item.code === "en");
    const label = menu.querySelector("#asw-language-label");
    const flag = menu.querySelector("#asw-language-flag");
    if (label) {
        label.textContent = lang?.label ?? code;
    }
    if (flag) {
        flag.textContent = FLAGS[code] ?? code.slice(0, 2).toUpperCase();
    }
}

/**
 * Profils repliés, ouverts au clic.
 *
 * @param menu - Dialogue
 */
function bindProfiles(menu: HTMLElement): void {
    const toggle = menu.querySelector("#asw-profiles-toggle");
    const grid = menu.querySelector("#asw-profiles-grid");
    if (!(toggle instanceof HTMLButtonElement) || !(grid instanceof HTMLElement)) {
        return;
    }
    renderProfileCards(grid);
    toggle.addEventListener("click", () => setOpen(toggle, grid, grid.hidden));
}

/**
 * Dessine les six cartes de profil.
 *
 * @param grid - Conteneur des cartes
 */
function renderProfileCards(grid: HTMLElement): void {
    const manager = ProfileManager.getInstance();
    const current = manager.getCurrentProfile();
    grid.innerHTML = manager.getAvailableProfiles().filter((profile) => profile.id !== "default").map((profile) => `
        <button type="button" class="asw-profile-card ${profile.id === current.id ? "selected" : ""}" data-profile-id="${profile.id}">
            <span class="asw-profile-icon" aria-hidden="true">${profile.icon}</span>
            <span class="asw-profile-name asw-translate" data-translate="${profile.name}">${t(profile.name)}</span>
        </button>
    `).join("");

    grid.querySelectorAll(".asw-profile-card").forEach((card) => {
        card.addEventListener("click", () => {
            const profileId = card instanceof HTMLElement ? card.dataset.profileId : "";
            if (!profileId) {
                return;
            }
            grid.querySelectorAll(".asw-profile-card").forEach((item) => item.classList.remove("selected"));
            card.classList.add("selected");
            ProfileManager.getInstance().applyProfile(profileId);
        });
    });
}

/**
 * Interrupteur qui agrandit le bouton et le panneau.
 *
 * @param menu - Dialogue
 */
function bindOversized(menu: HTMLElement): void {
    const button = menu.querySelector("#asw-oversized");
    if (!(button instanceof HTMLButtonElement)) {
        return;
    }
    button.addEventListener("click", () => {
        userSettings.states.oversized = !userSettings.states.oversized;
        saveUserSettings();
        applyAllSettings();
    });
}

/**
 * Choix de l'emplacement du bouton.
 *
 * @param menu - Dialogue
 */
function bindPosition(menu: HTMLElement): void {
    const toggle = menu.querySelector("#asw-move-toggle");
    const list = menu.querySelector("#asw-positions");
    if (!(toggle instanceof HTMLButtonElement) || !(list instanceof HTMLElement)) {
        return;
    }
    const current = pluginConfig.position || userSettings.position || "bottom-left";
    list.innerHTML = POSITIONS.map(([value, key]) =>
        `<button type="button" data-position="${value}" data-translate="${key}" class="asw-translate" ${value === current ? "aria-current=\"true\"" : ""}>${t(key)}</button>`
    ).join("");
    toggle.addEventListener("click", () => setOpen(toggle, list, list.hidden));
    list.querySelectorAll("button").forEach((button) => {
        button.addEventListener("click", () => {
            const position = button instanceof HTMLElement ? button.dataset.position : "";
            if (!position) {
                return;
            }
            pluginConfig.position = position;
            userSettings.position = position;
            updateWidgetPosition(position);
            placeMenu(menu, position);
            saveUserSettings();
            list.querySelectorAll("button").forEach((item) => item.removeAttribute("aria-current"));
            button.setAttribute("aria-current", "true");
            setOpen(toggle, list, false);
        });
    });
}

/**
 * Outils, cycles de contraste, de taille et d'alignement.
 *
 * @param menu - Dialogue
 */
function bindTools(menu: HTMLElement): void {
    menu.querySelectorAll(".asw-btn").forEach((el) => {
        el.addEventListener("click", () => {
            if (!(el instanceof HTMLElement) || !el.dataset.key) {
                return;
            }
            if (el.dataset.key === "page-structure") {
                openStructure(menu);
                return;
            }
            if (el.dataset.key === "bigger-text") {
                cycleValue("fontSize", [1, 1.2, 1.4, 1.6]);
            } else if (el.dataset.key === "contrast-plus") {
                cycleContrast();
            } else if (el.dataset.key === "text-align") {
                cycleValue("text-align", ["align-left", "align-center", "align-right", false]);
            } else {
                rememberTool(el.dataset.key, !el.classList.contains("asw-selected"));
            }
            saveUserSettings();
            ProfileManager.getInstance().markCustom();
            applyAllSettings();
        });
    });
}

/**
 * Fait tourner une valeur parmi une liste, puis revient au départ.
 *
 * @param key - Clé stockée
 * @param steps - Valeurs successives
 */
function cycleValue(key: string, steps: Array<string | number | false>): void {
    const current = key === "fontSize" ? userSettings.states.fontSize : userSettings.states[key];
    const index = steps.findIndex((step) => step === current || (typeof step === "number" && typeof current === "number" && Math.abs(step - current) < 0.05));
    const next = steps[(index + 1) % steps.length] ?? steps[0];
    if (key === "fontSize" && typeof next === "number") {
        userSettings.fontSize = next;
    }
    userSettings.states[key] = next === false ? false : next;
}

/** Fait tourner les contrastes, puis les coupe. */
function cycleContrast(): void {
    const steps = ["dark-contrast", "light-contrast", "high-contrast", "monochrome", false] as const;
    const index = steps.findIndex((step) => step === userSettings.states.contrast);
    const next = steps[(index + 1) % steps.length] ?? false;
    userSettings.states.contrast = next;
}

/**
 * Mémorise un outil simple. Les animations figent aussi les GIF.
 *
 * @param key - Clé de l'outil
 * @param selected - Nouvel état
 */
function rememberTool(key: string, selected: boolean): void {
    if (key === "stop-animations") {
        userSettings.states["stop-animations"] = selected;
        userSettings.states["stop-gifs"] = selected;
        return;
    }
    if (key === "text-spacing") {
        userSettings.states["text-spacing"] = selected;
        userSettings.states["letter-spacing"] = selected;
        return;
    }
    userSettings.states[key] = selected;
}

/**
 * Ouvre la liste des titres de la page.
 *
 * @param menu - Dialogue
 */
function bindStructure(menu: HTMLElement): void {
    const panel = menu.querySelector("#asw-structure");
    const back = menu.querySelector("#asw-structure-back");
    if (!(panel instanceof HTMLElement) || !(back instanceof HTMLButtonElement)) {
        return;
    }
    back.addEventListener("click", () => {
        panel.hidden = true;
    });
}

/**
 * Remplit le panneau des titres et permet d'y sauter.
 *
 * @param menu - Dialogue
 */
function openStructure(menu: HTMLElement): void {
    const panel = menu.querySelector("#asw-structure");
    const list = menu.querySelector("#asw-structure-list");
    if (!(panel instanceof HTMLElement) || !(list instanceof HTMLElement)) {
        return;
    }
    const headings = Array.from(document.querySelectorAll("h1,h2,h3,h4,h5,h6")).filter(
        (heading): heading is HTMLElement => heading instanceof HTMLElement && !heading.closest(`#${WIDGET_HOST_ID}`)
    );
    list.innerHTML = headings.length === 0
        ? `<p class="asw-empty">${t("No headings on this page")}</p>`
        : headings.map((heading, index) => {
            const level = Number(heading.tagName.slice(1));
            const text = (heading.textContent ?? "").replace(/\s+/g, " ").trim();
            return `<button type="button" class="asw-heading" data-index="${index}" style="padding-left:${12 + (level - 1) * 14}px">${escapeText(text)}</button>`;
        }).join("");
    list.querySelectorAll(".asw-heading").forEach((button) => {
        button.addEventListener("click", () => {
            const index = button instanceof HTMLElement ? Number(button.dataset.index) : -1;
            const heading = headings[index];
            if (!heading) {
                return;
            }
            heading.tabIndex = -1;
            heading.scrollIntoView({ behavior: "smooth", block: "center" });
            heading.focus();
            panel.hidden = true;
            toggleMenu();
        });
    });
    panel.hidden = false;
}

/**
 * Lien vers la déclaration du site, s'il est configuré.
 *
 * @param menu - Dialogue
 */
function bindStatement(menu: HTMLElement): void {
    const link = menu.querySelector("#asw-statement");
    if (!(link instanceof HTMLAnchorElement) || !pluginConfig.statementUrl) {
        return;
    }
    link.href = pluginConfig.statementUrl;
    link.hidden = false;
    if (pluginConfig.statementUrl.startsWith("http")) {
        link.target = "_blank";
    }
}

/**
 * Fermeture, réinitialisation, Échap et Ctrl+U.
 *
 * @param container - Racine du panneau
 */
function bindChrome(container: HTMLElement): void {
    container.querySelectorAll(".asw-menu-close, .asw-overlay").forEach((el) => {
        el.addEventListener("click", toggleMenu);
    });
    container.querySelectorAll(".asw-menu-reset").forEach((el) => {
        el.addEventListener("click", reset);
    });
    const root = getWidgetShadow();
    if (!root) {
        return;
    }
    bindEscape(root, () => container.isConnected && !container.hidden, () => {
        const structure = container.querySelector("#asw-structure");
        if (structure instanceof HTMLElement && !structure.hidden) {
            structure.hidden = true;
            return;
        }
        if (!container.hidden) {
            toggleMenu();
        }
    });
}

/** Ouvre le menu avec Ctrl+U, sans voler le raccourci dans un champ. */
function bindShortcut(): void {
    if (shortcutBound) {
        return;
    }
    shortcutBound = true;
    document.addEventListener("keydown", (event) => {
        if (event.key.toLowerCase() !== "u" || !event.ctrlKey || event.altKey || event.shiftKey) {
            return;
        }
        const target = event.target;
        if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea"))) {
            return;
        }
        event.preventDefault();
        toggleMenu();
    });
}

/**
 * Ouvre ou ferme un bloc repliable.
 *
 * @param toggle - Bouton de la ligne
 * @param panel - Bloc associé
 * @param open - true pour l'afficher
 */
function setOpen(toggle: HTMLButtonElement, panel: HTMLElement, open: boolean): void {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
}

/**
 * Échappe un texte avant de l'insérer dans le HTML.
 *
 * @param value - Texte brut
 * @returns Texte sans balises
 */
function escapeText(value: string): string {
    return value.replace(/[&<>"']/g, (char) => {
        const map: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" };
        return map[char] ?? char;
    });
}
