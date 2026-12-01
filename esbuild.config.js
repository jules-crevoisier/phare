/**
 * Construction du widget.
 *   npm run build  → dist/sienna.js (minifié) + dist/locales/*.json
 *   npm run watch  → reconstruit à chaque modification
 *   npm run demo   → sert le site de test sur http://localhost:5173
 */

const esbuild = require("esbuild");
const fs = require("fs");
const path = require("path");

const pkg = JSON.parse(fs.readFileSync("./package.json", "utf8"));
const isWatch = process.argv.includes("--watch");
const isServe = process.argv.includes("--serve");

/** Minifie le CSS importé comme texte. */
const cssAsText = {
    name: "css-as-text",
    setup(build) {
        build.onLoad({ filter: /\.css$/ }, async (args) => {
            const source = fs.readFileSync(args.path, "utf8");
            const { code } = await esbuild.transform(source, { loader: "css", minify: true, target: "chrome100" });
            return { loader: "text", contents: code };
        });
    }
};

/**
 * Phrases du menu v3 qui existaient déjà sous un autre libellé dans les
 * fichiers de langue hérités de Sienna v2 : on réutilise leur traduction.
 */
const LEGACY_KEYS = {
    "Accessibility": "Accessibility Menu",
    "Accessibility menu": "Accessibility Menu",
    "Reset": "Reset settings",
    "Text": "Content Adjustments",
    "Text size": "Adjust Font Size",
    "Decrease text size": "Decrease Font Size",
    "Increase text size": "Increase Font Size",
    "Line height": "Line Height",
    "Readable": "Readable Font",
    "Dyslexia": "Dyslexia Font",
    "Text spacing": "Letter Spacing",
    "Bold text": "Font Weight",
    "Colors and contrast": "Color Adjustments",
    "Dark contrast": "Dark Contrast",
    "Light contrast": "Light Contrast",
    "High contrast": "High Contrast",
    "Low saturation": "Low Saturation",
    "High saturation": "High Saturation",
    "Reading and navigation": "Tools",
    "Reading guide": "Reading Guide",
    "Highlight links": "Highlight Links",
    "Highlight titles": "Highlight Title",
    "Big cursor": "Big Cursor",
    "Stop animations": "Stop Animations",
    "Menu settings": "Widget Settings",
    "Menu language": "Language",
    "Button position": "Button Position"
};

/** Copie les fichiers de langue à côté du script, complétés par les anciens libellés. */
function copyLocales() {
    const from = path.join(__dirname, "src", "locales");
    const to = path.join(__dirname, "dist", "locales");
    fs.mkdirSync(to, { recursive: true });
    for (const file of fs.readdirSync(from)) {
        const json = JSON.parse(fs.readFileSync(path.join(from, file), "utf8"));
        for (const [key, legacy] of Object.entries(LEGACY_KEYS)) {
            if (!json[key] && json[legacy]) {
                json[key] = json[legacy];
            }
        }
        fs.writeFileSync(path.join(to, file), JSON.stringify(json));
    }
}

const options = {
    entryPoints: ["./src/entry.ts"],
    bundle: true,
    minify: !isWatch,
    sourcemap: true,
    target: ["es2019", "chrome90", "firefox90", "safari14"],
    format: "iife",
    outfile: "dist/sienna.js",
    alias: { "@": "./src" },
    plugins: [cssAsText],
    legalComments: "none",
    banner: {
        js: `/*! Sienna Accessibility v${pkg.version} | MIT | ${pkg.homepage} */`
    }
};

async function main() {
    copyLocales();
    if (isWatch || isServe) {
        const context = await esbuild.context(options);
        await context.watch();
        if (isServe) {
            const { port } = await context.serve({ servedir: ".", port: 5173 });
            console.log(`Site de test : http://localhost:${port}/demo/`);
        } else {
            console.log("Reconstruction automatique de dist/sienna.js…");
        }
        return;
    }
    const result = await esbuild.build({ ...options, metafile: true });
    const size = fs.statSync(options.outfile).size;
    const gzip = require("zlib").gzipSync(fs.readFileSync(options.outfile)).length;
    console.log(`dist/sienna.js : ${(size / 1024).toFixed(1)} Ko (${(gzip / 1024).toFixed(1)} Ko gzip)`);
    if (process.argv.includes("--analyze")) {
        console.log(await esbuild.analyzeMetafile(result.metafile));
    }
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
