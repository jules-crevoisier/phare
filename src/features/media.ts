/**
 * Arrêt des animations qui ne passent pas par le CSS :
 * vidéos en lecture automatique, GIF, animations SVG et balises marquee.
 */

import { isWidgetNode } from "@/core/dom";

const frozen = new Map<HTMLImageElement, HTMLCanvasElement>();
const paused = new Set<HTMLMediaElement>();
let active = false;

/**
 * Fige ou relance les médias animés de la page.
 *
 * @param enable - true pour tout arrêter
 */
export function setMediaStopped(enable: boolean): void {
    active = enable;
    if (enable) {
        scanMedia();
        return;
    }
    frozen.forEach((canvas, img) => {
        canvas.remove();
        img.style.removeProperty("display");
    });
    frozen.clear();
    paused.forEach((media) => void media.play().catch(() => undefined));
    paused.clear();
    document.querySelectorAll("svg").forEach((svg) => svg.unpauseAnimations?.());
    document.querySelectorAll("marquee").forEach((marquee) => (marquee as HTMLElement & { start(): void }).start?.());
}

/** Fige aussi les médias ajoutés depuis le dernier passage. */
export function scanMedia(): void {
    if (!active) {
        return;
    }
    document.querySelectorAll<HTMLMediaElement>("video,audio").forEach((media) => {
        if (!media.paused && !isWidgetNode(media) && (media.autoplay || media.loop || media.muted)) {
            media.pause();
            paused.add(media);
        }
    });
    document.querySelectorAll<HTMLImageElement>("img").forEach((img) => {
        if (!frozen.has(img) && isAnimated(img)) {
            if (img.complete) {
                freeze(img);
            } else {
                img.addEventListener("load", () => active && freeze(img), { once: true });
            }
        }
    });
    document.querySelectorAll("svg").forEach((svg) => svg.pauseAnimations?.());
    document.querySelectorAll("marquee").forEach((marquee) => (marquee as HTMLElement & { stop(): void }).stop?.());
}

/**
 * Repère une image probablement animée d'après son adresse.
 *
 * @param img - Image de la page
 * @returns true pour un GIF ou un WebP/APNG déclaré animé
 */
function isAnimated(img: HTMLImageElement): boolean {
    const src = (img.currentSrc || img.src).toLowerCase();
    return /\.gif(\?|#|$)|^data:image\/gif/.test(src) || img.hasAttribute("data-animated");
}

/**
 * Remplace l'image par un canvas qui montre sa première frame.
 * Dessiner une image d'un autre domaine est permis ; seule la relecture
 * des pixels ne l'est pas, et on n'en a pas besoin.
 *
 * @param img - Image à figer
 */
function freeze(img: HTMLImageElement): void {
    if (frozen.has(img) || !img.naturalWidth || !img.isConnected) {
        return;
    }
    const canvas = document.createElement("canvas");
    const rect = img.getBoundingClientRect();
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    canvas.className = img.className;
    if (img.alt) {
        canvas.setAttribute("role", "img");
        canvas.setAttribute("aria-label", img.alt);
    } else {
        canvas.setAttribute("aria-hidden", "true");
    }
    canvas.style.cssText = img.style.cssText;
    canvas.style.width = `${rect.width || img.width}px`;
    canvas.style.height = `${rect.height || img.height}px`;
    canvas.getContext("2d")?.drawImage(img, 0, 0);
    img.before(canvas);
    img.style.setProperty("display", "none", "important");
    frozen.set(img, canvas);
}
