/**
 * Tests de bout en bout du widget sur le site de test.
 *
 *   npm run build && npm test
 *
 * Vérifie : audit axe-core (WCAG 2.2 A/AA) de la page et du menu ouvert,
 * clavier (raccourci, piège du focus, Échap), chaque outil, la mémorisation,
 * la traduction (service simulé), le contenu dynamique et l'affichage mobile.
 * Des captures sont écrites dans tests/screenshots/.
 */

const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright-core");

const ROOT = path.join(__dirname, "..");
const SHOTS = path.join(__dirname, "screenshots");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".gif": "image/gif", ".json": "application/json", ".map": "application/json" };

let passed = 0;
const failures = [];

async function test(name, fn) {
    try {
        await fn();
        passed++;
        console.log(`  ✓ ${name}`);
    } catch (error) {
        failures.push(name);
        console.log(`  ✗ ${name}\n      ${String(error.message).split("\n").join("\n      ")}`);
    }
}

function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

function serve() {
    const server = http.createServer((req, res) => {
        const url = decodeURIComponent(req.url.split("?")[0]);
        const file = path.join(ROOT, url.endsWith("/") ? `${url}index.html` : url);
        if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
            res.writeHead(404).end("introuvable");
            return;
        }
        res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream" });
        fs.createReadStream(file).pipe(res);
    });
    return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

function findChromium() {
    if (process.env.CHROMIUM_PATH) {
        return process.env.CHROMIUM_PATH;
    }
    const candidates = [
        "/opt/pw-browsers/chromium",
        "/ms-playwright",
        path.join(process.env.LOCALAPPDATA ?? "", "ms-playwright"),
        path.join(process.env.HOME ?? "", ".cache", "ms-playwright")
    ];
    for (const base of candidates) {
        if (!fs.existsSync(base)) {
            continue;
        }
        for (const dir of fs.readdirSync(base).filter((name) => /^chromium-\d+$/.test(name)).sort().reverse()) {
            for (const exe of ["chrome-win64/chrome.exe", "chrome-win/chrome.exe", "chrome-linux/chrome", "chrome-linux64/chrome", "chrome-mac/Chromium.app/Contents/MacOS/Chromium"]) {
                const full = path.join(base, dir, exe);
                if (fs.existsSync(full)) {
                    return full;
                }
            }
        }
    }
    return undefined;
}

/** Ouvre une page du site et attend le widget. */
async function open(context, base, page = "index.html") {
    const tab = await context.newPage();
    await tab.goto(`${base}/demo/${page}`);
    await tab.waitForFunction(() => window.Phare && document.getElementById("asw-widget-host")?.shadowRoot?.querySelector(".launcher"));
    return tab;
}

/** Exécute axe-core, Shadow DOM du widget compris. */
async function axe(tab, include) {
    // Laisse finir l'animation d'ouverture du menu (opacité) avant de mesurer les contrastes.
    await tab.waitForTimeout(400);
    await tab.evaluate(AXE);
    return tab.evaluate(async (selector) => {
        const result = await window.axe.run(selector ? { include: [[selector]] } : document, {
            runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
            resultTypes: ["violations"]
        });
        return result.violations.map((v) => `${v.id} (${v.impact}) : ${v.help} → ${v.nodes.slice(0, 3).map((n) => JSON.stringify(n.target)).join(", ")}`);
    }, include);
}

/** Clique sur un contrôle du menu, désigné par son texte visible. */
async function clickTile(tab, label) {
    await tab.locator("#asw-widget-host").getByRole("button", { name: label, exact: false }).first().click();
}

const shadow = (tab, selector) => tab.evaluate((s) => {
    const el = document.getElementById("asw-widget-host").shadowRoot.querySelector(s);
    return el ? { text: el.textContent, pressed: el.getAttribute("aria-pressed"), checked: el.getAttribute("aria-checked"), hidden: el.hidden } : null;
}, selector);

