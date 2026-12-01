/**
 * Prépare le site de documentation : copie le widget construit (dist/) et le
 * site de démonstration (demo/) dans docs/public/, pour qu'ils soient servis
 * avec la documentation (le widget est chargé sur chaque page du site).
 *
 *   npm run build && node tools/prepare-docs.js
 */

const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const target = path.join(root, "docs", "public");

for (const dir of ["dist", "demo"]) {
    const from = path.join(root, dir);
    const to = path.join(target, dir);
    if (!fs.existsSync(from)) {
        throw new Error(`${dir}/ introuvable : lancez d'abord npm run build`);
    }
    fs.rmSync(to, { recursive: true, force: true });
    fs.cpSync(from, to, { recursive: true, filter: (file) => !file.endsWith(".map") });
    console.log(`docs/public/${dir}/`);
}
