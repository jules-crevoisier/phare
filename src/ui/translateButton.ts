/**
 * Bouton « langue » séparé du menu d'accessibilité, comme sur lacity.gov :
 * un bouton globe à côté du bouton principal, qui ouvre une liste de langues
 * (APG Disclosure : non modal, Échap et clic extérieur le ferment).
 */

import { config } from "@/core/config";
import { fromWidget, h } from "@/core/dom";
import { t } from "@/i18n";
import { getTranslation, onTranslation, restore, translate, translationLanguages } from "@/translate";
import { baseLanguage, PAGE_LANGUAGES } from "@/translate/languages";
import { iconElement } from "./icons";

const POPUP_ID = "asw-translate-popup";

let button: HTMLButtonElement | null = null;
let popup: HTMLElement | null = null;
let open = false;
let unsubscribe: (() => void) | null = null;
let say: (message: string) => void = () => undefined;
let beforeOpen: () => void = () => undefined;

/**
 * Crée le bouton et sa liste de langues.
 *
 * @param announce - Annonce un message aux lecteurs d'écran
 * @param onOpen - Appelé avant l'ouverture (pour fermer le menu d'accessibilité)
 * @returns Éléments à insérer dans le Shadow DOM
 */
export function buildTranslateButton(announce: (message: string) => void, onOpen: () => void): HTMLElement[] {
    say = announce;
    beforeOpen = onOpen;
    const pageName = PAGE_LANGUAGES[baseLanguage(document.documentElement.getAttribute("lang"))] ?? "";

    button = h("button", {
        type: "button",
        class: "lang-btn",
        "aria-expanded": "false",
        "aria-controls": POPUP_ID
    }, iconElement("globe"), h("span", { class: "lang-code", "aria-hidden": "true" }), h("span", { class: "sr-only lang-label" }));
    button.addEventListener("click", () => (open ? close(true) : show()));

    const filterId = "asw-lang-filter";
    const filter = h("input", {
        id: filterId, class: "select", type: "search", autocomplete: "off", spellcheck: "false",
        placeholder: t("Search a language")
    });
    const list = h("ul", { class: "lang-list", role: "list" });
    const original = h("button", { type: "button", class: "lang-item original" },
        h("span", { class: "lang-name" }, `${t("Original")}${pageName ? ` (${pageName})` : ""}`));
    original.addEventListener("click", () => {
        close(true);
        void restore().then(() => say(t("Original text restored")));
    });
    list.append(h("li", {}, original));
    for (const [code, name] of translationLanguages()) {
        const item = h("button", { type: "button", class: "lang-item", lang: code, "data-code": code, "aria-pressed": "false" },
            h("span", { class: "lang-name" }, name),
            h("span", { class: "lang-tag", "aria-hidden": "true" }, code.toUpperCase()));
        item.addEventListener("click", () => {
            close(true);
            say(t("Translating…"));
            void translate(code);
        });
        list.append(h("li", { "data-search": `${name} ${code}`.toLowerCase() }, item));
    }
    filter.addEventListener("input", () => {
        const query = filter.value.trim().toLowerCase();
        list.querySelectorAll<HTMLElement>("li[data-search]").forEach((item) => {
            item.hidden = Boolean(query) && !item.dataset.search?.includes(query);
        });
    });

    const status = h("p", { class: "status" });
    const note = config.translateProvider === "google"
        ? h("p", { class: "note" }, t("Automatic translation by Google Translate."))
        : null;

    popup = h("div", { id: POPUP_ID, class: "lang-popup", role: "dialog", "aria-labelledby": "asw-lang-title", hidden: true },
        h("h2", { id: "asw-lang-title" }, iconElement("globe"), t("Translate this page")),
        h("label", { class: "sr-only", for: filterId }, t("Search a language")),
        filter,
        status,
        list,
        note
    );
    popup.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            close(true);
        }
    });

    unsubscribe?.();
    unsubscribe = onTranslation(sync);
    document.removeEventListener("pointerdown", onOutside, true);
    document.addEventListener("pointerdown", onOutside, true);
    sync();
    return [button, popup];
}

/**
 * Place le bouton du bon côté, au-dessus du bouton d'accessibilité.
 *
 * @param side - Côté de l'écran
 * @param hidden - Bouton masqué par le visiteur
 * @param scale - Facteur de taille du widget
 */
export function placeTranslateButton(side: string, hidden: boolean, scale: number): void {
    if (!button || !popup) {
        return;
    }
    const size = Math.round(config.size * scale);
    button.className = `lang-btn ${side}`;
    button.style.setProperty("--x", `${config.offset[0]}px`);
    button.style.setProperty("--y", `${config.offset[1] + size + 12}px`);
    popup.className = `lang-popup ${side}`;
    popup.style.setProperty("--x", `${config.offset[0]}px`);
    popup.style.setProperty("--y", `${config.offset[1] + size + 68}px`);
    button.hidden = hidden;
}

/** Ferme la liste sans rendre le focus (pour le menu d'accessibilité). */
export function closeTranslatePopup(): void {
    close(false);
}

/** Ouvre la liste et place le focus dans la recherche. */
function show(): void {
    if (!popup || !button) {
        return;
    }
    beforeOpen();
    open = true;
    popup.hidden = false;
    button.setAttribute("aria-expanded", "true");
    const input = popup.querySelector<HTMLInputElement>("input");
    if (input) {
        input.value = "";
        input.dispatchEvent(new Event("input"));
        input.focus();
    }
}

/**
 * Ferme la liste.
 *
 * @param returnFocus - Rendre le focus au bouton
 */
function close(returnFocus: boolean): void {
    if (!popup || !button || !open) {
        return;
    }
    open = false;
    popup.hidden = true;
    button.setAttribute("aria-expanded", "false");
    if (returnFocus) {
        button.focus();
    }
}

/**
 * Ferme la liste sur un clic en dehors du widget.
 *
 * @param event - Clic
 */
function onOutside(event: PointerEvent): void {
    if (open && !fromWidget(event)) {
        close(false);
    }
}

let lastStatus = "";

/** Met à jour le libellé du bouton, la langue cochée et l'état de la traduction. */
function sync(): void {
    if (!button || !popup) {
        return;
    }
    const state = getTranslation();
    const active = state.status === "done" || state.status === "working" ? state.lang : "";
    const code = button.querySelector(".lang-code");
    if (code) {
        code.textContent = (active || baseLanguage(document.documentElement.getAttribute("lang")) || "").toUpperCase().slice(0, 5);
    }
    const label = button.querySelector(".lang-label");
    if (label) {
        label.textContent = active
            ? `${t("Translate this page")} (${PAGE_LANGUAGES[active] ?? active})`
            : t("Translate this page");
    }
    popup.querySelectorAll<HTMLElement>(".lang-item[data-code]").forEach((item) => {
        item.setAttribute("aria-pressed", String(item.dataset.code === active));
    });
    const status = popup.querySelector(".status");
    const messages: Record<string, string> = {
        idle: "",
        working: state.total ? `${t("Translating…")} ${Math.round((state.done / state.total) * 100)} %` : t("Translating…"),
        done: t("Page translated."),
        error: `${t("Translation failed.")} ${state.error}`
    };
    if (status) {
        status.textContent = messages[state.status];
        status.className = `status${state.status === "error" ? " err" : ""}`;
    }
    if (state.status !== lastStatus && (state.status === "done" || state.status === "error")) {
        say(messages[state.status]);
    }
    lastStatus = state.status;
}