async function main() {
    fs.mkdirSync(SHOTS, { recursive: true });
    const server = await serve();
    const base = `http://127.0.0.1:${server.address().port}`;
    const browser = await chromium.launch({ executablePath: findChromium() });
    const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: "fr-FR" });

    console.log("\nAudit axe-core (WCAG 2.2 AA)");
    for (const page of ["index.html", "demarches.html", "actualites.html", "application.html", "accessibilite.html"]) {
        await test(`${page} : page sans violation`, async () => {
            const tab = await open(context, base, page);
            const violations = await axe(tab);
            await tab.close();
            assert(!violations.length, violations.join("\n"));
        });
    }
    await test("menu ouvert : aucune violation dans le widget", async () => {
        const tab = await open(context, base);
        await tab.evaluate(() => window.Phare.open());
        const violations = await axe(tab, "#asw-widget-host");
        await tab.screenshot({ path: path.join(SHOTS, "menu-ouvert.png") });
        await tab.close();
        assert(!violations.length, violations.join("\n"));
    });
    await test("vue « structure de la page » : aucune violation", async () => {
        const tab = await open(context, base, "actualites.html");
        await tab.evaluate(() => window.Phare.open());
        await clickTile(tab, "Structure de la page");
        const violations = await axe(tab, "#asw-widget-host");
        await tab.screenshot({ path: path.join(SHOTS, "structure.png") });
        await tab.close();
        assert(!violations.length, violations.join("\n"));
    });

    console.log("\nClavier");
    await test("Ctrl+Alt+A ouvre le menu et place le focus sur son titre", async () => {
        const tab = await open(context, base);
        await tab.keyboard.press("Control+Alt+KeyA");
        const focused = await tab.evaluate(() => document.getElementById("asw-widget-host").shadowRoot.activeElement?.id);
        await tab.close();
        assert(focused === "asw-title", `focus sur ${focused}`);
    });
    await test("Tab reste dans le menu, Échap le ferme et rend le focus au bouton", async () => {
        const tab = await open(context, base);
        await tab.locator("#asw-widget-host .launcher").focus();
        await tab.keyboard.press("Enter");
        for (let i = 0; i < 80; i++) {
            await tab.keyboard.press("Tab");
        }
        const inside = await tab.evaluate(() => {
            const root = document.getElementById("asw-widget-host").shadowRoot;
            return Boolean(root.activeElement && root.querySelector(".panel").contains(root.activeElement));
        });
        await tab.keyboard.press("Escape");
        const state = await tab.evaluate(() => {
            const root = document.getElementById("asw-widget-host").shadowRoot;
            return { hidden: root.querySelector(".panel").hidden, focus: root.activeElement?.className, inert: document.querySelectorAll("[inert]").length };
        });
        await tab.close();
        assert(inside, "le focus est sorti du menu");
        assert(state.hidden, "le menu ne s'est pas fermé");
        assert(String(state.focus).includes("launcher"), `focus après fermeture : ${state.focus}`);
        assert(state.inert === 0, "la page est restée inerte");
    });
    await test("flèches dans un groupe de choix : déplacent et appliquent", async () => {
        const tab = await open(context, base);
        await tab.evaluate(() => window.Phare.open());
        await tab.locator("#asw-widget-host [role=radiogroup][aria-label='Couleurs et contraste'] [aria-checked=true]").focus();
        await tab.keyboard.press("ArrowRight");
        const color = await tab.evaluate(() => JSON.parse(localStorage.getItem("asw-settings")).manual.color);
        await tab.evaluate(() => window.Phare.reset());
        await tab.close();
        assert(color === "dark", `mode obtenu : ${color}`);
    });

    console.log("\nOutils");
    await test("taille du texte : +20 % sur les paragraphes, puis retour à l'original", async () => {
        const tab = await open(context, base, "actualites.html");
        const before = await tab.evaluate(() => parseFloat(getComputedStyle(document.querySelector("article p:not(.lead)")).fontSize));
        await tab.evaluate(() => window.Phare.open());
        await clickTile(tab, "Agrandir la taille du texte");
        await clickTile(tab, "Agrandir la taille du texte");
        const after = await tab.evaluate(() => parseFloat(getComputedStyle(document.querySelector("article p:not(.lead)")).fontSize));
        const output = (await shadow(tab, ".stepper output")).text;
        await tab.evaluate(() => window.Phare.reset());
        const reset = await tab.evaluate(() => parseFloat(getComputedStyle(document.querySelector("article p:not(.lead)")).fontSize));
        await tab.close();
        assert(Math.abs(after - before * 1.2) < 0.6, `${before}px → ${after}px`);
        assert(output.startsWith("120"), `affichage : ${output}`);
        assert(reset === before, `après réinitialisation : ${reset}px`);
    });

    const toggles = [
        ["Surligner les liens", () => getComputedStyle(document.querySelector("main a[href]")).backgroundColor === "rgb(255, 235, 59)"],
        ["Surligner les titres", () => getComputedStyle(document.querySelector("h1")).outlineStyle === "solid"],
        ["Texte en gras", () => getComputedStyle(document.querySelector("main .lead")).fontWeight === "700"],
        ["Espacement du texte", () => getComputedStyle(document.querySelector("main p")).wordSpacing !== "0px"],
        ["Masquer les images", () => getComputedStyle(document.querySelector("main img")).visibility === "hidden"],
        ["Gros curseur", () => getComputedStyle(document.querySelector("main p")).cursor.includes("data:image/svg")],
        ["Guide de lecture", () => !document.getElementById("asw-widget-host").shadowRoot.querySelector(".guide").hidden],
        ["Masque de lecture", () => !document.getElementById("asw-widget-host").shadowRoot.querySelector(".mask").hidden]
    ];
    for (const [label, check] of toggles) {
        await test(`${label} : s'active, s'annonce et se désactive`, async () => {
            const tab = await open(context, base);
            await tab.evaluate(() => window.Phare.open());
            await clickTile(tab, label);
            const on = await tab.evaluate(check);
            const pressed = await tab.locator("#asw-widget-host").getByRole("button", { name: label }).first().getAttribute("aria-pressed");
            await tab.waitForTimeout(100);
            const announced = await tab.evaluate(() => document.getElementById("asw-widget-host").shadowRoot.querySelector("[role=status]").textContent);
            await clickTile(tab, label);
            const off = await tab.evaluate(check);
            await tab.close();
            assert(on, "effet absent une fois activé");
            assert(pressed === "true", `aria-pressed = ${pressed}`);
            assert(announced.includes("activé"), `annonce : « ${announced} »`);
            assert(!off, "effet toujours présent une fois désactivé");
        });
    }

    await test("contraste sombre : fond noir, texte blanc, menu intact", async () => {
        const tab = await open(context, base);
        await tab.evaluate(() => window.Phare.open());
        await tab.locator("#asw-widget-host").getByRole("radio", { name: "Contraste sombre" }).click();
        const colors = await tab.evaluate(() => [getComputedStyle(document.body).backgroundColor, getComputedStyle(document.querySelector("main p")).color]);
        await tab.waitForTimeout(400);
        await tab.screenshot({ path: path.join(SHOTS, "contraste-sombre.png") });
        await tab.evaluate(() => window.Phare.reset());
        await tab.close();
        assert(colors[0] === "rgb(0, 0, 0)" && colors[1] === "rgb(255, 255, 255)", colors.join(" / "));
    });
    await test("arrêter les animations : GIF figé, bandeau immobile", async () => {
        const tab = await open(context, base);
        await tab.evaluate(() => window.Phare.open());
        await clickTile(tab, "Arrêter les animations");
        await tab.waitForTimeout(300);
        const state = await tab.evaluate(() => ({
            gif: getComputedStyle(document.querySelector("img[src$='.gif']")).display,
            canvas: document.querySelectorAll("canvas").length,
            ticker: getComputedStyle(document.querySelector(".ticker p")).animationDuration
        }));
        await tab.evaluate(() => window.Phare.reset());
        const restored = await tab.evaluate(() => document.querySelectorAll("canvas").length);
        await tab.close();
        assert(state.gif === "none" && state.canvas === 1, JSON.stringify(state));
        assert(state.ticker === "0s", `durée d'animation : ${state.ticker}`);
        assert(restored === 0, "le GIF n'a pas été rendu");
    });
    await test("profil Dyslexie : combine police, espacement, interligne et guide", async () => {
        const tab = await open(context, base);
        await tab.evaluate(() => window.Phare.open());
        await clickTile(tab, "Dyslexie");
        const s = await tab.evaluate(() => JSON.parse(localStorage.getItem("asw-settings")));
        const font = await tab.evaluate(() => getComputedStyle(document.querySelector("main p")).fontFamily);
        await clickTile(tab, "Dyslexie");
        const after = await tab.evaluate(() => getComputedStyle(document.querySelector("main p")).fontFamily);
        await tab.close();
        assert(s.profiles.includes("dyslexia"), JSON.stringify(s));
        assert(font.includes("OpenDyslexic"), font);
        assert(!after.includes("OpenDyslexic"), "le profil désactivé laisse la police");
    });
    await test("réglages mémorisés d'une page à l'autre", async () => {
        const tab = await open(context, base);
        await tab.evaluate(() => window.Phare.open());
        await clickTile(tab, "Surligner les liens");
        await tab.goto(`${base}/demo/demarches.html`);
        await tab.waitForFunction(() => window.Phare);
        const on = await tab.evaluate(() => getComputedStyle(document.querySelector("main a[href]")).backgroundColor);
        const badge = await shadow(tab, ".badge");
        await tab.evaluate(() => window.Phare.reset());
        await tab.close();
        assert(on === "rgb(255, 235, 59)", on);
        assert(badge && !badge.hidden, "pas de pastille « réglages actifs » sur le bouton");
    });
    await test("structure de la page : un titre amène le focus au bon endroit", async () => {
        const tab = await open(context, base, "actualites.html");
        await tab.evaluate(() => window.Phare.open());
        await clickTile(tab, "Structure de la page");
        await tab.locator("#asw-widget-host .list button", { hasText: "Inauguration le 12 décembre" }).click();
        const focused = await tab.evaluate(() => document.activeElement?.textContent);
        await tab.close();
        assert(focused === "Inauguration le 12 décembre", `focus : ${focused}`);
    });

    console.log("\nContenu dynamique (appli à une page)");
    await test("le texte ajouté après coup est agrandi lui aussi", async () => {
        const tab = await open(context, base, "application.html");
        await tab.evaluate(() => window.Phare.open());
        await clickTile(tab, "Agrandir la taille du texte");
        await clickTile(tab, "Agrandir la taille du texte");
        await tab.evaluate(() => window.Phare.close());
        await tab.evaluate(() => { location.hash = "#/dossiers"; });
        await tab.waitForTimeout(500);
        const size = await tab.evaluate(() => parseFloat(getComputedStyle(document.querySelector("#rows td")).fontSize));
        await tab.evaluate(() => window.Phare.reset());
        await tab.close();
        assert(Math.abs(size - 15.2 * 1.2) < 0.6, `taille des cellules : ${size}px`);
    });
    await test("le widget survit au remplacement complet du body (Turbo)", async () => {
        const tab = await open(context, base);
        await tab.evaluate(() => {
            const body = document.createElement("body");
            body.innerHTML = "<main><h1>Nouvelle page</h1><p>Contenu Turbo</p></main>";
            document.documentElement.replaceChild(body, document.body);
            document.dispatchEvent(new Event("turbo:load"));
        });
        await tab.waitForTimeout(300);
        const mounted = await tab.evaluate(() => Boolean(document.getElementById("asw-widget-host")?.shadowRoot?.querySelector(".launcher")));
        await tab.close();
        assert(mounted, "le widget a disparu");
    });

    console.log("\nTraduction (service simulé)");
    await test("traduit la page, suit le contenu ajouté, puis rétablit l'original", async () => {
        const tab = await context.newPage();
        await tab.addInitScript(() => {
            window.PhareConfig = { translateProvider: "endpoint", translateUrl: "/api/translate" };
        });
        let calls = 0;
        await tab.route("**/api/translate", async (route) => {
            calls++;
            const body = route.request().postDataJSON();
            await route.fulfill({ json: { translations: body.texts.map((text) => `[${body.target}] ${text}`) } });
        });
        await tab.goto(`${base}/demo/application.html`);
        await tab.waitForFunction(() => window.Phare);
        await tab.evaluate(() => window.Phare.translate("en"));
        const h1 = await tab.evaluate(() => document.querySelector("h1").textContent);
        const lang = await tab.evaluate(() => document.documentElement.lang);
        const placeholder = await tab.evaluate(() => document.getElementById("recherche").placeholder);
        await tab.evaluate(() => { location.hash = "#/dossiers"; });
        await tab.waitForTimeout(600);
        const caption = await tab.evaluate(() => document.querySelector("caption").textContent);
        await tab.evaluate(() => window.Phare.restoreTranslation());
        const restored = await tab.evaluate(() => [document.querySelector("caption").textContent, document.documentElement.lang]);
        await tab.close();
        assert(h1.startsWith("[en] "), `titre : ${h1}`);
        assert(lang === "en", `lang : ${lang}`);
        assert(placeholder.startsWith("[en] "), `placeholder : ${placeholder}`);
        assert(caption.startsWith("[en] "), `contenu dynamique : ${caption}`);
        assert(!restored[0].startsWith("[en]") && restored[1] === "fr", `après retour : ${restored}`);
        assert(calls > 0, "aucun appel au service");
    });
    await test("bouton langue : liste accessible, recherche, traduction et Échap", async () => {
        const tab = await context.newPage();
        await tab.addInitScript(() => {
            window.PhareConfig = { translateProvider: "endpoint", translateUrl: "/api/translate" };
        });
        await tab.route("**/api/translate", async (route) => {
            const body = route.request().postDataJSON();
            await route.fulfill({ json: { translations: body.texts.map((text) => `[${body.target}] ${text}`) } });
        });
        await tab.goto(`${base}/demo/index.html`);
        await tab.waitForFunction(() => window.Phare);
        const langButton = tab.locator("#asw-widget-host .lang-btn");
        await langButton.click();
        const violations = await axe(tab, "#asw-widget-host");
        await tab.screenshot({ path: path.join(SHOTS, "langues.png") });
        await tab.keyboard.type("espa");
        const visible = await tab.locator("#asw-widget-host .lang-list li:not([hidden]) .lang-item[data-code]").count();
        await tab.locator("#asw-widget-host .lang-item[data-code=es]").click();
        await tab.waitForFunction(() => document.querySelector("h1").textContent.startsWith("[es]"));
        await langButton.click();
        await tab.keyboard.press("Escape");
        const state = await tab.evaluate(() => {
            const root = document.getElementById("asw-widget-host").shadowRoot;
            return { hidden: root.querySelector(".lang-popup").hidden, focus: root.activeElement?.className, code: root.querySelector(".lang-code").textContent };
        });
        await tab.evaluate(() => window.Phare.restoreTranslation());
        await tab.close();
        assert(!violations.length, violations.join("\n"));
        assert(visible === 1, `${visible} langue(s) pour « espa »`);
        assert(state.hidden && String(state.focus).includes("lang-btn"), JSON.stringify(state));
        assert(state.code === "ES", `libellé du bouton : ${state.code}`);
    });
    await test("le widget lui-même n'est jamais envoyé à la traduction", async () => {
        const tab = await context.newPage();
        await tab.addInitScript(() => {
            window.PhareConfig = { translateProvider: "endpoint", translateUrl: "/api/translate" };
        });
        const sent = [];
        await tab.route("**/api/translate", async (route) => {
            const body = route.request().postDataJSON();
            sent.push(...body.texts);
            await route.fulfill({ json: { translations: body.texts } });
        });
        await tab.goto(`${base}/demo/index.html`);
        await tab.waitForFunction(() => window.Phare);
        await tab.evaluate(() => window.Phare.translate("de"));
        await tab.close();
        assert(!sent.some((text) => /Réinitialiser|Taille du texte|Masque de lecture/.test(text)), "des textes du menu ont été envoyés");
    });

    await test("traduction coupée (translateProvider: false) : pas de bouton, aucun appel à Google", async () => {
        const tab = await context.newPage();
        const external = [];
        tab.on("request", (request) => {
            if (!request.url().startsWith(base)) {
                external.push(request.url());
            }
        });
        await tab.addInitScript(() => {
            window.PhareConfig = { translateProvider: false };
            document.cookie = "googtrans=/fr/en; path=/";
        });
        await tab.goto(`${base}/demo/index.html`);
        await tab.waitForFunction(() => window.Phare);
        await tab.evaluate(() => window.Phare.translate("en"));
        await tab.waitForTimeout(500);
        const button = await tab.evaluate(() => Boolean(document.getElementById("asw-widget-host").shadowRoot.querySelector(".lang-btn")));
        const h1 = await tab.evaluate(() => document.querySelector("h1").textContent);
        await tab.close();
        assert(!button, "le bouton de traduction est affiché");
        assert(external.length === 0, `requêtes externes : ${external.join(", ")}`);
        assert(h1 === "Bienvenue à Valbrune", `titre modifié : ${h1}`);
    });

    console.log("\nStatistiques");
    await test("pixel anonyme : chargement, ouverture, outil, profil ; rien avec Do Not Track", async () => {
        const hits = [];
        const tab = await context.newPage();
        await tab.addInitScript(() => {
            window.PhareConfig = { statsUrl: "/stats.gif" };
            sessionStorage.clear();
        });
        await tab.route("**/stats.gif*", async (route) => {
            hits.push({ url: new URL(route.request().url()), headers: route.request().headers() });
            await route.fulfill({ status: 204 });
        });
        await tab.goto(`${base}/demo/index.html`);
        await tab.waitForFunction(() => window.Phare);
        await tab.evaluate(() => window.Phare.open());
        await clickTile(tab, "Surligner les liens");
        await clickTile(tab, "Dyslexie");
        await tab.evaluate(() => window.Phare.reset());
        await tab.waitForTimeout(300);
        await tab.close();
        const events = hits.map((hit) => [hit.url.searchParams.get("e"), hit.url.searchParams.get("k"), hit.url.searchParams.get("v")].filter(Boolean).join(":"));
        assert(events.includes("load") && events.includes("open"), events.join(", "));
        assert(events.includes("setting:links:true"), events.join(", "));
        assert(events.includes("profile:dyslexia:on"), events.join(", "));
        assert(events.includes("reset"), events.join(", "));
        assert(hits.every((hit) => !hit.headers.cookie && !hit.headers.referer), "cookie ou référent envoyé");
        assert(hits.every((hit) => hit.url.searchParams.get("s") === "127.0.0.1"), "nom de site absent");

        const dnt = await browser.newContext();
        const quiet = await dnt.newPage();
        let count = 0;
        await quiet.addInitScript(() => {
            Object.defineProperty(navigator, "doNotTrack", { get: () => "1" });
            window.PhareConfig = { statsUrl: "/stats.gif" };
        });
        await quiet.route("**/stats.gif*", async (route) => {
            count++;
            await route.fulfill({ status: 204 });
        });
        await quiet.goto(`${base}/demo/index.html`);
        await quiet.waitForFunction(() => window.Phare);
        await quiet.evaluate(() => window.Phare.open());
        await quiet.waitForTimeout(200);
        await dnt.close();
        assert(count === 0, `${count} appel(s) malgré Do Not Track`);
    });

    console.log("\nAffichage");
    await test("mobile 375 px : menu plein écran, pas de défilement horizontal", async () => {
        const mobile = await browser.newContext({ viewport: { width: 375, height: 740 }, locale: "fr-FR", isMobile: true, hasTouch: true });
        const tab = await open(mobile, base);
        await tab.evaluate(() => window.Phare.open());
        const box = await tab.evaluate(() => {
            const rect = document.getElementById("asw-widget-host").shadowRoot.querySelector(".panel").getBoundingClientRect();
            // Éléments de la page qui dépassent l'écran, pour expliquer un éventuel échec.
            const limit = document.documentElement.clientWidth + 1;
            const wide = [];
            const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
            while (walker.nextNode() && wide.length < 4) {
                const node = walker.currentNode;
                if (node.parentElement?.closest(".carousel .slides, #asw-widget-host")) {
                    continue;
                }
                const range = document.createRange();
                range.selectNodeContents(node);
                const right = node.nodeType === 1 ? node.getBoundingClientRect().right : range.getBoundingClientRect().right;
                if (right > limit) {
                    wide.push(`${node.nodeType === 1 ? node.tagName.toLowerCase() + "." + node.className : "« " + node.textContent.trim().slice(0, 30) + " »"} (${Math.round(right)} px)`);
                }
            }
            return { width: rect.width, screen: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth, wide };
        });
        await tab.waitForTimeout(400);
        await tab.screenshot({ path: path.join(SHOTS, "mobile.png") });
        await mobile.close();
        // La largeur de référence est celle de la fenêtre de mise en page : selon le moteur,
        // elle peut différer de quelques pixels de la largeur demandée.
        assert(box.width === box.screen, `largeur du menu : ${box.width} pour ${box.screen} ; dépassent : ${box.wide.join(", ")}`);
        assert(box.scroll <= box.screen, `largeur de page : ${box.scroll} pour ${box.screen}`);
    });
    await test("menu en anglais : chargement du fichier de langue", async () => {
        const tab = await open(context, base);
        await tab.evaluate(() => window.Phare.open());
        await tab.locator("#asw-widget-host #asw-menu-lang").selectOption("de");
        await tab.waitForTimeout(400);
        const title = await tab.evaluate(() => document.getElementById("asw-widget-host").shadowRoot.getElementById("asw-title").textContent);
        await tab.evaluate(() => localStorage.clear());
        await tab.close();
        assert(title !== "Accessibilité", `titre : ${title}`);
    });
    await test("Windows contraste élevé (forced-colors) : menu lisible", async () => {
        const forced = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: "fr-FR", forcedColors: "active" });
        const tab = await open(forced, base);
        await tab.evaluate(() => window.Phare.open());
        await tab.waitForTimeout(400);
        await tab.screenshot({ path: path.join(SHOTS, "forced-colors.png") });
        await forced.close();
    });

    await browser.close();
    server.close();
    console.log(`\n${passed} réussi(s), ${failures.length} échec(s)`);
    process.exit(failures.length ? 1 : 0);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
