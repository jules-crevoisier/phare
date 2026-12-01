/**
 * Bouton d'ouverture et panneau du widget.
 *
 * Le panneau est une fenêtre de dialogue modale (APG Dialog) :
 * le focus y entre à l'ouverture, Tab y reste enfermé, Échap le ferme,
 * et le focus revient sur le bouton qui l'a ouvert.
 */

import css from "./panel.css";
import { config } from "@/core/config";
import { fromWidget, h } from "@/core/dom";
import {
    getPrefs, getProfiles, getSettings, hasActiveSettings, resetSettings, setProfile,
    Settings, SettingKey, subscribe, update, updatePrefs
} from "@/core/state";
import { getDirection, getLanguage, MENU_LANGUAGES, setLanguage, t } from "@/i18n";
import { speechSupported } from "@/features/speech";
import { getHeadings, getLandmarks, getLinks, goTo, StructureItem } from "@/features/structure";
import {
    getTranslation, onTranslation, restore, translate, translationEnabled, translationLanguages
} from "@/translate";
import { radioGroup, row, section, Sync, switchRow, toggleTile } from "./controls";
import { icon, iconElement } from "./icons";
import { getRoot, mountHost } from "./host";

const PANEL_ID = "asw-panel";
const TITLE_ID = "asw-title";
const INERT_FLAG = "data-asw-inert";

let root: HTMLElement | null = null;
let launcher: HTMLButtonElement | null = null;
let panel: HTMLElement | null = null;
let live: HTMLElement | null = null;
let syncs: Sync[] = [];
let open = false;
let view: "main" | "structure" = "main";
let unsubscribe: (() => void) | null = null;
let unsubscribeTranslation: (() => void) | null = null;
let globalListeners = false;

/** Construit le widget complet dans son Shadow DOM. */
export function renderUI(): void {
    const shadow = mountHost();
    shadow.querySelector(".root")?.remove();
    if (!shadow.querySelector("style")) {
        shadow.append(h("style", { nonce: config.nonce || undefined }, css));
    }

    root = h("div", { class: "root", lang: getLanguage(), dir: getDirection() });
    root.style.setProperty("--c", config.color);
    root.style.setProperty("--c-ink", readableInk(config.color));
    live = h("div", { class: "sr-only", role: "status", "aria-live": "polite", "aria-atomic": "true" });
    launcher = buildLauncher();
    panel = h("div", {
        id: PANEL_ID, class: "panel", role: "dialog", "aria-modal": "true", "aria-labelledby": TITLE_ID, hidden: true
    });
    root.append(launcher, panel, live);
    shadow.prepend(root);

    buildPanel();
    placeWidget();
    if (open) {
        panel.hidden = false;
    }

    unsubscribe?.();
    unsubscribe = subscribe(syncAll);
    unsubscribeTranslation?.();
    unsubscribeTranslation = onTranslation(() => syncs.forEach((sync) => sync()));
    bindGlobalListeners();
    syncAll();
}

/** Ouvre le panneau et y place le focus. */
export function openPanel(): void {
    if (!panel || !launcher) {
        return;
    }
    if (getPrefs().hidden) {
        updatePrefs({ hidden: false });
        placeWidget();
    }
    open = true;
    panel.hidden = false;
    launcher.setAttribute("aria-expanded", "true");
    setPageInert(true);
    panel.querySelector<HTMLElement>(`#${TITLE_ID}`)?.focus();
}

/**
 * Ferme le panneau.
 *
 * @param returnFocus - Rendre le focus au bouton d'ouverture
 */
export function closePanel(returnFocus = true): void {
    if (!panel || !launcher || !open) {
        return;
    }
    open = false;
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    setPageInert(false);
    if (view !== "main") {
        view = "main";
        buildPanel();
        syncAll();
    }
    if (returnFocus && !launcher.hidden) {
        launcher.focus();
    }
}

/** Ouvre ou ferme le panneau. */
export function togglePanel(): void {
    if (open) {
        closePanel();
    } else {
        openPanel();
    }
}

/** Retire les écouteurs globaux et rend la page interactive. */
export function destroyUI(): void {
    setPageInert(false);
    unsubscribe?.();
    unsubscribeTranslation?.();
    document.removeEventListener("keydown", onDocumentKey, true);
    document.removeEventListener("pointerdown", onOutside, true);
    globalListeners = false;
    root = launcher = panel = live = null;
    open = false;
}

