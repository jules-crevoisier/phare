import { t } from "../../i18n/translate";
import { $widget } from "@/views/widget/widget";

export function getTranslatedLabel(el: Element, defaultValue: string): string {
    const key = el.getAttribute("data-translate") || defaultValue;

    if (!el.hasAttribute("data-translate") && defaultValue) {
        el.setAttribute("data-translate", key);
    }

    return t(key);
}

export default function translateWidget(): void {
    // Traduire tous les éléments avec la classe asw-translate
    $widget.querySelectorAll(".asw-translate").forEach((el) => {
        const text = el.textContent?.trim() || "";
        if (text) {
            el.textContent = getTranslatedLabel(el, text);
        }
    });

    // Traduire les titres des cartes
    $widget.querySelectorAll(".asw-card-title").forEach((el) => {
        const text = el.textContent?.trim() || "";
        if (text) {
            el.textContent = getTranslatedLabel(el, text);
        }
    });

    // Traduire les attributs title
    $widget.querySelectorAll<HTMLElement>("[title]").forEach((el) => {
        const title = el.getAttribute("data-translate-title") || el.getAttribute("title") || "";
        if (title && !el.hasAttribute("data-translate-title")) {
            el.setAttribute("data-translate-title", title);
        }
        if (title) {
            el.setAttribute("title", t(title));
        }
    });

    $widget.querySelectorAll<HTMLElement>("[aria-label]").forEach((el) => {
        const label = el.getAttribute("data-translate-aria") || el.getAttribute("aria-label") || "";
        if (label && !el.hasAttribute("data-translate-aria")) {
            el.setAttribute("data-translate-aria", label);
        }
        if (label) {
            el.setAttribute("aria-label", t(label));
        }
    });

    // Traduire les options des selects
    $widget.querySelectorAll("select option.asw-translate").forEach((el) => {
        const text = el.textContent?.trim() || "";
        if (text) {
            el.textContent = getTranslatedLabel(el, text);
        }
    });

    // Traduire les labels des selects
    $widget.querySelectorAll("select").forEach((select) => {
        const title = select.getAttribute("title") || "";
        if (title) {
            select.setAttribute("title", getTranslatedLabel(select, title));
        }
    });
}