/**
 * Captures d'écran de la page de présentation (docs/public/img/), prises sur le
 * site de démonstration avec Chromium.
 *
 *   npm run build && npm run screenshots
 */

const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright-core");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "docs", "public", "img");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".gif": "image/gif", ".json": "application/json" };

function serve() {
    const server = http.createServer((req, res) => {
        const file = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
        if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
            res.writeHead(404).end();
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
    const base = path.join(process.env.LOCALAPPDATA ?? path.join(process.env.HOME ?? "", ".cache"), "ms-playwright");
    const dir = fs.existsSync(base) && fs.readdirSync(base).filter((name) => /^chromium-\d+$/.test(name)).sort().pop();
    for (const exe of ["chrome-win64/chrome.exe", "chrome-win/chrome.exe", "chrome-linux/chrome", "chrome-linux64/chrome"]) {
        if (dir && fs.existsSync(path.join(base, dir, exe))) {
            return path.join(base, dir, exe);
        }
    }
    return undefined;
}

/**
 * Ouvre une page de la démo avec un stockage vierge.
 */
async function fresh(context, url) {
    const page = await context.newPage();
    await page.goto(url);
    await page.waitForFunction(() => window.Prisme);
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForFunction(() => window.Prisme);
    return page;
}

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    const server = await serve();
    const demo = `http://127.0.0.1:${server.address().port}/demo/`;
    const browser = await chromium.launch({ executablePath: findChromium() });
    const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, locale: "fr-FR" });

    // Accueil de la démo, menu ouvert.
    let page = await fresh(desktop, `${demo}index.html`);
    await page.evaluate(() => window.Prisme.open());
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, "accueil.png") });

    // Contraste sombre sur l'article.
    page = await fresh(desktop, `${demo}actualites.html`);
    await page.evaluate(() => window.Prisme.open());
    await page.locator("#asw-widget-host").getByRole("radio", { name: "Contraste sombre" }).click();
    await page.evaluate(() => window.Prisme.close());
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, "contraste.png") });
    await page.evaluate(() => window.Prisme.reset());

    // Profil Dyslexie : police, espacement, guide de lecture.
    page = await fresh(desktop, `${demo}actualites.html`);
    await page.evaluate(() => window.Prisme.open());
    await page.locator("#asw-widget-host").getByRole("button", { name: "Dyslexie" }).click();
    await page.evaluate(() => window.Prisme.close());
    await page.mouse.move(500, 520);
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, "dyslexie.png") });
    await page.evaluate(() => window.Prisme.reset());

    // Liste des langues.
    page = await fresh(desktop, `${demo}index.html`);
    await page.locator("#asw-widget-host .lang-btn").click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, "langues.png") });

    // Structure de la page.
    page = await fresh(desktop, `${demo}actualites.html`);
    await page.evaluate(() => window.Prisme.open());
    await page.locator("#asw-widget-host .nav-btn").click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, "structure.png") });

    // Téléphone, menu ouvert.
    const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: "fr-FR" });
    page = await fresh(phone, `${demo}index.html`);
    await page.evaluate(() => window.Prisme.open());
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, "mobile.png") });

    await browser.close();
    server.close();
    console.log("docs/public/img/ : accueil, contraste, dyslexie, langues, structure, mobile");
})();