/**
 * Annonce un message aux lecteurs d'écran.
 *
 * @param message - Texte à annoncer
 */
export function announce(message: string): void {
    if (!live) {
        return;
    }
    live.textContent = "";
    window.setTimeout(() => {
        if (live) {
            live.textContent = message;
        }
    }, 60);
}

/* ------------------------------------------------------------------ */

/** Bouton rond qui ouvre le menu. */
function buildLauncher(): HTMLButtonElement {
    const shortcut = shortcutLabel();
    const button = h("button", {
        type: "button",
        class: "launcher",
        "aria-expanded": String(open),
        "aria-controls": PANEL_ID,
        "aria-haspopup": "dialog",
        "aria-keyshortcuts": config.shortcut ? config.shortcut.replace(/\s/g, "") : undefined,
        title: shortcut ? `${t("Accessibility menu")} (${shortcut})` : t("Accessibility menu")
    });
    button.innerHTML = icon("access");
    const badge = h("span", { class: "badge", hidden: true });
    badge.innerHTML = icon("check");
    button.append(badge, h("span", { class: "sr-only label" }));
    button.addEventListener("click", togglePanel);
    return button;
}

/** Remplit le panneau selon la vue courante. */
function buildPanel(): void {
    if (!panel) {
        return;
    }
    syncs = [];
    panel.replaceChildren(buildHeader(), view === "main" ? buildMain() : buildStructure(), buildFooter());
}

/** En-tête : titre, réinitialisation, fermeture. */
function buildHeader(): HTMLElement {
    const reset = h("button", { type: "button", class: "icon-btn" }, iconElement("reset"), t("Reset"));
    reset.addEventListener("click", () => {
        resetSettings();
        announce(t("All settings have been reset"));
    });
    const close = h("button", { type: "button", class: "icon-btn", "aria-label": t("Close") }, iconElement("close"));
    close.addEventListener("click", () => closePanel());
    const title = h("h2", { id: TITLE_ID, tabindex: -1 }, iconElement("access"), t("Accessibility"));
    return h("div", { class: "head" }, title, reset, close);
}

/** Pied du panneau : déclaration d'accessibilité et raccourci. */
function buildFooter(): HTMLElement {
    const items: HTMLElement[] = [];
    if (config.statementUrl) {
        const link = h("a", { href: config.statementUrl, target: "_blank", rel: "noopener" },
            t("Accessibility statement"),
            iconElement("external"),
            h("span", { class: "sr-only" }, `(${t("opens in a new tab")})`)
        );
        items.push(link);
    }
    const shortcut = shortcutLabel();
    if (shortcut) {
        const keys = h("span", {}, `${t("Shortcut")} : `);
        shortcut.split("+").forEach((key, index) => {
            if (index) {
                keys.append(" + ");
            }
            keys.append(h("kbd", {}, key));
        });
        items.push(keys);
    }
    return h("div", { class: "foot" }, ...items);
}

/** Vue principale : profils, texte, couleurs, lecture, structure, traduction, préférences. */
function buildMain(): HTMLElement {
    const body = h("div", { class: "body" });
    body.append(
        buildProfiles(),
        buildText(),
        buildColors(),
        buildReading(),
        buildNavigation()
    );
    if (translationEnabled()) {
        body.append(buildTranslation());
    }
    body.append(buildPreferences());
    return body;
}

/** Profils prêts à l'emploi. */
function buildProfiles(): HTMLElement {
    const profiles: [string, string, string, string][] = [
        ["vision", "Vision impaired", "Larger text, contrast and a bigger cursor", "eye"],
        ["blind", "Blind users", "Reads the text you click or focus", "ear"],
        ["dyslexia", "Dyslexia", "Readable font, spacing and a reading guide", "letters"],
        ["adhd", "ADHD", "Fewer distractions and a reading mask", "target"],
        ["epilepsy", "Seizure safe", "Stops motion and strong color", "zapOff"],
        ["cognitive", "Cognitive", "Highlights titles, links and descriptions", "bulb"],
        ["motor", "Motor", "Clear focus, bigger cursor and larger text", "hand"]
    ];
    const grid = h("div", { class: "grid profiles" });
    for (const [id, label, hint, iconName] of profiles) {
        if (id === "blind" && !speechSupported()) {
            continue;
        }
        const [tile, sync] = toggleTile(label, iconName, () => getProfiles().includes(id), () => {
            const active = !getProfiles().includes(id);
            setProfile(id, active);
            announce(`${t("Profile")} ${t(label)} : ${t(active ? "on" : "off")}`);
        }, hint);
        grid.append(tile);
        syncs.push(sync);
    }
    return section("Profiles", h("p", { class: "hint" }, t("Each profile combines several settings. You can fine-tune them below.")), grid);
}

