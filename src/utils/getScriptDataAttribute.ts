/**
 * Lit un attribut du script courant, puis un attribut équivalent déjà dans la page.
 * Accepte data-asw-position et l'ancien data-position.
 *
 * @param attr - Nom sans préfixe, par exemple "position"
 * @returns Valeur, ou null
 */
export function getScriptDataAttribute(attr: string): string | null {
    const keys = [`data-asw-${attr}`, `data-${attr}`];
    const script = document.currentScript;

    for (const key of keys) {
        const own = script?.getAttribute(key);
        if (own) {
            return own;
        }
    }

    for (const key of keys) {
        const found = document.querySelector(`[${key}]`)?.getAttribute(key);
        if (found) {
            return found;
        }
    }

    return null;
}
