import { pluginConfig } from "@/globals/pluginConfig";

export interface IAddStylesheetArgs {
    id: string;
    css: string;
}

/**
 * Injecte ou retire une feuille dans le document.
 * Le nonce, s'il est connu, autorise la feuille sous une CSP Symfony.
 *
 * @param args - Identifiant et CSS
 */
export default function addStylesheet({ id, css }: IAddStylesheetArgs): void {
    const existing = document.getElementById(id);
    if (!css) {
        existing?.remove();
        return;
    }

    const style = existing instanceof HTMLStyleElement ? existing : document.createElement("style");
    style.id = id;
    style.textContent = css;
    if (pluginConfig.cspNonce) {
        style.setAttribute("nonce", pluginConfig.cspNonce);
    }
    if (!style.isConnected) {
        document.head.appendChild(style);
    }
}
