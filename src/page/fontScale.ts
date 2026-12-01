/**
 * Agrandit le texte de la page sans zoomer la mise en page (WCAG 1.4.4).
 *
 * Chaque élément qui porte du texte reçoit une taille en pixels égale à
 * sa taille d'origine multipliée par le facteur. Les tailles d'origine sont
 * toutes lues avant d'en écrire une seule : une lecture, une écriture,
 * pas de mise en page recalculée à chaque élément.
 */

import { isWidgetNode, SKIP_TAGS } from "@/core/dom";

interface Original {
    value: string;
    priority: string;
}

const originals = new Map<HTMLElement, Original>();
let scale = 1;

/**
 * Applique un facteur d'agrandissement à toute la page.
 *
 * @param next - Facteur, 1 pour la taille d'origine
 */
export function applyFontScale(next: number): void {
    scale = next;
    restoreAll();
    if (scale === 1) {
        return;
    }
    const targets = collect();
    const sizes = targets.map((element) => parseFloat(getComputedStyle(element).fontSize));
    targets.forEach((element, index) => {
        if (sizes[index] > 0) {
            write(element, sizes[index] * scale);
        }
    });
}

/** Réapplique le facteur, après que la page a ajouté du contenu. */
export function refreshFontScale(): void {
    if (scale !== 1) {
        applyFontScale(scale);
    }
}

/** Facteur en cours. */
export function getFontScale(): number {
    return scale;
}

/**
 * Liste les éléments de la page qui contiennent directement du texte,
 * ainsi que les champs de formulaire.
 *
 * @returns Éléments à agrandir
 */
function collect(): HTMLElement[] {
    const found = new Set<HTMLElement>();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
        acceptNode(node) {
            if (node instanceof Element) {
                if (SKIP_TAGS.has(node.tagName.toUpperCase()) || isWidgetNode(node)) {
                    return NodeFilter.FILTER_REJECT;
                }
                return NodeFilter.FILTER_SKIP;
            }
            return node.nodeValue && node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
        }
    });
    while (walker.nextNode()) {
        const parent = walker.currentNode.parentElement;
        if (parent) {
            found.add(parent);
        }
    }
    document.body.querySelectorAll<HTMLElement>("input,select,textarea,button").forEach((field) => {
        if (!isWidgetNode(field)) {
            found.add(field);
        }
    });
    return Array.from(found);
}

/**
 * Pose la nouvelle taille en gardant la valeur d'origine pour pouvoir la rendre.
 *
 * @param element - Élément à agrandir
 * @param px - Taille finale en pixels
 */
function write(element: HTMLElement, px: number): void {
    if (!originals.has(element)) {
        originals.set(element, {
            value: element.style.getPropertyValue("font-size"),
            priority: element.style.getPropertyPriority("font-size")
        });
    }
    element.style.setProperty("font-size", `${Math.round(px * 10) / 10}px`, "important");
}

/** Rend à chaque élément sa taille d'origine. */
function restoreAll(): void {
    originals.forEach((original, element) => {
        if (original.value) {
            element.style.setProperty("font-size", original.value, original.priority);
        } else {
            element.style.removeProperty("font-size");
        }
    });
    originals.clear();
}
