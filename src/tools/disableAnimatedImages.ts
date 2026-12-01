/**
 * Fige les GIF sur leur image courante.
 * Un canvas est utilisé quand l'image est lisible ; sinon le GIF reste en place.
 */

const FROZEN_SRC = "aswOrgSrc";

/**
 * Fige ou relance les GIF de la page.
 *
 * @param enable - true pour remplacer chaque GIF par une image fixe
 */
export default function disableAnimatedImages(enable = false): void {
    document.querySelectorAll("img").forEach((node) => {
        if (node instanceof HTMLImageElement) {
            enable ? freezeWhenReady(node) : restore(node);
        }
    });
}

/**
 * Attend que l'image soit décodée avant de la figer.
 *
 * @param img - Image éventuellement animée
 */
function freezeWhenReady(img: HTMLImageElement): void {
    if (img.dataset.aswFrozen === "1") {
        return;
    }
    if (img.complete) {
        freezeImage(img);
        return;
    }
    img.addEventListener("load", () => freezeImage(img), { once: true });
}

/**
 * Remplace un GIF par une capture de sa frame courante.
 *
 * @param img - Image à figer
 */
function freezeImage(img: HTMLImageElement): void {
    const src = img.currentSrc || img.src;
    if (!src.toLowerCase().includes(".gif") || img.dataset.aswFrozen === "1") {
        return;
    }
    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    const context = document.createElement("canvas").getContext("2d");
    if (!context || !width || !height) {
        return;
    }
    context.canvas.width = width;
    context.canvas.height = height;
    try {
        context.drawImage(img, 0, 0, width, height);
        img.dataset[FROZEN_SRC] = src;
        img.dataset.aswFrozen = "1";
        img.src = context.canvas.toDataURL("image/png");
    } catch {
        img.dataset.aswFrozen = "skip";
    }
}

/**
 * Rend au GIF son adresse d'origine.
 *
 * @param img - Image éventuellement figée
 */
function restore(img: HTMLImageElement): void {
    const original = img.dataset[FROZEN_SRC];
    if (!original) {
        return;
    }
    img.src = original;
    delete img.dataset[FROZEN_SRC];
    delete img.dataset.aswFrozen;
}