/** Réglages du texte. */
function buildText(): HTMLElement {
    const card = h("div", { class: "card" });

    const output = h("output", { "aria-live": "off" }, "100 %");
    const minus = h("button", { type: "button", "aria-label": t("Decrease text size") });
    minus.innerHTML = icon("minus");
    const plus = h("button", { type: "button", "aria-label": t("Increase text size") });
    plus.innerHTML = icon("plus");
    const step = (delta: number): void => {
        const next = Math.round((getSettings().fontScale + delta) * 10) / 10;
        update({ fontScale: next });
        announce(`${t("Text size")} ${Math.round(getSettings().fontScale * 100)} %`);
    };
    minus.addEventListener("click", () => step(-0.1));
    plus.addEventListener("click", () => step(0.1));
    const stepper = h("div", { class: "stepper", role: "group", "aria-labelledby": "asw-text-size" }, minus, output, plus);
    card.append(row("Text size", "textSize", stepper, "asw-text-size"));
    syncs.push(() => {
        const scale = getSettings().fontScale;
        output.textContent = `${Math.round(scale * 100)} %`;
        minus.disabled = scale <= 0.8;
        plus.disabled = scale >= 2;
    });

    const [lineHeight, syncLine] = radioGroup("Line height", [
        { value: "0", label: "Normal" },
        { value: "1.5", label: "1.5" },
        { value: "1.75", label: "1.75" },
        { value: "2", label: "2" }
    ], () => String(getSettings().lineHeight), (value) => setAndAnnounce("lineHeight", Number(value), "Line height"));
    card.append(row("Line height", "lineHeight", lineHeight));
    syncs.push(syncLine);

    const [font, syncFont] = radioGroup("Font", [
        { value: "", label: "Default" },
        { value: "readable", label: "Readable" },
        { value: "dyslexic", label: "Dyslexia" }
    ], () => getSettings().font, (value) => setAndAnnounce("font", value, "Font"));
    card.append(row("Font", "font", font));
    syncs.push(syncFont);

    const [align, syncAlign] = radioGroup("Text alignment", [
        { value: "", label: "Default" },
        { value: "left", label: "Left", icon: "alignLeft" },
        { value: "center", label: "Center", icon: "alignCenter" },
        { value: "right", label: "Right", icon: "alignRight" }
    ], () => getSettings().align, (value) => setAndAnnounce("align", value, "Text alignment"));
    card.append(row("Text alignment", "alignLeft", align));
    syncs.push(syncAlign);

    const grid = h("div", { class: "grid" });
    grid.style.marginTop = "8px";
    addToggle(grid, "textSpacing", "Text spacing", "spacing", "Letters, words and paragraphs");
    addToggle(grid, "bold", "Bold text", "bold");
    return section("Text", card, grid);
}

/** Modes de couleur, exclusifs entre eux. */
function buildColors(): HTMLElement {
    const [grid, sync] = radioGroup("Colors and contrast", [
        { value: "", label: "Default", icon: "ban" },
        { value: "dark", label: "Dark contrast", icon: "moon" },
        { value: "light", label: "Light contrast", icon: "sun" },
        { value: "high", label: "High contrast", icon: "contrast" },
        { value: "invert", label: "Invert colors", icon: "invert" },
        { value: "mono", label: "Monochrome", icon: "dropHalf" },
        { value: "low-sat", label: "Low saturation", icon: "drop" },
        { value: "high-sat", label: "High saturation", icon: "dropFull" }
    ], () => getSettings().color, (value) => {
        update({ color: value as Settings["color"] });
        const labels: Record<string, string> = {
            "": "Default", dark: "Dark contrast", light: "Light contrast", high: "High contrast",
            invert: "Invert colors", mono: "Monochrome", "low-sat": "Low saturation", "high-sat": "High saturation"
        };
        announce(`${t("Colors")} : ${t(labels[value])}`);
    }, "grid");
    grid.classList.add("grid");
    syncs.push(sync);
    return section("Colors and contrast", grid);
}

