/**
 * Traduction de page par un service HTTP (LibreTranslate ou point d'accès maison).
 *
 * - Les textes et attributs utiles (alt, title, placeholder, aria-label) sont relevés.
 * - Ils partent par lots, trois requêtes au plus en parallèle.
 * - Chaque traduction est gardée en cache, en mémoire et pour la session.
 * - Le contenu ajouté ensuite (Angular, Turbo, Ajax) est traduit à son tour.
 * - L'original est conservé pour revenir en arrière sans recharger.
 */

import { config } from "@/core/config";
import { debounce, isWidgetNode, SKIP_TAGS } from "@/core/dom";
import { baseLanguage } from "./languages";

const ATTRIBUTES = ["alt", "title", "placeholder", "aria-label", "aria-description"];
const SKIP = "code,pre,kbd,samp,var,textarea,[contenteditable=''],[contenteditable=true],[translate=no],.notranslate";
const BATCH_TEXTS = 40;
const BATCH_CHARS = 3500;
const PARALLEL = 3;
const SESSION_KEY = "asw-translations";

interface TextJob {
    node: Text;
    source: string;
}

interface AttrJob {
    element: Element;
    name: string;
    source: string;
}

type Job = TextJob | AttrJob;

const textOriginals = new Map<Text, string>();
const attrOriginals = new Map<Element, Record<string, string>>();
const written = new WeakMap<Node, string>();
let target = "";
let source = "";
let observer: MutationObserver | null = null;
let pendingRoots = new Set<Node>();
let cache: Record<string, string> = loadCache();
let generation = 0;

export type Progress = (done: number, total: number) => void;

/**
 * Traduit toute la page puis suit ses changements.
 *
 * @param lang - Langue voulue
 * @param onProgress - Avancement, en nombre de textes
 */
export async function translatePage(lang: string, onProgress?: Progress): Promise<void> {
    await restorePage();
    source = baseLanguage(document.documentElement.getAttribute("lang")) || "auto";
    target = lang;
    const run = ++generation;
    const jobs = collect(document.body);
    await runJobs(jobs, run, onProgress);
    if (run !== generation) {
        return;
    }
    setDocumentLanguage(lang);
    watch();
}

/** Rend à la page son texte d'origine. */
export async function restorePage(): Promise<void> {
    generation++;
    observer?.disconnect();
    observer = null;
    pendingRoots.clear();
    textOriginals.forEach((value, node) => {
        node.data = value;
    });
    attrOriginals.forEach((values, element) => {
        Object.entries(values).forEach(([name, value]) => element.setAttribute(name, value));
    });
    textOriginals.clear();
    attrOriginals.clear();
    if (target) {
        restoreDocumentLanguage();
    }
    target = "";
}

/**
 * Relève les textes à traduire sous un nœud.
 *
 * @param root - Racine du relevé
 * @returns Travaux à faire
 */
function collect(root: Node): Job[] {
    const jobs: Job[] = [];
    const start = root instanceof Element ? root : root.parentElement;
    if (!start || isExcluded(start)) {
        return jobs;
    }
    if (root instanceof Text) {
        addText(root, jobs);
        return jobs;
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
            if (node instanceof Element) {
                if (SKIP_TAGS.has(node.tagName.toUpperCase()) || node.matches(SKIP) || isWidgetNode(node)) {
                    return NodeFilter.FILTER_REJECT;
                }
                return NodeFilter.FILTER_ACCEPT;
            }
            return NodeFilter.FILTER_ACCEPT;
        }
    });
    let node: Node | null = root;
    while (node) {
        if (node instanceof Text) {
            addText(node, jobs);
        } else if (node instanceof Element) {
            addAttributes(node, jobs);
        }
        node = walker.nextNode();
    }
    return jobs;
}

/**
 * Ajoute un nœud texte s'il contient des mots.
 *
 * @param node - Nœud texte
 * @param jobs - Liste à compléter
 */
function addText(node: Text, jobs: Job[]): void {
    const value = node.data;
    if (!hasWords(value) || written.get(node) === value) {
        return;
    }
    if (!textOriginals.has(node)) {
        textOriginals.set(node, value);
    }
    jobs.push({ node, source: textOriginals.get(node) as string });
}

