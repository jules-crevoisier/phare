/**
 * Captures d'écran de la page de présentation (docs/public/img/), prises sur le
 * site de démonstration avec Chromium.
 *
 *   npm run build && node tools/screenshots.js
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
    const base = path.join(process.env.LOCALAPPDATA ?? path.join(process.env.HOME ?? "", ".cache"), "ms-playwright");
    const dir = fs.existsSync(base) && fs.readdirSync(base).filter((name) => /^chromium-\d+$/.test(name)).sort().pop();
    if (!dir) {
        return process.env.CHROMIUM_PATH;
    }
    for (const exe of ["chrome-win64/chrome.exe", "chrome-win/chrome.exe", "chrome-linux/chrome", "chrome-linux64/chrome"]) {
        if (fs.existsSync(path.join(base, dir, exe))) {
            return path.join(base, dir, exe);
        }
    }
    return process.env.CHROMIUM_PATH;
}

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    const server = await serve();
    const base = `http://127.0.0.1:${server.address().port}/demo/index.html`;
    const browser = await chromium.launch({ executablePath: findChromium() });
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, locale: "fr-FR" });
    const page = await context.newPage();
    const ready = async () => {
        await page.goto(base);
        await page.waitForFunction(() => window.Prisme);
        await page.evaluate(() => localStorage.clear());
        await page.reload();
        await page.waitForFunction(() => window.Prisme);
    };

    await ready();
    await page.evaluate(() => window.Prisme.open());
    await page.waitForTimeout(400);
    await page.locator("#asw-widget-host .panel").screenshot({ path: path.join(OUT, "panneau.png") });

    await page.locator("#asw-widget-host").getByRole("radio", { name: "Contraste sombre" }).click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, "contraste.png") });

    await ready();
    await page.locator("#asw-widget-host .lang-btn").click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, "langues.png") });

    await browser.close();
    server.close();
    console.log("docs/public/img/ : panneau.png, contraste.png, langues.png");
})();