/** Aides à la lecture et à la navigation. */
function buildReading(): HTMLElement {
    const grid = h("div", { class: "grid" });
    if (speechSupported()) {
        addToggle(grid, "speech", "Read aloud", "speaker", "Click or tab to a text");
    }
    addToggle(grid, "guide", "Reading guide", "ruler");
    addToggle(grid, "mask", "Reading mask", "mask");
    addToggle(grid, "tooltips", "Tooltips", "tooltip", "Shows descriptions");
    addToggle(grid, "links", "Highlight links", "link");
    addToggle(grid, "headings", "Highlight titles", "heading");
    addToggle(grid, "focus", "Highlight focus", "focus");
    addToggle(grid, "cursor", "Big cursor", "cursor");
    addToggle(grid, "stopAnimations", "Stop animations", "pause");
    addToggle(grid, "hideImages", "Hide images", "imageOff");
    return section("Reading and navigation", grid);
}

/** Accès à la vue « structure de la page ». */
function buildNavigation(): HTMLElement {
    const button = h("button", { type: "button", class: "nav-btn" },
        iconElement("structure"),
        h("span", {}, t("Page structure"), h("br"), h("small", {}, t("Headings, regions and links"))),
        iconElement("chevron")
    );
    button.addEventListener("click", () => {
        view = "structure";
        buildPanel();
        panel?.querySelector<HTMLElement>(".back")?.focus();
    });
    return section("Navigation", button);
}

/** Traduction de la page. */
function buildTranslation(): HTMLElement {
    const card = h("div", { class: "card" });
    const selectId = "asw-translate-select";
    const select = h("select", { id: selectId, class: "select" });
    select.append(h("option", { value: "" }, t("Choose a language")));
    for (const [code, name] of translationLanguages()) {
        select.append(h("option", { value: code, lang: code }, name));
    }
    const go = h("button", { type: "button", class: "btn" }, iconElement("globe"), t("Translate"));
    const original = h("button", { type: "button", class: "btn ghost", hidden: true }, t("Show original"));
    const status = h("p", { class: "status" });
    const bar = h("span");
    const progress = h("div", { class: "progress", hidden: true, "aria-hidden": "true" }, bar);

    go.addEventListener("click", () => {
        if (!select.value) {
            select.focus();
            announce(t("Choose a language"));
            return;
        }
        announce(t("Translating…"));
        void translate(select.value);
    });
    original.addEventListener("click", () => {
        void restore().then(() => announce(t("Original text restored")));
    });

    card.append(
        h("div", { class: "row" },
            h("label", { class: "row-label", for: selectId }, iconElement("globe"), t("Translate this page into")),
            select
        ),
        h("div", { class: "row" }, go, original, progress, status)
    );

    let lastStatus = "";
    syncs.push(() => {
        const state = getTranslation();
        if (state.lang && select.value !== state.lang && state.status !== "idle") {
            select.value = state.lang;
        }
        go.disabled = state.status === "working";
        original.hidden = !(state.status === "done" || (state.status === "error" && state.done > 0));
        progress.hidden = !(state.status === "working" && state.total > 0);
        bar.style.width = state.total ? `${Math.round((state.done / state.total) * 100)}%` : "0";
        status.className = `status${state.status === "done" ? " ok" : state.status === "error" ? " err" : ""}`;
        const messages: Record<string, string> = {
            idle: config.translateProvider === "google" ? t("Automatic translation by Google Translate.") : "",
            working: t("Translating…"),
            done: t("Page translated."),
            error: `${t("Translation failed.")} ${state.error}`
        };
        status.textContent = messages[state.status];
        if (state.status !== lastStatus && (state.status === "done" || state.status === "error")) {
            announce(messages[state.status]);
        }
        lastStatus = state.status;
    });
    return section("Translation", card);
}