/**
 * Ajoute les attributs lisibles d'un élément, et la valeur des boutons.
 *
 * @param element - Élément
 * @param jobs - Liste à compléter
 */
function addAttributes(element: Element, jobs: Job[]): void {
    const names = [...ATTRIBUTES];
    if (element instanceof HTMLInputElement && ["button", "submit", "reset"].includes(element.type)) {
        names.push("value");
    }
    for (const name of names) {
        const value = element.getAttribute(name);
        if (!value || !hasWords(value)) {
            continue;
        }
        const originals = attrOriginals.get(element) ?? {};
        if (originals[name] === undefined) {
            originals[name] = value;
            attrOriginals.set(element, originals);
        } else if (value !== originals[name]) {
            // La page a changé l'attribut depuis : la nouvelle valeur devient l'original.
            continue;
        }
        jobs.push({ element, name, source: originals[name] });
    }
}

/**
 * Traduit les travaux par lots, en écrivant d'abord ceux déjà en cache.
 *
 * @param jobs - Travaux
 * @param run - Numéro de passage, pour abandonner si la langue a changé
 * @param onProgress - Avancement
 */
async function runJobs(jobs: Job[], run: number, onProgress?: Progress): Promise<void> {
    const missing: string[] = [];
    const seen = new Set<string>();
    for (const job of jobs) {
        const key = cacheKey(job.source.trim());
        if (cache[key] === undefined && !seen.has(job.source.trim())) {
            seen.add(job.source.trim());
            missing.push(job.source.trim());
        }
    }
    apply(jobs);

    const batches = chunk(missing);
    let done = jobs.length - missing.length;
    let index = 0;
    const worker = async (): Promise<void> => {
        while (index < batches.length && run === generation) {
            const batch = batches[index++];
            const results = await request(batch);
            batch.forEach((text, i) => {
                cache[cacheKey(text)] = results[i] ?? text;
            });
            done += batch.length;
            if (run === generation) {
                apply(jobs);
                onProgress?.(Math.min(done, jobs.length), jobs.length);
            }
        }
    };
    await Promise.all(Array.from({ length: Math.min(PARALLEL, batches.length) }, worker));
    saveCache();
}

/**
 * Écrit les traductions disponibles, en gardant les espaces autour du texte.
 *
 * @param jobs - Travaux
 */
function apply(jobs: Job[]): void {
    for (const job of jobs) {
        const trimmed = job.source.trim();
        const translated = cache[cacheKey(trimmed)];
        if (translated === undefined) {
            continue;
        }
        const value = job.source.replace(trimmed, translated);
        if ("node" in job) {
            if (job.node.data !== value) {
                written.set(job.node, value);
                job.node.data = value;
            }
        } else if (job.element.getAttribute(job.name) !== value) {
            written.set(job.element, value);
            job.element.setAttribute(job.name, value);
        }
    }
}

/**
 * Envoie un lot au service. En cas d'erreur, le texte reste dans sa langue.
 *
 * @param texts - Textes à traduire
 * @returns Textes traduits, dans le même ordre
 */
async function request(texts: string[]): Promise<string[]> {
    const url = config.translateUrl.replace(/\/$/, "");
    if (!url) {
        throw new Error("translateUrl manquant");
    }
    const libre = config.translateProvider === "libretranslate";
    const body = libre
        ? { q: texts, source, target: libreCode(target), format: "text", api_key: config.translateKey || undefined }
        : { texts, source, target, key: config.translateKey || undefined };
    const response = await fetch(libre && !/\/translate$/.test(url) ? `${url}/translate` : url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    });
    if (!response.ok) {
        throw new Error(`Traduction refusée (${response.status})`);
    }
    const data = await response.json() as { translatedText?: string | string[]; translations?: string[] };
    const list = libre ? data.translatedText : data.translations;
    return Array.isArray(list) ? list : [String(list ?? "")];
}

