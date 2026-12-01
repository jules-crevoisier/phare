/**
 * Bouton flottant. Le menu vit dans le même shadow root, isolé du site.
 */

import template from "./widget.html";
import css from "./widget.css";
import menuCss from "../menu/menu.css";
import { openMenu } from "../menu/menu";
import translateWidget from "../menu/translateWidget";
import { pluginConfig } from "@/globals/pluginConfig";
import { ensureWidgetHost, getWidgetHost, queryWidget, stampNonce } from "@/runtime/widgetHost";

export let $widget: ParentNode;

/** Monte le bouton s'il n'est pas déjà là. */
export function renderWidget(): HTMLElement {
    const root = ensureWidgetHost();
    $widget = root;

    if (!root.querySelector(".asw-menu-btn")) {
        mountButton(root);
    }

    return getWidgetHost() ?? document.body;
}

/**
 * Déplace le bouton.
 *
 * @param newPosition - Nouvelle position, si elle change
 */
export function updateWidgetPosition(newPosition?: string): void {
    if (newPosition) {
        pluginConfig.position = newPosition;
    }
    const button = queryWidget<HTMLElement>(".asw-menu-btn");
    if (button) {
        Object.assign(button.style, getButtonStyle());
    }
}

/**
 * Calcule les décalages du bouton selon la position choisie.
 *
 * @returns Styles inline du bouton
 */
export function getButtonStyle(): Record<string, string> {
    const { position = "bottom-left", offset = [20, 20] } = pluginConfig;
    const [offsetX = 20, offsetY = 20] = offset;
    const centerY = `calc(50% - 27.5px - ${offsetY}px)`;

    const placed: Record<string, Record<string, string>> = {
        "bottom-right": { bottom: `${offsetY}px`, right: `${offsetX}px`, left: "auto", top: "auto" },
        "top-left": { top: `${offsetY}px`, left: `${offsetX}px`, right: "auto", bottom: "auto" },
        "top-right": { top: `${offsetY}px`, right: `${offsetX}px`, left: "auto", bottom: "auto" },
        "center-left": { left: `${offsetX}px`, top: centerY, right: "auto", bottom: "auto" },
        "center-right": { right: `${offsetX}px`, left: "auto", top: centerY, bottom: "auto" }
    };

    return placed[position] ?? {
        bottom: `${offsetY}px`,
        left: `${offsetX}px`,
        right: "auto",
        top: "auto"
    };
}

/**
 * Insère le CSS isolé et le bouton.
 *
 * @param root - Racine shadow
 */
function mountButton(root: ShadowRoot): void {
    const style = document.createElement("style");
    style.textContent = `${css}\n${menuCss}`;
    stampNonce(style);

    const wrap = document.createElement("div");
    wrap.innerHTML = template;
    const button = wrap.querySelector(".asw-menu-btn");
    if (button instanceof HTMLElement) {
        Object.assign(button.style, getButtonStyle());
        if (pluginConfig.size) {
            button.style.width = `${pluginConfig.size}px`;
            button.style.height = `${pluginConfig.size}px`;
        }
        button.addEventListener("click", (event: MouseEvent) => {
            event.preventDefault();
            event.stopPropagation();
            openMenu();
        });
    }

    root.append(style, ...Array.from(wrap.childNodes));
    translateWidget();
}