/** Préférences du widget lui-même. */
function buildPreferences(): HTMLElement {
    const card = h("div", { class: "card" });

    const selectId = "asw-menu-lang";
    const select = h("select", { id: selectId, class: "select" });
    for (const [code, name] of Object.entries(MENU_LANGUAGES).sort((a, b) => a[1].localeCompare(b[1]))) {
        select.append(h("option", { value: code, lang: code, selected: code === getLanguage() }, name));
    }
    select.addEventListener("change", () => {
        void setLanguage(select.value).then((code) => {
            updatePrefs({ lang: code });
            renderUI();
            getRoot()?.getElementById(selectId)?.focus();
            announce(t("Menu language changed"));
        });
    });
    card.append(h("div", { class: "row" },
        h("label", { class: "row-label", for: selectId }, iconElement("settings"), t("Menu language")),
        select
    ));

    const [side, syncSide] = radioGroup("Button position", [
        { value: "left", label: "Left" },
        { value: "right", label: "Right" }
    ], () => getPrefs().position ?? config.position, (value) => {
        updatePrefs({ position: value as "left" | "right" });
        placeWidget();
        syncAll();
    });
    card.append(row("Button position", "cursor", side));
    syncs.push(syncSide);

    const [large, syncLarge] = switchRow("Larger menu", "textSize", () => Boolean(getPrefs().large), () => {
        updatePrefs({ large: !getPrefs().large });
        placeWidget();
        syncAll();
    });
    card.append(large);
    syncs.push(syncLarge);

    if (config.shortcut) {
        const hide = h("button", { type: "button", class: "btn ghost" }, iconElement("eyeOff"), t("Hide the button"));
        hide.addEventListener("click", () => {
            updatePrefs({ hidden: true });
            closePanel(false);
            placeWidget();
            announce(`${t("Button hidden. Press")} ${shortcutLabel()} ${t("to show it again.")}`);
        });
        card.append(h("div", { class: "row" },
            h("span", { class: "row-label" }, h("small", {}, `${t("It comes back when the page reloads, or with")} ${shortcutLabel()}`)),
            hide
        ));
    }
    return section("Menu settings", card);
}

/** Vue « structure de la page » : titres, régions, liens. */
function buildStructure(): HTMLElement {
    const body = h("div", { class: "body" });
    const back = h("button", { type: "button", class: "btn ghost back" }, iconElement("back"), t("Back"));
    back.style.marginTop = "16px";
    back.addEventListener("click", () => {
        view = "main";
        buildPanel();
        syncAll();
        panel?.querySelector<HTMLElement>(".nav-btn")?.focus();
    });

    const tabs: [string, string, () => StructureItem[]][] = [
        ["headings", "Headings", getHeadings],
        ["landmarks", "Regions", getLandmarks],
        ["links", "Links", getLinks]
    ];
    const tablist = h("div", { class: "tabs", role: "tablist", "aria-label": t("Page structure") });
    const panelEl = h("div", { role: "tabpanel", id: "asw-structure-panel", tabindex: 0 });
    const buttons = tabs.map(([id, label, read], index) => {
        const tab = h("button", {
            type: "button", role: "tab", id: `asw-tab-${id}`, "aria-controls": "asw-structure-panel",
            "aria-selected": String(index === 0), tabindex: index === 0 ? 0 : -1
        }, t(label));
        tab.addEventListener("click", () => select(index, read));
        return tab;
    });

    /**
     * Affiche un onglet.
     *
     * @param index - Onglet choisi
     * @param read - Lit les éléments de la page
     */
    function select(index: number, read: () => StructureItem[]): void {
        buttons.forEach((button, i) => {
            button.setAttribute("aria-selected", String(i === index));
            button.tabIndex = i === index ? 0 : -1;
        });
        panelEl.setAttribute("aria-labelledby", buttons[index].id);
        const items = read();
        if (!items.length) {
            panelEl.replaceChildren(h("p", { class: "empty" }, t("Nothing found on this page.")));
            return;
        }
        const list = h("ul", { class: "list" });
        for (const item of items) {
            const button = h("button", { type: "button" },
                h("span", { class: "tag" }, translatedDetail(item.detail)),
                h("span", { class: "label" }, item.label || t("(no name)"))
            );
            if (item.level > 1) {
                button.style.marginInlineStart = `${(item.level - 1) * 12}px`;
            }
            button.addEventListener("click", () => {
                closePanel(false);
                goTo(item.element);
            });
            list.append(h("li", {}, button));
        }
        panelEl.replaceChildren(h("p", { class: "hint" }, `${items.length} ${t("items")}`), list);
    }

    tablist.addEventListener("keydown", (event) => {
        const index = buttons.indexOf(event.target as HTMLButtonElement);
        const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, Home: -index, End: buttons.length - 1 - index };
        if (index < 0 || moves[event.key] === undefined) {
            return;
        }
        event.preventDefault();
        const next = (index + moves[event.key] + buttons.length) % buttons.length;
        buttons[next].focus();
        select(next, tabs[next][2]);
    });

    tablist.append(...buttons);
    select(0, tabs[0][2]);
    body.append(back, h("h3", { class: "sr-only" }, t("Page structure")), tablist, panelEl);
    return body;
}

