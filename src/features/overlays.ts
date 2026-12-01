/**
 * Aides visuelles qui suivent la souris ou le focus :
 * guide de lecture, masque de lecture et infobulles.
 * Elles vivent dans le Shadow DOM du widget et ne captent aucun clic.
 */

import { fromWidget, h, isWidgetNode } from "@/core/dom";
import { getRoot } from "@/ui/host";

interface OverlayState {
    guide: boolean;
    mask: boolean;
    tooltips: boolean;
}

const state: OverlayState = { guide: false, mask: false, tooltips: false };
const BAND = 64;

let layer: HTMLElement | null = null;
let guide: HTMLElement | null = null;
let maskTop: HTMLElement | null = null;
let maskBottom: HTMLElement | null = null;
let tip: HTMLElement | null = null;
let listening = false;
let frame = 0;
let lastY = window.innerHeight / 3;
let tipTarget: Element | null = null;

/**
 * Met à jour les aides actives.
 *
 * @param next - Aides voulues
 */
export function setOverlays(next: OverlayState): void {
    Object.assign(state, next);
    const any = state.guide || state.mask || state.tooltips;
    ensureLayer();
    if (guide) {
        guide.hidden = !state.guide;
    }
    if (maskTop && maskBottom) {
        maskTop.hidden = !state.mask;
        maskBottom.hidden = !state.mask;
    }
    if (!state.tooltips) {
        hideTip();
    }
    if (any && !listening) {
        document.addEventListener("pointermove", onMove, { passive: true });
        document.addEventListener("focusin", onFocus, true);
        document.addEventListener("mouseover", onOver, { passive: true });
        document.addEventListener("focusout", hideTip, true);
        document.addEventListener("keydown", onKey, true);
        window.addEventListener("scroll", hideTip, { passive: true });
        listening = true;
    }
    if (!any && listening) {
        document.removeEventListener("pointermove", onMove);
        document.removeEventListener("focusin", onFocus, true);
        document.removeEventListener("mouseover", onOver);
        document.removeEventListener("focusout", hideTip, true);
        document.removeEventListener("keydown", onKey, true);
        window.removeEventListener("scroll", hideTip);
        listening = false;
    }
    place(lastY);
}

/** Recrée la couche si le widget a été remonté. */
function ensureLayer(): void {
    const root = getRoot();
    if (!root || (layer && layer.isConnected)) {
        return;
    }
    guide = h("div", { class: "guide", hidden: true });
    maskTop = h("div", { class: "mask mask-top", hidden: true });
    maskBottom = h("div", { class: "mask mask-bottom", hidden: true });
    tip = h("div", { class: "tip", role: "tooltip", hidden: true });
    layer = h("div", { class: "overlays", "aria-hidden": "true" }, guide, maskTop, maskBottom, tip);
    root.appendChild(layer);
}

/**
 * Suit la souris, un seul calcul par image affichée.
 *
 * @param event - Déplacement du pointeur
 */
function onMove(event: PointerEvent): void {
    lastY = event.clientY;
    if (!frame) {
        frame = requestAnimationFrame(() => {
            frame = 0;
            place(lastY);
        });
    }
}

/**
 * Place guide et masque à une hauteur donnée.
 *
 * @param y - Position verticale dans la fenêtre
 */
function place(y: number): void {
    if (guide && state.guide) {
        guide.style.transform = `translateY(${Math.round(y)}px)`;
    }
    if (maskTop && maskBottom && state.mask) {
        maskTop.style.height = `${Math.max(0, y - BAND / 2)}px`;
        maskBottom.style.top = `${y + BAND / 2}px`;
    }
}

/**
 * Au clavier, guide et masque suivent l'élément qui a le focus.
 *
 * @param event - Focus déplacé
 */
function onFocus(event: FocusEvent): void {
    const target = event.target;
    if (!(target instanceof Element) || isWidgetNode(target)) {
        return;
    }
    const rect = target.getBoundingClientRect();
    lastY = rect.top + rect.height / 2;
    place(lastY);
    if (state.tooltips) {
        showTip(target);
    }
}

/**
 * Affiche l'infobulle de l'élément survolé.
 *
 * @param event - Survol
 */
function onOver(event: MouseEvent): void {
    if (!state.tooltips || fromWidget(event) || !(event.target instanceof Element)) {
        return;
    }
    const target = event.target.closest("[title],[alt],[aria-label],[aria-description],abbr");
    if (target === tipTarget) {
        return;
    }
    if (target) {
        showTip(target);
    } else {
        hideTip();
    }
}

/**
 * Montre une infobulle avec la description de l'élément, si elle apporte
 * quelque chose par rapport au texte visible.
 *
 * @param target - Élément décrit
 */
function showTip(target: Element): void {
    const text = (target.getAttribute("aria-label")
        ?? target.getAttribute("title")
        ?? target.getAttribute("aria-description")
        ?? target.getAttribute("alt")
        ?? "").trim();
    const visible = (target.textContent ?? "").trim();
    if (!tip || !text || text === visible) {
        hideTip();
        return;
    }
    tipTarget = target;
    tip.textContent = text;
    tip.hidden = false;
    const rect = target.getBoundingClientRect();
    const width = tip.offsetWidth;
    const height = tip.offsetHeight;
    const left = Math.min(window.innerWidth - width - 8, Math.max(8, rect.left + rect.width / 2 - width / 2));
    const below = rect.bottom + 8 + height < window.innerHeight;
    tip.style.left = `${left}px`;
    tip.style.top = `${below ? rect.bottom + 8 : Math.max(8, rect.top - height - 8)}px`;
}

/**
 * Échap ferme l'infobulle (WCAG 1.4.13, contenu au survol).
 *
 * @param event - Touche pressée
 */
function onKey(event: KeyboardEvent): void {
    if (event.key === "Escape" && tipTarget) {
        hideTip();
    }
}

/** Cache l'infobulle. */
function hideTip(): void {
    tipTarget = null;
    if (tip) {
        tip.hidden = true;
    }
}