/** Observe la page pour traduire le contenu qui arrive après coup. */
function watch(): void {
    if (observer) {
        return;
    }
    const flush = debounce(() => {
        const roots = Array.from(pendingRoots);
        pendingRoots = new Set();
        const jobs = roots.filter((node) => node.isConnected).flatMap(collect);
        if (jobs.length) {
            void runJobs(jobs, generation).catch(() => undefined);
        }
    }, 150);
    observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
            const node = mutation.target;
            if (mutation.type === "characterData") {
                if (written.get(node) !== (node as Text).data) {
                    textOriginals.delete(node as Text);
                    pendingRoots.add(node);
                }
            } else if (mutation.type === "attributes") {
                const element = node as Element;
                const value = element.getAttribute(mutation.attributeName ?? "");
                if (written.get(element) !== value) {
                    const originals = attrOriginals.get(element);
                    if (originals && mutation.attributeName) {
                        delete originals[mutation.attributeName];
                    }
                    pendingRoots.add(element);
                }
            } else {
                mutation.addedNodes.forEach((added) => pendingRoots.add(added));
            }
        }
        if (pendingRoots.size) {
            flush();
        }
    });
    observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ATTRIBUTES
    });
}

let originalLang: string | null = null;
let originalDir: string | null = null;

/**
 * Déclare la nouvelle langue sur la page (lecteurs d'écran, synthèse vocale).
 *
 * @param lang - Code de langue
 */
function setDocumentLanguage(lang: string): void {
    const html = document.documentElement;
    if (originalLang === null) {
        originalLang = html.getAttribute("lang") ?? "";
        originalDir = html.getAttribute("dir") ?? "";
    }
    html.setAttribute("lang", lang);
}

/** Rend à la page sa langue déclarée. */
function restoreDocumentLanguage(): void {
    const html = document.documentElement;
    if (originalLang !== null) {
        html.setAttribute("lang", originalLang);
        if (originalDir) {
            html.setAttribute("dir", originalDir);
        } else {
            html.removeAttribute("dir");
        }
    }
    originalLang = null;
    originalDir = null;
}

/**
 * Indique si un élément est exclu de la traduction, lui ou un de ses parents.
 *
 * @param element - Élément
 * @returns true s'il ne faut pas le traduire
 */
function isExcluded(element: Element): boolean {
    return isWidgetNode(element) || element.closest(SKIP) !== null || element.closest("script,style,noscript,svg") !== null;
}

/**
 * Indique si un texte contient au moins une lettre.
 *
 * @param value - Texte
 * @returns true s'il y a quelque chose à traduire
 */
function hasWords(value: string): boolean {
    return /\p{L}/u.test(value);
}

/**
 * Découpe les textes en lots raisonnables pour le service.
 *
 * @param texts - Textes uniques
 * @returns Lots
 */
function chunk(texts: string[]): string[][] {
    const batches: string[][] = [];
    let current: string[] = [];
    let size = 0;
    for (const text of texts) {
        if (current.length && (current.length >= BATCH_TEXTS || size + text.length > BATCH_CHARS)) {
            batches.push(current);
            current = [];
            size = 0;
        }
        current.push(text);
        size += text.length;
    }
    if (current.length) {
        batches.push(current);
    }
    return batches;
}

/**
 * LibreTranslate nomme le chinois "zh" et "zt".
 *
 * @param code - Code de la liste du widget
 * @returns Code attendu par LibreTranslate
 */
function libreCode(code: string): string {
    return code === "zh-TW" ? "zt" : code;
}

/**
 * Clé de cache d'un texte.
 *
 * @param text - Texte source
 * @returns Clé
 */
function cacheKey(text: string): string {
    return `${target}\u0001${text}`;
}

/** Relit le cache de la session. */
function loadCache(): Record<string, string> {
    try {
        return JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? "{}") as Record<string, string>;
    } catch {
        return {};
    }
}

/** Sauvegarde le cache pour la session, en le vidant s'il devient trop gros. */
function saveCache(): void {
    try {
        const raw = JSON.stringify(cache);
        if (raw.length > 2_000_000) {
            cache = {};
            sessionStorage.removeItem(SESSION_KEY);
            return;
        }
        sessionStorage.setItem(SESSION_KEY, raw);
    } catch {
        // Quota dépassé : on garde seulement le cache en mémoire.
    }
}