/* ------------------------------------------------------------------ */

/**
 * Ajoute une tuile à bascule liée à un réglage booléen.
 *
 * @param grid - Grille de destination
 * @param key - Réglage
 * @param label - Libellé anglais
 * @param iconName - Pictogramme
 * @param hint - Précision
 */
function addToggle(grid: HTMLElement, key: SettingKey, label: string, iconName: string, hint?: string): void {
    const [tile, sync] = toggleTile(label, iconName, () => Boolean(getSettings()[key]), () => {
        const next = !getSettings()[key];
        update({ [key]: next });
        announce(`${t(label)} : ${t(next ? "on" : "off")}`);
    }, hint);
    grid.append(tile);
    syncs.push(sync);
}

/**
 * Écrit un réglage et annonce le nouvel état.
 *
 * @param key - Réglage
 * @param value - Valeur
 * @param label - Libellé anglais du réglage
 */
function setAndAnnounce(key: SettingKey, value: string | number, label: string): void {
    update({ [key]: value } as Partial<Settings>);
    announce(`${t(label)} : ${value || t("Default")}`);
}

/** Met à jour tout l'affichage selon l'état courant. */
function syncAll(): void {
    syncs.forEach((sync) => sync());
    if (launcher) {
        const active = hasActiveSettings();
        const badge = launcher.querySelector<HTMLElement>(".badge");
        if (badge) {
            badge.hidden = !active;
        }
        const label = launcher.querySelector(".label");
        if (label) {
            label.textContent = active ? `${t("Accessibility menu")}, ${t("settings active")}` : t("Accessibility menu");
        }
    }
}

/** Place le bouton et le panneau selon les préférences. */
function placeWidget(): void {
    if (!root || !launcher || !panel) {
        return;
    }
    const prefs = getPrefs();
    const side = prefs.position ?? config.position;
    root.classList.toggle("large", Boolean(prefs.large));
    const size = Math.round(config.size * (prefs.large ? 1.25 : 1));
    launcher.style.setProperty("--size", `${size}px`);
    launcher.style.setProperty("--x", `${config.offset[0]}px`);
    launcher.style.setProperty("--y", `${config.offset[1]}px`);
    launcher.className = `launcher ${side}`;
    launcher.hidden = Boolean(prefs.hidden);
    panel.className = `panel ${side}`;
}

/** Rend le reste de la page inerte pendant que le dialogue est ouvert. */
function setPageInert(active: boolean): void {
    document.querySelectorAll<HTMLElement>("body > *").forEach((node) => {
        if (node === getRoot()?.host) {
            return;
        }
        if (active && !node.hasAttribute("inert")) {
            node.setAttribute("inert", "");
            node.setAttribute(INERT_FLAG, "");
        } else if (!active && node.hasAttribute(INERT_FLAG)) {
            node.removeAttribute("inert");
            node.removeAttribute(INERT_FLAG);
        }
    });
}

/** Écoute le clavier (raccourci, Échap, Tab) et les clics hors du panneau. */
function bindGlobalListeners(): void {
    if (globalListeners) {
        return;
    }
    globalListeners = true;
    document.addEventListener("keydown", onDocumentKey, true);
    document.addEventListener("pointerdown", onOutside, true);
}

/**
 * Raccourci d'ouverture, Échap pour fermer, et Tab enfermé dans le dialogue.
 *
 * @param event - Touche pressée
 */
function onDocumentKey(event: KeyboardEvent): void {
    if (matchesShortcut(event)) {
        event.preventDefault();
        togglePanel();
        return;
    }
    if (!open || !panel) {
        return;
    }
    if (event.key === "Escape") {
        event.preventDefault();
        if (view === "structure") {
            panel.querySelector<HTMLElement>(".back")?.click();
            return;
        }
        closePanel();
        return;
    }
    if (event.key === "Tab") {
        trapFocus(event);
    }
}

/**
 * Garde le focus dans le panneau.
 *
 * @param event - Touche Tab
 */
function trapFocus(event: KeyboardEvent): void {
    if (!panel) {
        return;
    }
    const focusables = Array.from(panel.querySelectorAll<HTMLElement>(
        "button:not([disabled]):not([tabindex='-1']),select,a[href],[tabindex='0']"
    )).filter((element) => element.getClientRects().length > 0);
    if (!focusables.length) {
        return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = getRoot()?.activeElement;
    const inside = active instanceof HTMLElement && panel.contains(active);
    if (event.shiftKey && (active === first || !inside || active?.id === TITLE_ID)) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && (active === last || !inside)) {
        event.preventDefault();
        first.focus();
    }
}

/**
 * Ferme le panneau sur un clic en dehors.
 *
 * @param event - Clic
 */
function onOutside(event: PointerEvent): void {
    if (open && !fromWidget(event)) {
        closePanel(false);
    }
}

/**
 * Compare une touche au raccourci configuré (indépendant de la disposition du clavier).
 *
 * @param event - Touche pressée
 * @returns true si c'est le raccourci
 */
function matchesShortcut(event: KeyboardEvent): boolean {
    if (!config.shortcut || isEditable(event.target)) {
        return false;
    }
    const parts = config.shortcut.toLowerCase().split("+").map((part) => part.trim());
    const key = parts[parts.length - 1];
    const code = /^[a-z]$/.test(key) ? `key${key}` : /^\d$/.test(key) ? `digit${key}` : key;
    return event.code.toLowerCase() === code
        && event.altKey === parts.includes("alt")
        && event.shiftKey === parts.includes("shift")
        && event.ctrlKey === parts.includes("ctrl")
        && event.metaKey === parts.includes("meta");
}

/**
 * Indique si la touche part d'un champ de saisie : on n'y intercepte rien,
 * car Ctrl+Alt correspond à AltGr sous Windows (ą en polonais, par exemple).
 *
 * @param target - Cible de l'événement
 * @returns true pour un champ de saisie
 */
function isEditable(target: EventTarget | null): boolean {
    return target instanceof HTMLElement
        && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
}

/** Raccourci affiché, dans les mots de la langue du menu. */
function shortcutLabel(): string {
    if (!config.shortcut) {
        return "";
    }
    const names: Record<string, string> = { alt: "Alt", shift: t("Shift"), ctrl: "Ctrl", meta: "⌘" };
    return config.shortcut.split("+").map((part) => names[part.trim().toLowerCase()] ?? part.trim().toUpperCase()).join("+");
}

/**
 * Traduit le rôle d'une région, ou garde le détail tel quel (H2, chemin d'un lien).
 *
 * @param detail - Rôle ou détail
 * @returns Texte affiché
 */
function translatedDetail(detail: string): string {
    const roles: Record<string, string> = {
        banner: "Header", navigation: "Navigation", main: "Main content", complementary: "Complementary",
        contentinfo: "Footer", form: "Form", search: "Search", region: "Region"
    };
    return roles[detail] ? t(roles[detail]) : detail;
}

/**
 * Choisit du blanc ou du noir pour le texte posé sur la couleur principale,
 * selon le contraste le plus fort (WCAG 1.4.3).
 *
 * @param color - Couleur hexadécimale
 * @returns "#fff" ou "#000"
 */
function readableInk(color: string): string {
    const match = /^#?([\da-f]{3}|[\da-f]{6})$/i.exec(color.trim());
    if (!match) {
        return "#fff";
    }
    const hex = match[1].length === 3 ? match[1].replace(/./g, "$&$&") : match[1];
    const [r, g, b] = [0, 2, 4].map((i) => {
        const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
        return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return (1.05) / (luminance + 0.05) >= (luminance + 0.05) / 0.05 ? "#fff" : "#000";
}
